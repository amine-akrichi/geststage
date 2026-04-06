require('dotenv').config();
const { pool } = require('./src/db/pool');

const run = async () => {
  try {
    // Check if plannings table exists
    const [tables] = await pool.query("SHOW TABLES LIKE 'plannings'");
    if (tables.length > 0) {
      console.log('Table plannings already exists');
    } else {
      // Rename meetings to plannings
      await pool.query('RENAME TABLE meetings TO plannings');
      console.log('Table renamed from meetings to plannings');
    }
    await pool.end();
    console.log('Done');
  } catch (err) {
    console.error(err.message);
    await pool.end();
    process.exit(1);
  }
};

run();