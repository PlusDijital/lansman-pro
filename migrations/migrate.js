const { getDatabase, initializeTables } = require('../config/database');

async function runMigration() {
  try {
    console.log('🚀 Database migration başlatılıyor...');

    await initializeTables();

    console.log('✅ Database migration tamamlandı!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration hatası:', error);
    process.exit(1);
  }
}

runMigration();