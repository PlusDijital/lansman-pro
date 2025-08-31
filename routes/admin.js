const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getDatabase } = require('../config/database');

const router = express.Router();

// Dummy isAdmin middleware - replace with actual authentication logic
const isAdmin = (req, res, next) => {
  // In a real app, you'd verify JWT token and check user role
  // For this example, we'll assume any request to these routes is from an admin
  // For security, this should be properly implemented.
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ success: false, error: 'Yetkiniz yok. Lütfen giriş yapın.' });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    if (decoded.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Erişim reddedildi. Admin yetkisi gerekli.' });
    }
    req.user = decoded; // Attach user info to request
    next();
  } catch (err) {
    console.error('JWT Verification Error:', err);
    return res.status(401).json({ success: false, error: 'Geçersiz veya süresi dolmuş token.' });
  }
};


// Admin login endpoint
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log('Admin login attempt:', { email, password: password ? '***' : 'missing' });

    if (!email || !password) {
      return res.status(400).json({ error: 'Email ve şifre gerekli' });
    }

    // Basit admin kontrolü - gerçek projede daha güvenli olmalı
    // This part should ideally fetch admin credentials from the database and compare hashed passwords.
    // For the purpose of this example, we'll use hardcoded values, but they should be secured.
    const adminCredentials = {
      email: 'admin@trustreviewz.com',
      password: 'admin123' // This should be a hashed password in a real application
    };

    if (email !== adminCredentials.email || password !== adminCredentials.password) {
      return res.status(401).json({ error: 'Geçersiz admin bilgileri' });
    }

    // Admin token oluştur
    const token = jwt.sign(
      { 
        userId: 'admin', 
        email: adminCredentials.email,
        role: 'admin'
      },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: process.env.JWT_EXPIRE || '24h' }
    );

    res.json({
      message: 'Admin girişi başarılı',
      token,
      user: {
        id: 'admin',
        email: adminCredentials.email,
        role: 'admin'
      }
    });

  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ error: 'Admin giriş hatası' });
  }
});

// Get all users
router.get('/users', async (req, res) => {
  try {
    console.log('📊 Admin users API çağrıldı');
    const db = await getDatabase();
    const users = await db.all(
      'SELECT id, first_name, last_name, email, phone, plan, status, created_at, updated_at FROM users ORDER BY created_at DESC'
    );

    console.log(`📊 Veritabanından ${users.length} kullanıcı bulundu`);
    users.forEach((user, index) => {
      console.log(`User ${index + 1}: ${user.first_name} ${user.last_name} - ${user.email}`);
    });

    res.json({
      success: true,
      users: users,
      count: users.length,
      message: `${users.length} kullanıcı bulundu`
    });
  } catch (error) {
    console.error('❌ Get users error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Kullanıcılar getirilemedi',
      details: error.message 
    });
  }
});

// Get all orders
router.get('/orders', async (req, res) => {
  try {
    console.log('📦 Admin orders API çağrıldı');
    const db = await getDatabase();

    // Get orders with user information
    const orders = await db.all(`
      SELECT 
        o.*,
        COALESCE(u.first_name || ' ' || u.last_name, 'Kullanıcı Bulunamadı') as user,
        u.email as user_email
      FROM orders o
      LEFT JOIN users u ON o.user_id = u.id
      ORDER BY o.created_at DESC
    `);

    console.log(`📦 Veritabanından ${orders.length} sipariş bulundu`);

    // Her sipariş için comment_details verilerini al
    for (let order of orders) {
      try {
        const commentDetails = await db.all(
          'SELECT * FROM order_comment_details WHERE order_id = ? ORDER BY comment_index',
          [order.id]
        );

        if (commentDetails.length > 0) {
          order.comment_details = commentDetails;
          console.log(`📝 Sipariş ${order.id} için ${commentDetails.length} yorum detayı yüklendi`);
        }
      } catch (detailError) {
        console.error(`❌ Sipariş ${order.id} comment_details hatası:`, detailError);
        // Hata varsa boş array ekle
        order.comment_details = [];
      }
    }

    orders.forEach((order, index) => {
      console.log(`Order ${index + 1}:`, {
        id: order.id,
        user: order.user,
        platform: order.platform,
        total_price: order.total_price,
        status: order.status,
        comment_details_count: order.comment_details?.length || 0,
        created_at: order.created_at
      });
    });

    res.json({
      success: true,
      orders: orders,
      count: orders.length
    });

  } catch (error) {
    console.error('❌ Admin orders API hatası:', error);
    res.status(500).json({
      success: false,
      error: 'Siparişler yüklenirken hata oluştu: ' + error.message
    });
  }
});

