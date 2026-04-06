const fs = require('fs');
const path = require('path');
require('dotenv').config();
const { pool } = require('./pool');

const migrate = async () => {
  const migrationsDir = path.join(__dirname, 'migrations');
  const files = fs.readdirSync(migrationsDir).filter(f => f.endsWith('.sql')).sort();

  for (const file of files) {
    const sqlPath = path.join(migrationsDir, file);
    const sql = fs.readFileSync(sqlPath, 'utf8');
    await pool.query(sql);
    console.log(`Executed migration: ${file}`);
  }

  await pool.end();
  console.log('All migrations complete.');
};

migrate().catch((err) => {
  console.error('Migration failed:', err.message);
  process.exit(1);
});
