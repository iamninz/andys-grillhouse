import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

async function checkReservationsStructure() {
  console.log('Checking MySQL reservations table structure...');
  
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
    // Get table structure
    const [columns] = await pool.execute('SHOW COLUMNS FROM reservations');
    console.log('Reservations table structure:');
    console.table(columns);
    
    // Get full description of table
    const [tableDesc] = await pool.execute('DESCRIBE reservations');
    console.log('\nFull table description:');
    console.table(tableDesc);
    
    // Get example data if available
    try {
      const [rows] = await pool.execute('SELECT * FROM reservations LIMIT 1');
      console.log('\nExample reservation (if available):');
      console.table(rows);
    } catch (err) {
      console.log('No reservations found in the table.');
    }
  } catch (error) {
    console.error('Error checking reservations table:', error);
  } finally {
    await pool.end();
  }
}

// Run the check
checkReservationsStructure();