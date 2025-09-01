
const express = require('express');
const crypto = require('crypto');
const { authenticateToken } = require('../middleware/auth');
const { getDatabase } = require('../config/database');
const router = express.Router();

const CRYPTOMUS_API_URL = 'https://api.cryptomus.com/v1';
const CRYPTOMUS_API_KEY = process.env.CRYPTOMUS_API_KEY;
const CRYPTOMUS_MERCHANT_ID = process.env.CRYPTOMUS_MERCHANT_ID;

// Create payment invoice
router.post('/create-invoice', authenticateToken, async (req, res) => {
  try {
    const { orderId, amount, currency = 'USD' } = req.body;
    
    if (!CRYPTOMUS_API_KEY || !CRYPTOMUS_MERCHANT_ID) {
      return res.status(500).json({ error: 'Cryptomus API bilgileri eksik' });
    }

    const db = await getDatabase();
    const order = await db.get('SELECT * FROM orders WHERE id = ? AND user_id = ?', [orderId, req.user.userId]);
    
    if (!order) {
      return res.status(404).json({ error: 'Sipariş bulunamadı' });
    }

    // Cryptomus için payload hazırla
    const paymentData = {
      amount: amount.toString(),
      currency: currency,
      order_id: `order_${orderId}_${Date.now()}`,
      url_return: `${process.env.FRONTEND_URL || 'https://revumesh.com'}/payment-success`,
      url_callback: `${req.protocol}://${req.get('host')}/api/payments/cryptomus-webhook`,
      is_payment_multiple: false,
      lifetime: 7200, // 2 saat
      to_currency: 'USDT' // Varsayılan kripto para
    };

    // API imzası oluştur
    const sign = createCryptomusSignature(paymentData, CRYPTOMUS_API_KEY);

    // Cryptomus API'ye istek gönder
    const response = await fetch(`${CRYPTOMUS_API_URL}/payment`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'merchant': CRYPTOMUS_MERCHANT_ID,
        'sign': sign
      },
      body: JSON.stringify(paymentData)
    });

    const result = await response.json();

    if (result.state === 0) {
      // Ödeme kaydını veritabanına ekle
      await db.run(
        `INSERT INTO payments (order_id, user_id, payment_method, amount, currency, external_id, status, payment_url, created_at)
         VALUES (?, ?, 'cryptomus', ?, ?, ?, 'pending', ?, CURRENT_TIMESTAMP)`,
        [orderId, req.user.userId, amount, currency, result.result.uuid, result.result.url]
      );

      res.json({
        success: true,
        payment_url: result.result.url,
        payment_id: result.result.uuid,
        amount: amount,
        currency: currency,
        expires_at: new Date(Date.now() + 7200000).toISOString()
      });
    } else {
      throw new Error(result.message || 'Cryptomus ödeme oluşturma hatası');
    }

  } catch (error) {
    console.error('Cryptomus payment error:', error);
    res.status(500).json({ error: 'Ödeme oluşturulamadı: ' + error.message });
  }
});

// Cryptomus webhook handler
router.post('/cryptomus-webhook', async (req, res) => {
  try {
    const webhookData = req.body;
    console.log('📧 Cryptomus webhook alındı:', webhookData);

    // Webhook imzasını doğrula
    const receivedSign = req.headers['sign'];
    const calculatedSign = createCryptomusSignature(webhookData, CRYPTOMUS_API_KEY);

    if (receivedSign !== calculatedSign) {
      console.error('❌ Geçersiz webhook imzası');
      return res.status(400).json({ error: 'Invalid signature' });
    }

    const db = await getDatabase();
    
    // Ödeme kaydını bul
    const payment = await db.get(
      'SELECT * FROM payments WHERE external_id = ?',
      [webhookData.uuid]
    );

    if (!payment) {
      console.error('❌ Ödeme kaydı bulunamadı:', webhookData.uuid);
      return res.status(404).json({ error: 'Payment not found' });
    }

    // Ödeme durumunu güncelle
    let newStatus = 'pending';
    if (webhookData.status === 'paid') {
      newStatus = 'completed';
    } else if (webhookData.status === 'failed' || webhookData.status === 'cancel') {
      newStatus = 'failed';
    }

    await db.run(
      'UPDATE payments SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [newStatus, payment.id]
    );

    // Eğer ödeme tamamlandıysa siparişi güncelle
    if (newStatus === 'completed') {
      await db.run(
        'UPDATE orders SET status = ?, progress = 25, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        ['processing', payment.order_id]
      );

      console.log('✅ Ödeme tamamlandı, sipariş başlatıldı:', payment.order_id);
    }

    res.json({ success: true });

  } catch (error) {
    console.error('Webhook processing error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

// Check payment status
router.get('/status/:paymentId', authenticateToken, async (req, res) => {
  try {
    const { paymentId } = req.params;
    
    const db = await getDatabase();
    const payment = await db.get(
      'SELECT * FROM payments WHERE external_id = ? AND user_id = ?',
      [paymentId, req.user.userId]
    );

    if (!payment) {
      return res.status(404).json({ error: 'Ödeme bulunamadı' });
    }

    // Cryptomus'tan güncel durumu al
    const statusData = {
      uuid: paymentId,
      order_id: payment.order_id
    };

    const sign = createCryptomusSignature(statusData, CRYPTOMUS_API_KEY);

    const response = await fetch(`${CRYPTOMUS_API_URL}/payment/info`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'merchant': CRYPTOMUS_MERCHANT_ID,
        'sign': sign
      },
      body: JSON.stringify(statusData)
    });

    const result = await response.json();

    if (result.state === 0) {
      res.json({
        success: true,
        status: result.result.payment_status,
        amount: result.result.amount,
        currency: result.result.currency,
        created_at: result.result.created_at
      });
    } else {
      throw new Error(result.message || 'Ödeme durumu alınamadı');
    }

  } catch (error) {
    console.error('Payment status check error:', error);
    res.status(500).json({ error: 'Ödeme durumu kontrol edilemedi' });
  }
});

// Helper function to create Cryptomus signature
function createCryptomusSignature(data, apiKey) {
  const jsonString = JSON.stringify(data);
  const base64Data = Buffer.from(jsonString).toString('base64');
  return crypto.createHash('md5').update(base64Data + apiKey).digest('hex');
}

module.exports = router;
