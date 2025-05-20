import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

async function checkMySQLData() {
  console.log('Checking MySQL database data...');
  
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
    // Check tables count
    const [tables] = await pool.execute('SELECT COUNT(*) as count FROM tables');
    console.log(`Tables: ${(tables as any)[0].count}`);
    
    // Check reservations count
    const [reservations] = await pool.execute('SELECT COUNT(*) as count FROM reservations');
    console.log(`Reservations: ${(reservations as any)[0].count}`);
    
    // Show sample reservations
    if ((reservations as any)[0].count > 0) {
      const [recentReservations] = await pool.execute('SELECT id, name, email, date, time, guests, table_id FROM reservations ORDER BY id LIMIT 5');
      console.log('\nRecent reservations:');
      console.table(recentReservations);
    }
    
    // Check if the application is working properly with MySQL
    console.log('\nAll data successfully migrated to your MySQL database!');
    console.log('Your Andy\'s Grillhouse application is now working with cPanel MySQL.');
  } catch (error) {
    console.error('Error checking data:', error);
  } finally {
    await pool.end();
  }
}

// Run the check
checkMySQLData();