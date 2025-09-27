const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getDatabase } = require('../config/database');

const router = express.Router();

// Register endpoint
router.post('/register', async (req, res) => {
  try {
    const { firstName, lastName, email, phone, password } = req.body;

    // Validation
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ error: 'Tüm gerekli alanları doldurun' });
    }

    const db = await getDatabase();

    // Check if user already exists
    const existingUser = await db.get('SELECT id FROM users WHERE email = ?', [email]);
    if (existingUser) {
      return res.status(400).json({ error: 'Bu email adresi zaten kayıtlı' });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Create user with pending status
    const result = await db.run(
      'INSERT INTO users (first_name, last_name, email, phone, password_hash, status) VALUES (?, ?, ?, ?, ?, ?)',
      [firstName, lastName, email, phone || null, passwordHash, 'pending']
    );

    const user = await db.get('SELECT id, first_name, last_name, email, phone, plan, status FROM users WHERE id = ?', [result.lastID]);

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: process.env.JWT_EXPIRE || '24h' }
    );

    res.status(201).json({
      message: 'Kullanıcı başarıyla oluşturuldu',
      user,
      token
    });

  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Kayıt sırasında bir hata oluştu' });
  }
});

// Login endpoint
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email ve şifre gerekli' });
    }

    const db = await getDatabase();

    // Check if user exists and password is correct
    const user = await db.get(
      'SELECT id, first_name, last_name, email, password_hash, phone, plan, status FROM users WHERE email = ?',
      [email]
    );

    if (!user || !await bcrypt.compare(password, user.password_hash)) {
      return res.status(401).json({ error: 'Geçersiz email veya şifre' });
    }

    // Check if user is approved
    if (user.status === 'pending') {
      return res.status(403).json({
        error: 'Hesabınız henüz onaylanmamış. Lütfen admin onayını bekleyin veya iletişime geçin.'
      });
    }

    if (user.status === 'inactive') {
      return res.status(403).json({
        error: 'Hesabınız deaktif edilmiş. Lütfen destek ekibiyle iletişime geçin.'
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: process.env.JWT_EXPIRE || '24h' }
    );

    // Remove password from response
    const { password_hash, ...userResponse } = user;

    res.json({
      message: 'Giriş başarılı',
      user: userResponse,
      token
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Giriş sırasında bir hata oluştu' });
  }
});

module.exports = router;