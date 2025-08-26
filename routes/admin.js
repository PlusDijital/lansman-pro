const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getDatabase } = require('../config/database');

const router = express.Router();

// Admin login endpoint
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log('Admin login attempt:', { email, password: password ? '***' : 'missing' });

    if (!email || !password) {
      return res.status(400).json({ error: 'Email ve şifre gerekli' });
    }

    // Basit admin kontrolü - gerçek projede daha güvenli olmalı
    const adminCredentials = {
      email: 'admin@trustreviewz.com',
      password: 'admin123' // Hash'lenmiş olmalı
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
    const db = await getDatabase();
    const users = await db.all('SELECT id, first_name, last_name, email, phone, plan, status, created_at FROM users ORDER BY created_at DESC');

    res.json({ users });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Kullanıcılar alınırken hata oluştu' });
  }
});

// Get dashboard stats
router.get('/stats', async (req, res) => {
  try {
    const db = await getDatabase();

    const totalUsers = await db.get('SELECT COUNT(*) as count FROM users');
    const activeUsers = await db.get('SELECT COUNT(*) as count FROM users WHERE status = "active"');
    const totalOrders = await db.get('SELECT COUNT(*) as count FROM orders');
    const completedOrders = await db.get('SELECT COUNT(*) as count FROM orders WHERE status = "completed"');

    res.json({
      totalUsers: totalUsers.count,
      activeUsers: activeUsers.count,
      totalOrders: totalOrders.count,
      completedOrders: completedOrders.count,
      totalRevenue: 0 // Bu hesaplanabilir
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ error: 'İstatistikler alınırken hata oluştu' });
  }
});

module.exports = router;