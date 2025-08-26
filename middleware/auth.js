const jwt = require('jsonwebtoken');
const { getDatabase } = require('../config/database');

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token gerekli' });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key', (err, user) => {
    if (err) {
      console.error('Token verification error:', err);
      return res.status(403).json({ error: 'Geçersiz veya süresi dolmuş token' });
    }

    req.user = user;
    next();
  });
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