// Get database stats
router.get('/stats', async (req, res) => {
  try {
    const db = await getDatabase();

    const [userStats, orderStats] = await Promise.all([
      db.get('SELECT COUNT(*) as total, COUNT(CASE WHEN status = "active" THEN 1 END) as active FROM users'),
      db.get('SELECT COUNT(*) as total, COUNT(CASE WHEN status = "completed" THEN 1 END) as completed, SUM(total_price) as revenue FROM orders')
    ]);

    res.json({
      success: true,
      stats: {
        users: userStats,
        orders: orderStats
      }
    });
  } catch (error) {
    console.error('Admin stats fetch error:', error);
    res.status(500).json({ 
      error: 'İstatistikler alınırken hata oluştu',
      details: error.message 
    });
  }
});

// Health check for admin
router.get('/health', (req, res) => {
  res.json({ 
    status: 'Admin API OK', 
    timestamp: new Date().toISOString() 
  });
});

// Approve user
router.post('/users/approve', async (req, res) => {
  try {
    const { userId } = req.body;
    console.log(`🔓 Kullanıcı onaylama isteği: ${userId}, type: ${typeof userId}`);

    if (!userId) {
      return res.status(400).json({ 
        success: false,
        error: 'Kullanıcı ID gerekli' 
      });
    }

    const db = await getDatabase();

    // First, check if user exists
    const existingUser = await db.get(
      'SELECT id, first_name, last_name, email, status FROM users WHERE id = ? OR id = ?',
      [userId, parseInt(userId)]
    );

    console.log(`📊 Existing user check:`, existingUser);

    if (!existingUser) {
      // If not found by ID, try by email (backup check)
      const userByEmail = await db.get(
        'SELECT id, first_name, last_name, email, status FROM users WHERE email = ?',
        [userId]
      );

      if (!userByEmail) {
        console.log(`❌ Kullanıcı bulunamadı: ${userId}`);
        return res.status(404).json({ 
          success: false,
          error: `Kullanıcı bulunamadı (ID: ${userId})` 
        });
      } else {
        // Use email-found user
        const result = await db.run(
          'UPDATE users SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE email = ?',
          ['active', userId]
        );

        console.log(`✅ Kullanıcı ${userByEmail.email} (${userByEmail.id}) başarıyla onaylandı`);

        return res.json({
          success: true,
          message: `${userByEmail.first_name} ${userByEmail.last_name} başarıyla onaylandı! 🎉`,
          user: userByEmail
        });
      }
    }

    // Update user status to active
    const result = await db.run(
      'UPDATE users SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      ['active', existingUser.id]
    );

    if (result.changes === 0) {
      return res.status(404).json({ 
        success: false,
        error: 'Kullanıcı güncellenemedi' 
      });
    }

    console.log(`✅ Kullanıcı ${existingUser.first_name} ${existingUser.last_name} (ID: ${existingUser.id}) başarıyla onaylandı`);

    res.json({
      success: true,
      message: `${existingUser.first_name} ${existingUser.last_name} başarıyla onaylandı! 🎉`,
      user: existingUser
    });

  } catch (error) {
    console.error('❌ Approve user error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Kullanıcı onaylanırken hata oluştu',
      details: error.message 
    });
  }
});

