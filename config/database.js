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
          user_id INTEGER NOT NULL,
          platform TEXT NOT NULL,
          product_url TEXT,
          comment_count INTEGER DEFAULT 5,
          rating INTEGER DEFAULT 5,
          custom_comment TEXT,
          keywords TEXT,
          delivery_option TEXT DEFAULT '3days',
          total_price DECIMAL(10,2) DEFAULT 0,
          product_price DECIMAL(10,2) DEFAULT 0,
          status TEXT DEFAULT 'pending',
          progress INTEGER DEFAULT 0,
          manual_order_number TEXT,
          shipping_tracking_number TEXT,
          shipping_status TEXT DEFAULT 'not_shipped',
          shipping_notes TEXT,
          uploaded_images TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users (id)
        )
      `);

      // Add manual_order_number column if it doesn't exist
      try {
        await db.exec(`ALTER TABLE orders ADD COLUMN manual_order_number TEXT`);
        console.log('✅ Manual order number column added to orders table');
      } catch (error) {
        if (!error.message.includes('duplicate column name')) {
          console.error('❌ Error adding manual_order_number column:', error);
        }
      }

      // Add uploaded_images column if it doesn't exist
      try {
        await db.exec(`ALTER TABLE orders ADD COLUMN uploaded_images TEXT`);
        console.log('✅ Uploaded images column added to orders table');
      } catch (error) {
        if (!error.message.includes('duplicate column name')) {
          console.error('❌ Error adding uploaded_images column:', error);
        }
      }

      // Add product_price column if it doesn't exist
      try {
        await db.exec(`ALTER TABLE orders ADD COLUMN product_price DECIMAL(10,2) DEFAULT 0`);
        console.log('✅ Product price column added to orders table');
      } catch (error) {
        if (!error.message.includes('duplicate column name')) {
          console.error('❌ Error adding product_price column:', error);
        }
      }

    console.log('✅ Database tables initialized successfully!');
  } catch (error) {
    console.error('❌ Database initialization error:', error);
    throw error;
  }
}

module.exports = { getDatabase, initializeTables };