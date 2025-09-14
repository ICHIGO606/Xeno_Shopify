const mysql = require('mysql2/promise');
require('dotenv').config();

async function createDatabase() {
  // Create connection without database name
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
  });

  try {
    // Create database if it doesn't exist
    const dbName = process.env.DB_NAME || 'xeno_shopify';
    console.log(`Creating database ${dbName} if it doesn't exist...`);
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${dbName}`);
    console.log(`Database ${dbName} created or already exists.`);
    
    console.log('Database creation completed successfully.');
  } catch (error) {
    console.error('Error creating database:', error);
  } finally {
    await connection.end();
  }
}

// Run the database creation
if (require.main === module) {
  createDatabase()
    .then(() => {
      console.log('Database creation completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Database creation failed:', error);
      process.exit(1);
    });
}

module.exports = { createDatabase };