// Reject user
router.post('/users/reject', async (req, res) => {
  try {
    const { userId } = req.body;
    console.log(`❌ Kullanıcı reddetme isteği: ${userId}`);

    const db = await getDatabase();

    // Delete user from database
    const result = await db.run(
      'DELETE FROM users WHERE id = ?',
      [userId]
    );

    if (result.changes === 0) {
      return res.status(404).json({ 
        success: false,
        error: 'Kullanıcı bulunamadı' 
      });
    }

    console.log(`🗑️ Kullanıcı ${userId} başarıyla silindi`);

    res.json({
      success: true,
      message: 'Kullanıcı başarıyla reddedildi ve silindi.'
    });

  } catch (error) {
    console.error('❌ Reject user error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Kullanıcı reddedilirken hata oluştu',
      details: error.message 
    });
  }
});

// Update user
router.post('/users/update', async (req, res) => {
  try {
    const { userId, firstName, lastName, email, phone, plan, status } = req.body;
    console.log(`✏️ Kullanıcı güncelleme isteği: ${userId}`);

    // Validation
    if (!userId || !firstName || !lastName || !email) {
      return res.status(400).json({ 
        success: false,
        error: 'Kullanıcı ID, ad, soyad ve e-posta gerekli' 
      });
    }

    const db = await getDatabase();

    // Check if user exists
    const existingUser = await db.get(
      'SELECT id FROM users WHERE id = ?',
      [userId]
    );

    if (!existingUser) {
      return res.status(404).json({ 
        success: false,
        error: 'Kullanıcı bulunamadı' 
      });
    }

    // Check if email is already used by another user
    const emailCheck = await db.get(
      'SELECT id FROM users WHERE email = ? AND id != ?',
      [email, userId]
    );

    if (emailCheck) {
      return res.status(400).json({ 
        success: false,
        error: 'Bu e-posta adresi başka bir kullanıcı tarafından kullanılıyor' 
      });
    }

    // Update user
    const result = await db.run(`
      UPDATE users SET 
        first_name = ?, 
        last_name = ?, 
        email = ?, 
        phone = ?, 
        plan = ?, 
        status = ?, 
        updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `, [firstName, lastName, email, phone, plan, status, userId]);

    if (result.changes === 0) {
      return res.status(404).json({ 
        success: false,
        error: 'Kullanıcı güncellenemedi' 
      });
    }

    // Get updated user data
    const updatedUser = await db.get(
      'SELECT id, first_name, last_name, email, phone, plan, status, created_at, updated_at FROM users WHERE id = ?',
      [userId]
    );

    console.log(`✅ Kullanıcı ${firstName} ${lastName} (ID: ${userId}) başarıyla güncellendi`);

    res.json({
      success: true,
      message: `${firstName} ${lastName} başarıyla güncellendi! 🎉`,
      user: updatedUser
    });

  } catch (error) {
    console.error('❌ Update user error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Kullanıcı güncellenirken hata oluştu',
      details: error.message 
    });
  }
});

// Delete user
router.post('/users/delete', async (req, res) => {
  try {
    const { userId } = req.body;
    console.log(`🗑️ Kullanıcı silme isteği: ${userId}`);

    const db = await getDatabase();

    // Delete user from database
    const result = await db.run(
      'DELETE FROM users WHERE id = ?',
      [userId]
    );

    if (result.changes === 0) {
      return res.status(404).json({ 
        success: false,
        error: 'Kullanıcı bulunamadı' 
      });
    }

    console.log(`🗑️ Kullanıcı ${userId} başarıyla silindi`);

    res.json({
      success: true,
      message: 'Kullanıcı başarıyla silindi!'
    });

  } catch (error) {
    console.error('❌ Delete user error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Kullanıcı silinirken hata oluştu',
      details: error.message 
    });
  }
});

