const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const orderRoutes = require('./routes/orders');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 5000;

// Trust proxy for rate limiting
app.set('trust proxy', 1);

// Security middleware
app.use(helmet({
  contentSecurityPolicy: false // Disable for development
}));

app.use(cors({
  origin: [
    'https://revumesh.com',
    'https://www.revumesh.com',
    /\.replit\.dev$/,
    /\.replit\.app$/
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  optionsSuccessStatus: 200
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  trustProxy: true
});
app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Static files middleware - HTML dosyalarını serve et
app.use(express.static('.', {
  index: ['index.html'],
  extensions: ['html', 'css', 'js'],
  setHeaders: (res, path) => {
    if (path.endsWith('.html')) {
      res.setHeader('Cache-Control', 'no-cache');
    }
  }
}));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/products', require('./routes/products'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    message: 'Revumesh Backend is running!'
  });
});

// Root route - English version
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Language-specific routes
app.get('/tr', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/de', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/es', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Language-specific sub-routes
app.get('/tr/*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/de/*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/es/*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Catch-all route for SPA routing - HTML dosyaları için
app.get('*', (req, res, next) => {
  // Eğer istek bir API endpoint'ine ise, next() ile devam et
  if (req.path.startsWith('/api/')) {
    return next();
  }

  // HTML dosyası istekleri için index.html serve et
  if (req.path.endsWith('.html') || !req.path.includes('.')) {
    return res.sendFile(path.join(__dirname, 'index.html'));
  }

  // Diğer static dosyalar için next()
  next();
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error occurred:', err.stack);

  // Ensure we always send JSON response for API routes
  if (req.path.startsWith('/api/')) {
    res.status(err.status || 500).json({ 
      error: 'Something went wrong!',
      message: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error',
      timestamp: new Date().toISOString()
    });
  } else {
    // For non-API routes, send to next middleware
    next(err);
  }
});

// 404 handler - sadece API istekleri için
app.use('/api/*', (req, res) => {
  console.log(`❌ 404 - API Route not found: ${req.method} ${req.originalUrl}`);
  res.status(404).json({ 
    error: 'API Route not found',
    method: req.method,
    path: req.originalUrl,
    message: 'The requested API endpoint does not exist'
  });
});

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Revumesh Backend Server running on port ${PORT}`);
  console.log(`📊 Health check: http://0.0.0.0:${PORT}/api/health`);
  console.log(`🌐 Frontend URL: ${process.env.FRONTEND_URL}`);
  console.log(`🌐 External URL: https://${process.env.REPL_SLUG}.${process.env.REPL_OWNER}.replit.dev`);
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} kullanımda! Alternatif port deneniyor...`);
    const altPort = PORT === 5000 ? 3000 : 5000;
    app.listen(altPort, '0.0.0.0', () => {
      console.log(`🚀 Server alternative port ${altPort} üzerinde çalışıyor`);
    });
  } else {
    console.error('❌ Server error:', error);
  }
});

process.on('SIGTERM', () => {
  console.log('🛑 Server kapatılıyor...');
  server.close();
});

process.on('SIGINT', () => {
  console.log('🛑 Server kapatılıyor...');
  server.close();
});