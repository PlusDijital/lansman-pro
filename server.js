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
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", "'unsafe-hashes'", "https:", "data:", "blob:", "https://cdn.onesignal.com", "https://cdnjs.cloudflare.com", "https://cdn.jsdelivr.net"],
      scriptSrcAttr: ["'self'", "'unsafe-inline'", "'unsafe-hashes'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https:", "data:"],
      styleSrcAttr: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:", "blob:", "*.qrserver.com", "*.ipify.org"],
      fontSrc: ["'self'", "https:", "data:", "*.googleapis.com", "*.gstatic.com"],
      connectSrc: ["'self'", "https:", "wss:", "ws:", "*.ipify.org", "api.qrserver.com", "https://onesignal.com", "https://api.onesignal.com", "*.onesignal.com"],
      mediaSrc: ["'self'", "https:", "data:"],
      objectSrc: ["'none'"],
      childSrc: ["'self'", "https:"],
      workerSrc: ["'self'", "blob:"],
      frameAncestors: ["'self'", "https://*.replit.dev", "https://*.replit.app"],
      baseUri: ["'self'"],
      formAction: ["'self'"]
    },
    reportOnly: false
  },
  crossOriginEmbedderPolicy: false,
  frameguard: { action: 'sameorigin' }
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

// Handle missing success images with placeholder SVG
app.get('/success-image1.jpg', (req, res) => {
    const svg = `<svg width="200" height="200" xmlns="http://www.w3.org/2000/svg">
        <rect width="200" height="200" fill="#4CAF50"/>
        <text x="100" y="100" font-family="Arial" font-size="16" fill="white" text-anchor="middle" dy=".3em">SUCCESS</text>
    </svg>`;
    res.setHeader('Content-Type', 'image/svg+xml');
    res.send(svg);
});

app.get('/success-image2.jpg', (req, res) => {
    const svg = `<svg width="200" height="200" xmlns="http://www.w3.org/2000/svg">
        <rect width="200" height="200" fill="#2196F3"/>
        <text x="100" y="100" font-family="Arial" font-size="16" fill="white" text-anchor="middle" dy=".3em">COMPLETE</text>
    </svg>`;
    res.setHeader('Content-Type', 'image/svg+xml');
    res.send(svg);
});

// Static files middleware - HTML dosyalarını serve et
app.use(express.static('.', {
  index: ['index.html'],
  extensions: ['html', 'css', 'js'],
  setHeaders: (res, filePath) => {
    console.log('📁 Static file served:', filePath);
    if (filePath.endsWith('.html')) {
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
    }
  }
}));

// OneSignal configuration endpoint
app.get('/api/config/onesignal', (req, res) => {
  res.json({
    appId: process.env.ONESIGNAL_APP_ID,
    restApiKey: process.env.ONESIGNAL_REST_API_KEY
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/products', require('./routes/products'));
app.use('/api/webhook', require('./routes/webhook'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    message: 'Revumesh Backend is running!'
  });
});

// Root route - serve index.html
app.get('/', (req, res) => {
  console.log('📱 Ana sayfa istendi:', req.url);
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/index.html', (req, res) => {
  console.log('📱 Index sayfa istendi:', req.url);
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Serve admin page
app.get('/admin.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin.html'));
});

app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin.html'));
});

// Language-specific routes
app.get('/tr', (req, res) => {
  console.log('📱 TR sayfa istendi:', req.url);
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/de', (req, res) => {
  console.log('📱 DE sayfa istendi:', req.url);
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/es', (req, res) => {
  console.log('📱 ES sayfa istendi:', req.url);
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

  console.log('📄 Catch-all route triggered for:', req.path);

  // HTML dosyası istekleri için index.html serve et
  if (req.path.endsWith('.html') || !req.path.includes('.')) {
    console.log('📱 Serving index.html for:', req.path);
    return res.sendFile(path.join(__dirname, 'index.html'));
  }

  // Diğer static dosyalar için next()
  console.log('📁 Passing to static middleware:', req.path);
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

// Function to start server with retry mechanism
function startServer(port = PORT, retries = 3) {
  const server = app.listen(port, '0.0.0.0', () => {
    console.log(`🚀 Revumesh Backend Server running on port ${port}`);
    console.log(`📊 Health check: http://0.0.0.0:${port}/api/health`);
    console.log(`🌐 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:' + port}`);
    console.log(`🌐 Repl URL: https://${process.env.REPL_SLUG || 'workspace'}.${process.env.REPL_OWNER || 'plusdijital54'}.replit.dev`);
    console.log(`✅ Server successfully bound to 0.0.0.0:${port}`);
    console.log(`🔗 Web interface: https://${process.env.REPL_SLUG || 'workspace'}.${process.env.REPL_OWNER || 'plusdijital54'}.replit.dev`);

    // Prevent multiple instances
    process.title = `revumesh-server-${port}`;
  });

  server.on('error', (error) => {
    console.error(`❌ Server error on port ${port}:`, error.message);

    if (error.code === 'EADDRINUSE' && retries > 0) {
      const newPort = parseInt(port) + 1000;
      console.log(`🔄 Port ${port} in use, trying port ${newPort}...`);

      // Port geçerli aralıkta olduğundan emin ol
      if (newPort > 65535) {
        console.error('❌ Geçerli port aralığı aşıldı');
        process.exit(1);
      }
      server.close();

      setTimeout(() => {
        startServer(newPort, retries - 1);
      }, 1500);
    } else if (retries <= 0) {
      console.error('❌ All port attempts failed. Exiting...');
      process.exit(1);
    }
  });

  return server;
}

// Start server with retry mechanism
const server = startServer();

process.on('SIGTERM', () => {
  console.log('🛑 Server kapatılıyor...');
  if (server) {
    server.close(() => {
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
});

process.on('SIGINT', () => {
  console.log('🛑 Server kapatılıyor...');
  if (server) {
    server.close(() => {
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
});