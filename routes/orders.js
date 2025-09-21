
const express = require('express');
const { getDatabase } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();

// Get user orders
router.get('/', authenticateToken, async (req, res) => {
  try {
    const db = await getDatabase();
    const orders = await db.all(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.userId]
    );

    res.json({
      success: true,
      orders: orders
    });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Siparişler getirilemedi',
      details: error.message 
    });
  }
});

// Create order
router.post('/', authenticateToken, async (req, res) => {
  try {
    console.log('📦 Yeni sipariş oluşturma isteği:', req.body);
    
    const {
      platform,
      productUrl,
      commentCount,
      rating,
      customComment,
      keywords,
      deliveryOption,
      totalPrice,
      productPrice,
      uploadedImages
    } = req.body;

    // Validation
    if (!platform) {
      return res.status(400).json({
        success: false,
        error: 'Platform seçimi gerekli'
      });
    }

    if (!productUrl) {
      return res.status(400).json({
        success: false,
        error: 'Ürün URL\'si gerekli'
      });
    }

    if (!commentCount || commentCount < 1) {
      return res.status(400).json({
        success: false,
        error: 'Geçerli yorum sayısı gerekli'
      });
    }

    if (!totalPrice || totalPrice <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Geçerli toplam fiyat gerekli'
      });
    }

    const db = await getDatabase();
    
    // Ensure database connection
    if (!db) {
      throw new Error('Database connection failed');
    }
    
    // Resim verilerini JSON olarak sakla
    const imagesData = uploadedImages ? JSON.stringify(uploadedImages) : null;
    
    // Insert order with all required fields
    const result = await db.run(
      `INSERT INTO orders (
        user_id, 
        platform, 
        product_url, 
        comment_count, 
        rating, 
        custom_comment, 
        keywords, 
        delivery_option, 
        total_price, 
        product_price,
        status, 
        progress, 
        uploaded_images,
        created_at,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.userId, 
        platform, 
        productUrl, 
        parseInt(commentCount), 
        parseInt(rating) || 5, 
        customComment || '', 
        keywords || '', 
        deliveryOption || '3days', 
        parseFloat(totalPrice),
        parseFloat(productPrice) || 0,
        'pending', 
        0, 
        imagesData,
        new Date().toISOString(),
        new Date().toISOString()
      ]
    );

    if (!result.lastID) {
      throw new Error('Failed to create order - no ID returned');
    }

    // Get the newly created order
    const newOrder = await db.get('SELECT * FROM orders WHERE id = ?', [result.lastID]);
    
    if (!newOrder) {
      throw new Error('Failed to retrieve created order');
    }
    
    // Kullanıcı bilgilerini de ekle
    const user = await db.get('SELECT first_name, last_name, email FROM users WHERE id = ?', [req.user.userId]);
    
    // Response'a kullanıcı bilgilerini ve resimleri ekle
    const userName = user ? `${user.first_name} ${user.last_name}`.trim() : (req.user.name || 'Kullanıcı');
    const orderWithUser = {
      ...newOrder,
      user: userName,
      user_email: user?.email || req.user.email || '',
      userEmail: user?.email || req.user.email || '',
      images: newOrder.uploaded_images ? JSON.parse(newOrder.uploaded_images) : [],
      uploadedImages: uploadedImages || []
    };

    console.log('✅ Sipariş başarıyla oluşturuldu:', orderWithUser.id);

    res.status(201).json({
      success: true,
      message: 'Sipariş başarıyla oluşturuldu',
      order: orderWithUser
    });

  } catch (error) {
    console.error('❌ Create order error:', error);
    
    // Detailed error logging
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      errno: error.errno,
      stack: error.stack
    });
    
    res.status(500).json({ 
      success: false,
      error: 'Sipariş oluşturulamadı',
      details: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Update order status (admin only in real implementation)
router.patch('/:id/status', authenticateToken, async (req, res) => {
  try {
    const { status, progress } = req.body;
    const orderId = req.params.id;

    const db = await getDatabase();
    const updatedOrder = await db.run(
      `UPDATE orders SET status = ?, progress = ?, updated_at = CURRENT_TIMESTAMP 
       WHERE id = ? AND user_id = ?`,
      [status, progress, orderId, req.user.userId]
    );

    if (updatedOrder.changes === 0) {
      return res.status(404).json({ 
        success: false,
        error: 'Sipariş bulunamadı' 
      });
    }

    const order = await db.get('SELECT * FROM orders WHERE id = ?', [orderId]);

    res.json({
      success: true,
      message: 'Sipariş durumu güncellendi',
      order: order
    });

  } catch (error) {
    console.error('Update order error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Sipariş güncellenemedi',
      details: error.message 
    });
  }
});

// Migrate existing orders from localStorage to database
router.post('/migrate-existing', async (req, res) => {
  try {
    const { orders } = req.body;
    
    console.log('📦 Geçmiş siparişler migrate ediliyor:', orders.length, 'adet');
    
    const db = await getDatabase();
    let migratedCount = 0;
    let errors = [];

    for (const order of orders) {
      try {
        // Kullanıcı ID'sini bul veya varsayılan değer kullan
        let userId = order.user_id || 1; // Default user ID
        
        // Eğer order'da email varsa, kullanıcıyı bul
        if (order.email) {
          const user = await db.get('SELECT id FROM users WHERE email = ?', [order.email]);
          if (user) {
            userId = user.id;
          }
        }

        // Sipariş zaten var mı kontrol et
        const existingOrder = await db.get(
          'SELECT id FROM orders WHERE id = ? OR (platform = ? AND product_url = ? AND created_at = ?)',
          [order.id, order.platform, order.productUrl, order.createdAt || order.timestamp]
        );

        if (existingOrder) {
          console.log('⚠️ Sipariş zaten mevcut, atlanıyor:', order.id);
          continue;
        }

        // Yeni sipariş ekle
        await db.run(
          `INSERT INTO orders (user_id, platform, product_url, comment_count, rating, custom_comment, keywords, delivery_option, total_price, status, progress, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            userId,
            order.platform || 'etsy',
            order.productUrl || order.product_url || '',
            order.commentCount || order.comment_count || 5,
            order.rating || 5,
            order.customComment || order.custom_comment || '',
            order.keywords || '',
            order.delivery || order.delivery_option || '3days',
            order.totalPrice || order.total_price || 0,
            order.status || 'pending',
            order.progress || 0,
            order.createdAt || order.timestamp || new Date().toISOString()
          ]
        );

        migratedCount++;
        console.log('✅ Sipariş migrate edildi:', order.id);

      } catch (orderError) {
        console.error('❌ Sipariş migrate hatası:', orderError, order);
        errors.push({
          order: order.id,
          error: orderError.message
        });
      }
    }

    res.json({
      success: true,
      message: `${migratedCount} sipariş başarıyla migrate edildi`,
      migratedCount,
      totalOrders: orders.length,
      errors: errors.length > 0 ? errors : undefined
    });

  } catch (error) {
    console.error('Migrate orders error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Siparişler migrate edilemedi: ' + error.message 
    });
  }
});

module.exports = router;
