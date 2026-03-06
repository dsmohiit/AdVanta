const db = require('./config/db');
const { ensureDatabase, seedDatabase } = require('./services/database');

(async () => {
  try {
    await ensureDatabase();
    await seedDatabase();
    const { rows } = await db.query('SELECT COUNT(*)::int AS users FROM users');
    console.log(`Seed complete. Users in database: ${rows[0].users}`);
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }
})();

