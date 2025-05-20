import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

async function checkCurrentReservations() {
  console.log('Checking current MySQL reservation count...');
  
  if (!process.env.MYSQL_HOST || !process.env.MYSQL_USER || 
      !process.env.MYSQL_PASSWORD || !process.env.MYSQL_DATABASE) {
    console.error('Missing MySQL credentials. Make sure MYSQL_HOST, MYSQL_USER, MYSQL_PASSWORD, and MYSQL_DATABASE are set.');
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
    // Check current reservation count
    const [count] = await pool.execute('SELECT COUNT(*) as count FROM reservations');
    console.log(`Current reservation count in MySQL: ${(count as any)[0].count}`);
    
    if ((count as any)[0].count > 0) {
      // Get some sample reservations
      const [recent] = await pool.execute('SELECT id, name, date, time FROM reservations ORDER BY id DESC LIMIT 10');
      console.log('\nRecent reservations:');
      console.table(recent);
      
      // Get highest and lowest IDs
      const [minMaxId] = await pool.execute('SELECT MIN(id) as min_id, MAX(id) as max_id FROM reservations');
      console.log('\nID range:');
      console.log(`Minimum ID: ${(minMaxId as any)[0].min_id}`);
      console.log(`Maximum ID: ${(minMaxId as any)[0].max_id}`);
    }
  } catch (error) {
    console.error('Error checking reservations:', error);
  } finally {
    await pool.end();
  }
}

// Run the check
checkCurrentReservations();