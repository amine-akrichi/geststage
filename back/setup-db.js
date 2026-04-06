require('dotenv').config();
const mysql = require('mysql2/promise');

async function setup() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || ''
  });

  console.log('Connected to MySQL server');

  // Create database if not exists
  const dbName = process.env.DB_NAME || 'gestionstage';
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
  console.log(`Database '${dbName}' created or already exists`);

  await connection.end();
  console.log('Setup complete. Now run: npm run migrate');
}

setup().catch(err => {
  console.error('Setup failed:', err.message);
  process.exit(1);
});
