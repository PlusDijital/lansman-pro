const express = require('express');
const { getDatabase } = require('../config/database');

const router = express.Router();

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