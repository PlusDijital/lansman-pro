const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');
const path = require('path');

let db = null;

async function getDatabase() {
  if (!db) {
    try {
      db = await open({
        filename: path.join(__dirname, '..', 'database.sqlite'),
        driver: sqlite3.Database
      });

      console.log('🔌 Database connection established');

      // Enable foreign keys
      await db.exec('PRAGMA foreign_keys = ON');

      // Initialize tables
      await initializeTables();
    } catch (error) {
      console.error('❌ Database connection error:', error);
      throw error;
    }
  }
  return db;
}

async function initializeTables() {
  if (!db) {
    console.error('❌ Database not initialized');
    return;
  }

  try {
    // Users table
    await db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        phone TEXT,
        password_hash TEXT NOT NULL,
        plan TEXT DEFAULT 'basic',
        status TEXT DEFAULT 'active',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Orders table
    await db.exec(`
      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        platform TEXT NOT NULL,
        product_url TEXT NOT NULL,
        comment_count INTEGER NOT NULL,
        rating INTEGER NOT NULL,
        custom_comment TEXT,
        keywords TEXT,
        delivery_option TEXT,
        total_price REAL NOT NULL,
        status TEXT DEFAULT 'pending',
        progress INTEGER DEFAULT 0,
        shipping_tracking_number TEXT,
        shipping_status TEXT DEFAULT 'not_shipped',
        shipping_notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )
    `);

    console.log('✅ Database tables initialized successfully!');
  } catch (error) {
    console.error('❌ Database initialization error:', error);
    throw error;
  }
}

module.exports = { getDatabase, initializeTables };