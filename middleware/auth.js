
const jwt = require('jsonwebtoken');
const pool = require('../config/database');

const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'Token gerekli' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Get user from database
    const user = await pool.query(
      'SELECT id, first_name, last_name, email, phone, plan, status FROM users WHERE id = $1',
      [decoded.userId]
    );

    if (user.rows.length === 0) {
      return res.status(401).json({ error: 'Geçersiz token' });
    }

    req.user = user.rows[0];
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(403).json({ error: 'Geçersiz token' });
  }
};

const isAdmin = (req, res, next) => {
  // Check if admin credentials match
  const authHeader = req.headers['authorization'];
  const credentials = authHeader && authHeader.split(' ')[1];
  
  if (!credentials) {
    return res.status(401).json({ error: 'Admin yetkilendirmesi gerekli' });
  }

  const [username, password] = Buffer.from(credentials, 'base64').toString().split(':');
  
  if (username === process.env.ADMIN_USERNAME && password === process.env.ADMIN_PASSWORD) {
    next();
  } else {
    res.status(403).json({ error: 'Admin yetkiniz yok' });
  }
};

module.exports = { authenticateToken, isAdmin };
