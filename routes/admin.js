
const express = require('express');
const pool = require('../config/database');
const { isAdmin } = require('../middleware/auth');
const router = express.Router();

// Get all users (admin only)
router.get('/users', isAdmin, async (req, res) => {
  try {
    const users = await pool.query(
      `SELECT id, first_name, last_name, email, phone, plan, status, 
              created_at, updated_at FROM users ORDER BY created_at DESC`
    );

    res.json({
      users: users.rows,
      totalUsers: users.rows.length
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Kullanıcılar getirilemedi' });
  }
});

// Get dashboard stats (admin only)
router.get('/stats', isAdmin, async (req, res) => {
  try {
    const totalUsers = await pool.query('SELECT COUNT(*) FROM users');
    const totalOrders = await pool.query('SELECT COUNT(*) FROM orders');
    const totalRevenue = await pool.query('SELECT SUM(total_price) FROM orders WHERE status = $1', ['completed']);
    const recentUsers = await pool.query('SELECT COUNT(*) FROM users WHERE created_at >= NOW() - INTERVAL \'30 days\'');

    res.json({
      totalUsers: parseInt(totalUsers.rows[0].count),
      totalOrders: parseInt(totalOrders.rows[0].count),
      totalRevenue: parseFloat(totalRevenue.rows[0].sum) || 0,
      recentUsers: parseInt(recentUsers.rows[0].count)
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ error: 'İstatistikler getirilemedi' });
  }
});

// Get all orders (admin only)
router.get('/orders', isAdmin, async (req, res) => {
  try {
    const orders = await pool.query(
      `SELECT o.*, u.first_name, u.last_name, u.email 
       FROM orders o 
       JOIN users u ON o.user_id = u.id 
       ORDER BY o.created_at DESC`
    );

    res.json({
      orders: orders.rows,
      totalOrders: orders.rows.length
    });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ error: 'Siparişler getirilemedi' });
  }
});

// Update user status (admin only)
router.patch('/users/:id/status', isAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const userId = req.params.id;

    const updatedUser = await pool.query(
      'UPDATE users SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
      [status, userId]
    );

    if (updatedUser.rows.length === 0) {
      return res.status(404).json({ error: 'Kullanıcı bulunamadı' });
    }

    res.json({
      message: 'Kullanıcı durumu güncellendi',
      user: updatedUser.rows[0]
    });
  } catch (error) {
    console.error('Update user status error:', error);
    res.status(500).json({ error: 'Kullanıcı durumu güncellenemedi' });
  }
});

module.exports = router;
