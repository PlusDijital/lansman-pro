const { getDatabase, initializeTables } = require('../config/database');

async function runMigration() {
  try {
    console.log('🚀 Database migration başlatılıyor...');

    await initializeTables();

    const db = await getDatabase();

    // Users tablosu
    await db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        phone TEXT,
        password_hash TEXT NOT NULL,
        plan TEXT DEFAULT 'free',
        status TEXT DEFAULT 'active',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Orders tablosu
    await db.exec(`
      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARYKEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        platform TEXT NOT NULL,
        product_url TEXT,
        comment_count INTEGER DEFAULT 0,
        rating INTEGER DEFAULT 5,
        custom_comment TEXT,
        keywords TEXT,
        delivery_option TEXT DEFAULT '3days',
        total_price REAL DEFAULT 0,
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

    // Add uploaded_images column if it doesn't exist
    try {
      await db.exec(`ALTER TABLE orders ADD COLUMN uploaded_images TEXT`);
      console.log('✅ uploaded_images kolonu eklendi');
    } catch (error) {
      if (error.message.includes('duplicate column name')) {
        console.log('✅ uploaded_images kolonu zaten mevcut');
      } else {
        console.error('❌ uploaded_images kolonu eklenirken hata:', error);
      }
    }

    console.log('✅ Database migration tamamlandı!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration hatası:', error);
    process.exit(1);
  }
}

runMigration();