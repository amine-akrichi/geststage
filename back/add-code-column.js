require('dotenv').config();
const { pool } = require('./src/db/pool');

const run = async () => {
  try {
    // Check if column exists
    const [cols] = await pool.query("SHOW COLUMNS FROM projects LIKE 'code'");
    if (cols.length > 0) {
      console.log('Column code already exists');
    } else {
      // Add column with temporary default
      await pool.query('ALTER TABLE projects ADD COLUMN code VARCHAR(50) NOT NULL DEFAULT "TEMP"');
      console.log('Column code added');

      // Update existing rows with generated codes
      const [rows] = await pool.query('SELECT id, created_at FROM projects');
      for (const row of rows) {
        const year = new Date(row.created_at).getFullYear().toString().slice(-2);
        const code = `ID${year}PFE${String(row.id).padStart(3, '0')}`;
        await pool.query('UPDATE projects SET code = ? WHERE id = ?', [code, row.id]);
      }
      console.log('Existing projects updated with codes');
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