// Update order progress (improved with validation)
router.post('/orders/progress', async (req, res) => {
  try {
    const { orderId, progress, status } = req.body;
    console.log(`📊 Progress güncelleme isteği: ${orderId} - ${progress}% - ${status}`);

    if (!orderId || progress === undefined) {
      return res.status(400).json({ 
        success: false,
        error: 'Sipariş ID ve progress değeri gerekli' 
      });
    }

    // Progress validation - 0-100 arası olmalı
    const validProgress = Math.max(0, Math.min(100, parseInt(progress)));

    const db = await getDatabase();

    // Mevcut progress'i kontrol et (geriye gitmeyi önlemek için)
    const currentOrder = await db.get('SELECT progress FROM orders WHERE id = ?', [orderId]);
    
    if (currentOrder && currentOrder.progress > validProgress) {
      console.log(`⚠️ Progress geriye gidiyor, güncelleme iptal edildi: ${currentOrder.progress}% -> ${validProgress}%`);
      return res.json({
        success: true,
        message: 'Progress geriye gitmiyor, mevcut değer korundu',
        order: currentOrder
      });
    }

    // Update order progress and status
    const result = await db.run(
      `UPDATE orders SET progress = ?, status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [validProgress, status || 'processing', orderId]
    );

    if (result.changes === 0) {
      return res.status(404).json({ 
        success: false,
        error: 'Sipariş bulunamadı' 
      });
    }

    const updatedOrder = await db.get('SELECT * FROM orders WHERE id = ?', [orderId]);

    console.log(`✅ Progress güncellendi: ${orderId} - ${validProgress}%`);

    res.json({
      success: true,
      message: `Progress güncellendi: ${validProgress}%`,
      order: updatedOrder
    });

  } catch (error) {
    console.error('❌ Progress update error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Progress güncellenirken hata oluştu',
      details: error.message 
    });
  }
});

// Start order processing
router.post('/orders/start', async (req, res) => {
  try {
    const { orderId } = req.body;
    console.log(`▶️ Sipariş başlatma isteği: ${orderId}`);

    const db = await getDatabase();

    // Update order to processing status with 15% progress
    const result = await db.run(
      `UPDATE orders SET status = 'processing', progress = 15, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [orderId]
    );

    if (result.changes === 0) {
      return res.status(404).json({ 
        success: false,
        error: 'Sipariş bulunamadı' 
      });
    }

    res.json({
      success: true,
      message: `Sipariş ${orderId} başarıyla başlatıldı!`,
      orderId,
      status: 'processing',
      progress: 15
    });

  } catch (error) {
    console.error('❌ Start order error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Sipariş başlatılırken hata oluştu' 
    });
  }
});

// Update shipping information
router.post('/orders/shipping', async (req, res) => {
  try {
    const { orderId, trackingNumber, shippingStatus, shippingNotes } = req.body;
    console.log(`📦 Kargo bilgisi güncelleme isteği: ${orderId}`);

    if (!orderId || !trackingNumber || !shippingStatus) {
      return res.status(400).json({ 
        success: false,
        error: 'Sipariş ID, takip numarası ve kargo durumu gerekli' 
      });
    }

    const db = await getDatabase();

    // Check if order exists
    const existingOrder = await db.get(
      'SELECT id FROM orders WHERE id = ?',
      [orderId]
    );

    if (!existingOrder) {
      return res.status(404).json({ 
        success: false,
        error: 'Sipariş bulunamadı' 
      });
    }

    // Update shipping information
    const result = await db.run(`
      UPDATE orders SET 
        shipping_tracking_number = ?, 
        shipping_status = ?, 
        shipping_notes = ?, 
        updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `, [trackingNumber, shippingStatus, shippingNotes, orderId]);

    if (result.changes === 0) {
      return res.status(404).json({ 
        success: false,
        error: 'Kargo bilgileri güncellenemedi' 
      });
    }

    // Get updated order data
    const updatedOrder = await db.get(
      'SELECT * FROM orders WHERE id = ?',
      [orderId]
    );

    console.log(`✅ Sipariş ${orderId} kargo bilgileri güncellendi: ${trackingNumber}`);

    res.json({
      success: true,
      message: 'Kargo bilgileri başarıyla güncellendi! 📦',
      order: updatedOrder
    });

  } catch (error) {
    console.error('Shipping update error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Kargo bilgileri güncellenirken hata oluştu' 
    });
  }
});

