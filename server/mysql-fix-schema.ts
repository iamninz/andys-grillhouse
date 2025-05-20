import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

async function fixMySQLSchema() {
  console.log('Fixing MySQL database schema to match application requirements...');
  
  if (!process.env.MYSQL_HOST || !process.env.MYSQL_USER || 
      !process.env.MYSQL_PASSWORD || !process.env.MYSQL_DATABASE) {
    console.error('Missing MySQL credentials.');
    process.exit(1);
  }
  
  // Create a connection pool
  const pool = mysql.createPool({
    host: process.env.MYSQL_HOST,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
    port: parseInt(process.env.MYSQL_PORT || '3306'),
  });
  
  try {
    // Fix reservations table
    console.log('Updating reservations table schema...');
    
    // Check if phone column exists
    const [phoneCheck] = await pool.execute("SELECT COUNT(*) as count FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'reservations' AND COLUMN_NAME = 'phone'", 
      [process.env.MYSQL_DATABASE]);
    
    if ((phoneCheck as any)[0].count === 0) {
      console.log('Adding phone column...');
      await pool.execute('ALTER TABLE reservations ADD COLUMN phone TEXT NOT NULL');
    }
    
    // Check if date column exists
    const [dateCheck] = await pool.execute("SELECT COUNT(*) as count FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'reservations' AND COLUMN_NAME = 'date'", 
      [process.env.MYSQL_DATABASE]);
    
    if ((dateCheck as any)[0].count === 0) {
      console.log('Adding date column...');
      await pool.execute('ALTER TABLE reservations ADD COLUMN date TEXT NOT NULL');
    }
    
    // Check if time column exists
    const [timeCheck] = await pool.execute("SELECT COUNT(*) as count FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'reservations' AND COLUMN_NAME = 'time'", 
      [process.env.MYSQL_DATABASE]);
    
    if ((timeCheck as any)[0].count === 0) {
      console.log('Adding time column...');
      await pool.execute('ALTER TABLE reservations ADD COLUMN time TEXT NOT NULL');
    }
    
    // Check if guests column exists
    const [guestsCheck] = await pool.execute("SELECT COUNT(*) as count FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'reservations' AND COLUMN_NAME = 'guests'", 
      [process.env.MYSQL_DATABASE]);
    
    if ((guestsCheck as any)[0].count === 0) {
      console.log('Adding guests column...');
      await pool.execute('ALTER TABLE reservations ADD COLUMN guests INT NOT NULL DEFAULT 1');
    }
    
    // Check if special_requests column exists
    const [requestsCheck] = await pool.execute("SELECT COUNT(*) as count FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'reservations' AND COLUMN_NAME = 'special_requests'", 
      [process.env.MYSQL_DATABASE]);
    
    if ((requestsCheck as any)[0].count === 0) {
      console.log('Adding special_requests column...');
      await pool.execute('ALTER TABLE reservations ADD COLUMN special_requests TEXT');
    }
    
    // Check if status column exists
    const [statusCheck] = await pool.execute("SELECT COUNT(*) as count FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'reservations' AND COLUMN_NAME = 'status'", 
      [process.env.MYSQL_DATABASE]);
    
    if ((statusCheck as any)[0].count === 0) {
      console.log('Adding status column...');
      await pool.execute('ALTER TABLE reservations ADD COLUMN status TEXT NOT NULL DEFAULT "confirmed"');
    }
    
    // Check if created_at column exists
    const [createdCheck] = await pool.execute("SELECT COUNT(*) as count FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'reservations' AND COLUMN_NAME = 'created_at'", 
      [process.env.MYSQL_DATABASE]);
    
    if ((createdCheck as any)[0].count === 0) {
      console.log('Adding created_at column...');
      await pool.execute('ALTER TABLE reservations ADD COLUMN created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP');
    }
    
    // Verify the updated schema
    const [columns] = await pool.execute('SHOW COLUMNS FROM reservations');
    console.log('\nUpdated reservations table structure:');
    console.table(columns);
    
    console.log('\nMySQL schema update completed successfully!');
  } catch (error) {
    console.error('Error updating schema:', error);
  } finally {
    await pool.end();
  }
}

// Run the fix
fixMySQLSchema();