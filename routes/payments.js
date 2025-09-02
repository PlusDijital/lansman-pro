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
    const { amount, currency = 'USD', orderId } = req.body;

    if (!amount || !orderId) {
      return res.status(400).json({ error: 'Amount ve orderId gerekli' });
    }

    // API bilgileri kontrolü
    if (!CRYPTOMUS_API_KEY || !CRYPTOMUS_MERCHANT_ID) {
      console.error('❌ Cryptomus API bilgileri eksik:');
      console.error('API_KEY:', CRYPTOMUS_API_KEY ? 'Mevcut' : 'Eksik');
      console.error('MERCHANT_ID:', CRYPTOMUS_MERCHANT_ID ? 'Mevcut' : 'Eksik');

      return res.status(500).json({
        error: 'Cryptomus API bilgileri eksik. Lütfen Secrets aracında API bilgilerini kontrol edin.',
        details: {
          apiKey: CRYPTOMUS_API_KEY ? 'OK' : 'MISSING',
          merchantId: CRYPTOMUS_MERCHANT_ID ? 'OK' : 'MISSING'
        }
      });
    }

    const db = await getDatabase();
    const order = await db.get('SELECT * FROM orders WHERE id = ? AND user_id = ?', [orderId, req.user.userId]);

    if (!order) {
      return res.status(404).json({ error: 'Sipariş bulunamadı' });
    }

    // Cryptomus için payload hazırla
    const invoiceData = {
      amount: amount.toString(),
      currency,
      order_id: `order_${orderId}_${Date.now()}`,
      merchant: CRYPTOMUS_MERCHANT_ID,
      url_return: `${process.env.FRONTEND_URL || 'https://workspace.plusdijital54.replit.dev'}/dashboard.html?payment=success`,
      url_callback: `${process.env.FRONTEND_URL || 'https://workspace.plusdijital54.replit.dev'}/api/payments/cryptomus-webhook`,
      lifetime: 7200 // 2 saat
    };

    // Create signature for Cryptomus API
    const dataToSign = Buffer.from(JSON.stringify(invoiceData)).toString('base64') + CRYPTOMUS_API_KEY;
    const sign = crypto
      .createHash('md5')
      .update(dataToSign)
      .digest('hex');

    console.log('📝 Cryptomus API isteği gönderiliyor:', {
      url: `${CRYPTOMUS_API_URL}/payment`,
      merchant: CRYPTOMUS_MERCHANT_ID,
      orderId,
      amount,
      currency
    });

    const response = await fetch(`${CRYPTOMUS_API_URL}/payment`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'merchant': CRYPTOMUS_MERCHANT_ID,
        'sign': sign
      },
      body: JSON.stringify(invoiceData)
    });

    const data = await response.json();
    console.log('📥 Cryptomus API yanıtı:', data);

    if (!response.ok) {
      console.error('❌ Cryptomus API hatası:', data);
      throw new Error(data.message || `API Hatası: ${response.status}`);
    }

    if (data.state === 0) {
      // Ödeme kaydını veritabanına ekle
      await db.run(
        `INSERT INTO payments (order_id, user_id, payment_method, amount, currency, external_id, status, payment_url, created_at)
         VALUES (?, ?, 'cryptomus', ?, ?, ?, 'pending', ?, CURRENT_TIMESTAMP)`,
        [orderId, req.user.userId, amount, currency, data.result.uuid, data.result.url]
      );

      res.json({
        success: true,
        payment_url: data.result.url,
        payment_id: data.result.uuid,
        amount: amount,
        currency: currency,
        expires_at: new Date(Date.now() + 7200000).toISOString()
      });
    } else {
      throw new Error(data.message || 'Cryptomus ödeme oluşturma hatası');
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

    // API bilgileri kontrolü
    if (!CRYPTOMUS_API_KEY || !CRYPTOMUS_MERCHANT_ID) {
      console.error('❌ Cryptomus API bilgileri eksik (status kontrolü):');
      return res.status(500).json({ error: 'Cryptomus API bilgileri eksik.' });
    }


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

    if (!response.ok) {
      console.error('❌ Cryptomus API hatası (status kontrolü):', result);
      throw new Error(result.message || `API Hatası: ${response.status}`);
    }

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

// API key kontrolü endpoint'i
router.get('/check-api', async (req, res) => {
  try {
    const apiKey = process.env.CRYPTOMUS_API_KEY;
    const merchantId = process.env.CRYPTOMUS_MERCHANT_ID;

    console.log('🔑 API Key kontrol ediliyor...');
    console.log('API Key var mı:', !!apiKey);
    console.log('Merchant ID var mı:', !!merchantId);

    if (!apiKey || !merchantId) {
      return res.status(400).json({
        success: false,
        error: 'API bilgileri eksik - Secrets aracında CRYPTOMUS_API_KEY ve CRYPTOMUS_MERCHANT_ID ayarlayın',
        details: {
          hasApiKey: !!apiKey,
          hasMerchantId: !!merchantId
        }
      });
    }

    // UUID formatını kontrol et
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(merchantId)) {
      console.error('❌ Geçersiz Merchant UUID formatı:', merchantId);
      return res.status(400).json({
        success: false,
        error: 'Geçersiz Merchant UUID formatı. UUID formatında olmalı (örn: 12345678-1234-1234-1234-123456789abc)'
      });
    }

    // Test API çağrısı yapalım
    const testData = {
      amount: '1',
      currency: 'USD',
      order_id: 'test_' + Date.now(),
      url_return: 'https://workspace.plusdijital54.replit.dev/dashboard.html',
      url_callback: 'https://workspace.plusdijital54.replit.dev/api/payments/cryptomus-webhook'
    };

    const sign = createCryptomusSignature(testData, apiKey);

    const response = await fetch('https://api.cryptomus.com/v1/payment', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'merchant': merchantId,
        'sign': sign
      },
      body: JSON.stringify(testData)
    });

    const result = await response.json();

    console.log('📊 Cryptomus API Test Sonucu:', result);

    res.json({
      success: response.ok,
      apiKeyValid: !!apiKey,
      merchantIdValid: !!merchantId,
      apiResponse: result,
      message: response.ok ? 'API bağlantısı başarılı! ✅' : 'API bağlantısında sorun var ❌'
    });

  } catch (error) {
    console.error('❌ API kontrol hatası:', error);
    res.status(500).json({
      success: false,
      error: 'API kontrol edilemedi',
      details: error.message
    });
  }
});

// Helper function to create Cryptomus signature
function createCryptomusSignature(data, apiKey) {
  const jsonString = JSON.stringify(data);
  const base64Data = Buffer.from(jsonString).toString('base64');
  return crypto.createHash('md5').update(base64Data + apiKey).digest('hex');
}

module.exports = router;