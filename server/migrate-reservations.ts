import { Pool } from '@neondatabase/serverless';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import ws from 'ws';
import { neonConfig } from '@neondatabase/serverless';

// Setup WebSocket for Neon
neonConfig.webSocketConstructor = ws;

// Load environment variables for migration
dotenv.config({ path: '.env.migration' });

async function migrateReservations() {
  console.log('Starting migration of reservations from PostgreSQL to MySQL...');
  
  // Format PostgreSQL connection string if using individual variables
  let pgConnectionString = process.env.DATABASE_URL;
  if (!pgConnectionString && process.env.PGUSER) {
    pgConnectionString = `postgresql://${process.env.PGUSER}:${process.env.PGPASSWORD}@${process.env.PGHOST}:${process.env.PGPORT}/${process.env.PGDATABASE}`;
  }
  
  // Check for required environment variables
  if (!pgConnectionString) {
    console.error('Missing PostgreSQL connection details');
    process.exit(1);
  }
  
  if (!process.env.MYSQL_HOST || !process.env.MYSQL_USER || 
      !process.env.MYSQL_PASSWORD || !process.env.MYSQL_DATABASE) {
    console.error('Missing MySQL credentials.');
    process.exit(1);
  }
  
  // Initialize PostgreSQL connection
  console.log('Connecting to PostgreSQL database...');
  const pgPool = new Pool({ connectionString: pgConnectionString });
  
  // Initialize MySQL connection
  console.log('Connecting to MySQL database...');
  const mysqlPool = mysql.createPool({
    host: process.env.MYSQL_HOST,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
    port: parseInt(process.env.MYSQL_PORT || '3306'),
  });
  
  try {
    // Get PostgreSQL reservations
    console.log('Fetching reservations from PostgreSQL...');
    const pgReservations = await pgPool.query('SELECT * FROM reservations');
    
    if (pgReservations.rowCount && pgReservations.rowCount > 0) {
      console.log(`Found ${pgReservations.rowCount} reservations to migrate`);
      
      // Clear existing data in MySQL
      console.log('Preparing MySQL table...');
      await mysqlPool.execute('SET FOREIGN_KEY_CHECKS = 0');
      await mysqlPool.execute('TRUNCATE TABLE reservations');
      await mysqlPool.execute('SET FOREIGN_KEY_CHECKS = 1');
      
      // Insert each reservation
      for (const reservation of pgReservations.rows) {
        console.log(`Migrating reservation for: ${reservation.name}`);
        
        // Determine column names in PostgreSQL schema
        const tableIdColumn = 'table_id' in reservation ? 'table_id' : 'tableid';
        const guestsColumn = 'party_size' in reservation ? 'party_size' : 'guests';
        const specialRequestsColumn = 'special_requests' in reservation ? 'special_requests' : 'specialrequests';
        const createdAtColumn = 'created_at' in reservation ? 'created_at' : 'createdat';
        
        // Use SQL parameters to prevent injection and handle column names
        const phone = reservation.phone || '';
        const date = reservation.date || '2023-01-01';
        const time = reservation.time || '18:00';
        const guests = reservation[guestsColumn] || 1;
        const tableId = reservation[tableIdColumn] || 1;
        const specialRequests = reservation[specialRequestsColumn] || null;
        const status = reservation.status || 'confirmed';
        const createdAt = reservation[createdAtColumn] || new Date();
        
        // Insert into MySQL
        await mysqlPool.execute(
          'INSERT INTO reservations (id, name, email, phone, date, time, guests, table_id, special_requests, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [
            reservation.id,
            reservation.name,
            reservation.email,
            phone,
            date,
            time,
            guests,
            tableId,
            specialRequests,
            status,
            createdAt
          ]
        );
      }
      console.log('Reservations migration completed successfully!');
    } else {
      console.log('No reservations found to migrate');
    }
  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    await pgPool.end();
    await mysqlPool.end();
  }
}

// Run the migration
migrateReservations();