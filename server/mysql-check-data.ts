/**
 * This script checks if your MySQL database contains data
 * It's a simple way to verify your MySQL setup is working
 */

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
    // Check tables
    console.log('Checking tables...');
    const [tables] = await pool.execute('SELECT COUNT(*) as count FROM tables');
    console.log(`Tables count: ${(tables as any)[0].count}`);
    
    // If tables exist, show some info about them
    if ((tables as any)[0].count > 0) {
      const [tableDetails] = await pool.execute('SELECT name, shape, capacity, zone FROM tables LIMIT 5');
      console.log('Sample tables:');
      console.table(tableDetails);
    }
    
    // Check reservations
    console.log('\nChecking reservations...');
    const [reservations] = await pool.execute('SELECT COUNT(*) as count FROM reservations');
    console.log(`Reservations count: ${(reservations as any)[0].count}`);
    
    // If reservations exist, show some info about them
    if ((reservations as any)[0].count > 0) {
      const [reservationDetails] = await pool.execute(
        'SELECT * FROM reservations ORDER BY date DESC LIMIT 5'
      );
      console.log('Recent reservations:');
      console.table(reservationDetails);
    }
    
    // Check menu categories if they exist
    try {
      console.log('\nChecking menu categories...');
      const [categories] = await pool.execute('SELECT COUNT(*) as count FROM menu_categories');
      console.log(`Menu categories count: ${(categories as any)[0].count}`);
      
      if ((categories as any)[0].count > 0) {
        const [categoryDetails] = await pool.execute('SELECT id, name FROM menu_categories');
        console.log('Menu categories:');
        console.table(categoryDetails);
      }
    } catch (err) {
      console.log('Menu categories table does not exist or is empty');
    }
    
    // Check menu items if they exist
    try {
      console.log('\nChecking menu items...');
      const [items] = await pool.execute('SELECT COUNT(*) as count FROM menu_items');
      console.log(`Menu items count: ${(items as any)[0].count}`);
      
      if ((items as any)[0].count > 0) {
        const [itemDetails] = await pool.execute(
          'SELECT id, name, price, category_id FROM menu_items LIMIT 5'
        );
        console.log('Sample menu items:');
        console.table(itemDetails);
      }
    } catch (err) {
      console.log('Menu items table does not exist or is empty');
    }
    
    console.log('\nDatabase check completed successfully!');
  } catch (error) {
    console.error('Error checking database:', error);
  } finally {
    await pool.end();
  }
}

// Run the check
checkMySQLData();