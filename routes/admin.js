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
router.get('/users', isAdmin, async (req, res) => {
  try {
    const db = await getDatabase();
    const users = await db.all('SELECT id, first_name, last_name, email, phone, plan, status, created_at FROM users ORDER BY created_at DESC');

    res.json({ 
      success: true,
      users: users,
      total: users.length
    });
  } catch (error) {
    console.error('Admin users fetch error:', error);
    res.status(500).json({ 
      error: 'Kullanıcılar alınırken hata oluştu',
      details: error.message 
    });
  }
});

// Get all orders
router.get('/orders', isAdmin, async (req, res) => {
  try {
    const db = await getDatabase();
    const orders = await db.all(`
      SELECT orders.*, users.first_name, users.last_name, users.email
      FROM orders 
      LEFT JOIN users ON orders.user_id = users.id 
      ORDER BY orders.created_at DESC
    `);

    res.json({
      success: true,
      orders: orders,
      total: orders.length
    });
  } catch (error) {
    console.error('Admin orders fetch error:', error);
    res.status(500).json({ 
      error: 'Siparişler alınırken hata oluştu',
      details: error.message 
    });
  }
});

// Get database stats
router.get('/stats', isAdmin, async (req, res) => {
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

module.exports = router;