// Manuel sipariş bilgilerini güncelleme
router.post('/orders/manual-info', async (req, res) => {
  try {
    const { orderId, manualOrderNumber, trackingNumber, shippingStatus, shippingNotes } = req.body;

    console.log(`📝 Manuel sipariş bilgileri güncelleniyor - Sipariş ID: ${orderId}`);

    const db = await getDatabase();

    // Update query parts
    const updateParts = [];
    const params = [];

    if (manualOrderNumber) {
      updateParts.push('manual_order_number = ?');
      params.push(manualOrderNumber);
    }

    if (trackingNumber) {
      updateParts.push('shipping_tracking_number = ?');
      params.push(trackingNumber);
    }

    if (shippingStatus) {
      updateParts.push('shipping_status = ?');
      params.push(shippingStatus);
    }

    if (shippingNotes !== undefined) {
      updateParts.push('shipping_notes = ?');
      params.push(shippingNotes);
    }

    updateParts.push('updated_at = CURRENT_TIMESTAMP');
    params.push(orderId);

    const updateQuery = `UPDATE orders SET ${updateParts.join(', ')} WHERE id = ?`;

    const result = await db.run(updateQuery, params);

    if (result.changes === 0) {
      return res.status(404).json({ 
        success: false,
        error: 'Manuel bilgiler güncellenemedi' 
      });
    }

    // Get updated order data
    const updatedOrder = await db.get(
      'SELECT * FROM orders WHERE id = ?',
      [orderId]
    );

    console.log(`✅ Sipariş ${orderId} manuel bilgileri güncellendi`);
    console.log(`📝 Sipariş Numarası: ${manualOrderNumber || 'değiştirilmedi'}`);
    console.log(`📦 Kargo Takip: ${trackingNumber || 'değiştirilmedi'}`);

    res.json({
      success: true,
      message: 'Sipariş bilgileri başarıyla güncellendi! 📝',
      order: updatedOrder
    });

  } catch (error) {
    console.error('Manual info update error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Manuel bilgiler güncellenirken hata oluştu' 
    });
  }
});

// Manuel sipariş bilgilerini çoklu yorum için güncelleme
router.post('/orders/manual-info-multiple', async (req, res) => {
  try {
    const { orderId, commentDetails } = req.body;

    console.log(`📝 Çoklu yorum manuel bilgileri güncelleniyor - Sipariş ID: ${orderId}`);
    console.log(`📝 Yorum sayısı: ${commentDetails.length}`);

    const db = await getDatabase();

    // Önce sipariş için comment_details tablosunu oluştur (eğer yoksa)
    await db.run(`
      CREATE TABLE IF NOT EXISTS order_comment_details (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER NOT NULL,
        comment_index INTEGER NOT NULL,
        order_number TEXT,
        tracking_number TEXT,
        shipping_status TEXT DEFAULT 'not_shipped',
        shipping_notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (order_id) REFERENCES orders (id),
        UNIQUE(order_id, comment_index)
      )
    `);

    // Mevcut kayıtları sil
    await db.run('DELETE FROM order_comment_details WHERE order_id = ?', [orderId]);

    let savedCount = 0;
    // Her yorum için bilgileri kaydet
    for (const detail of commentDetails) {
      if (detail.orderNumber || detail.trackingNumber) {
        await db.run(
          `INSERT INTO order_comment_details (order_id, comment_index, order_number, tracking_number, shipping_status, shipping_notes)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            orderId,
            detail.commentIndex,
            detail.orderNumber || null,
            detail.trackingNumber || null,
            detail.shippingStatus || 'not_shipped',
            detail.shippingNotes || null
          ]
        );
        savedCount++;
        console.log(`✅ ${detail.commentIndex}. yorum bilgileri kaydedildi: ${detail.orderNumber || 'Order yok'} / ${detail.trackingNumber || 'Takip yok'}`);
      }
    }

    // Ana siparişi güncelle - son güncelleme tarihi
    await db.run(
      'UPDATE orders SET updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [orderId]
    );

    console.log(`✅ Sipariş ${orderId} - ${savedCount}/${commentDetails.length} yorum için manuel bilgiler kaydedildi`);

    res.json({
      success: true,
      message: `${savedCount} yorum için bilgiler başarıyla kaydedildi! 📝`,
      savedCount,
      totalComments: commentDetails.length
    });

  } catch (error) {
    console.error('Multiple manual info update error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Çoklu manuel bilgiler güncellenirken hata oluştu',
      details: error.message 
    });
  }
});

module.exports = router;