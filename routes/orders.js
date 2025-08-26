
const express = require('express');
const pool = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();

// Get user orders
router.get('/', authenticateToken, async (req, res) => {
  try {
    const orders = await pool.query(
      'SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC',
      [req.user.id]
    );

    res.json(orders.rows);
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ error: 'Siparişler getirilemedi' });
  }
});

// Create order
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      platform,
      productUrl,
      commentCount,
      rating,
      customComment,
      keywords,
      deliveryOption,
      totalPrice
    } = req.body;

    const newOrder = await pool.query(
      `INSERT INTO orders (user_id, platform, product_url, comment_count, rating, custom_comment, keywords, delivery_option, total_price)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
      [req.user.id, platform, productUrl, commentCount, rating, customComment, keywords, deliveryOption, totalPrice]
    );

    res.status(201).json({
      message: 'Sipariş başarıyla oluşturuldu',
      order: newOrder.rows[0]
    });

  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ error: 'Sipariş oluşturulamadı' });
  }
});

// Update order status (admin only in real implementation)
router.patch('/:id/status', authenticateToken, async (req, res) => {
  try {
    const { status, progress } = req.body;
    const orderId = req.params.id;

    const updatedOrder = await pool.query(
      `UPDATE orders SET status = $1, progress = $2, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $3 AND user_id = $4 RETURNING *`,
      [status, progress, orderId, req.user.id]
    );

    if (updatedOrder.rows.length === 0) {
      return res.status(404).json({ error: 'Sipariş bulunamadı' });
    }

    res.json({
      message: 'Sipariş durumu güncellendi',
      order: updatedOrder.rows[0]
    });

  } catch (error) {
    console.error('Update order error:', error);
    res.status(500).json({ error: 'Sipariş güncellenemedi' });
  }
});

module.exports = router;
