import { Pool } from '@neondatabase/serverless';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import ws from 'ws';
import { neonConfig } from '@neondatabase/serverless';

// Setup WebSocket for Neon
neonConfig.webSocketConstructor = ws;

// Load environment variables for migration
dotenv.config({ path: '.env.migration' });

async function migrateAllReservations() {
  console.log('Starting migration of all reservations from PostgreSQL to MySQL...');
  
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
    // Step 1: Count all reservations in PostgreSQL
    console.log('Counting reservations in PostgreSQL...');
    const pgReservationCount = await pgPool.query('SELECT COUNT(*) FROM reservations');
    const totalCount = parseInt(pgReservationCount.rows[0].count);
    console.log(`Total reservations in PostgreSQL: ${totalCount}`);
    
    // Step 2: Get all reservations from PostgreSQL
    console.log('Fetching all reservations from PostgreSQL...');
    const pgReservations = await pgPool.query('SELECT * FROM reservations');
    
    if (pgReservations.rowCount && pgReservations.rowCount > 0) {
      console.log(`Found ${pgReservations.rowCount} reservations to migrate`);
      
      // Step 3: Prepare MySQL table
      console.log('Preparing MySQL reservations table...');
      await mysqlPool.execute('SET FOREIGN_KEY_CHECKS = 0');
      await mysqlPool.execute('TRUNCATE TABLE reservations');
      await mysqlPool.execute('SET FOREIGN_KEY_CHECKS = 1');
      
      // Migrate reservations in smaller batches
      const batchSize = 5;
      const batches = Math.ceil(pgReservations.rows.length / batchSize);
      let successCount = 0;
      
      console.log(`Migrating in ${batches} batches of up to ${batchSize} reservations each...`);
      
      for (let i = 0; i < batches; i++) {
        const start = i * batchSize;
        const end = Math.min(start + batchSize, pgReservations.rows.length);
        const batchRows = pgReservations.rows.slice(start, end);
        
        console.log(`Processing batch ${i+1}/${batches} (reservations ${start+1}-${end})...`);
        
        for (const reservation of batchRows) {
          try {
            console.log(`Migrating reservation ${reservation.id} for: ${reservation.name}`);
            
            // Handle different possible field names across schemas
            let phone = '';
            if ('phone' in reservation) phone = reservation.phone || '';
            
            let date = '2023-01-01';
            if ('date' in reservation) date = reservation.date || date;
            
            let time = '18:00';
            if ('time' in reservation) time = reservation.time || time;
            
            let guests = 1;
            if ('guests' in reservation) guests = reservation.guests;
            else if ('party_size' in reservation) guests = reservation.party_size;
            
            let tableId = 1;
            if ('table_id' in reservation) tableId = reservation.table_id;
            else if ('tableid' in reservation) tableId = reservation.tableid;
            
            let specialRequests = null;
            if ('special_requests' in reservation) specialRequests = reservation.special_requests;
            else if ('specialrequests' in reservation) specialRequests = reservation.specialrequests;
            
            let status = 'confirmed';
            if ('status' in reservation) status = reservation.status || status;
            
            let createdAt = new Date();
            if ('created_at' in reservation) createdAt = reservation.created_at;
            else if ('createdat' in reservation) createdAt = reservation.createdat;
            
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
            
            successCount++;
          } catch (err) {
            console.error(`Error migrating reservation ${reservation.id} (${reservation.name}):`, err);
            // Continue with next reservation
          }
        }
        
        // Add a short pause between batches
        await new Promise(resolve => setTimeout(resolve, 500));
        console.log(`Completed batch ${i+1}/${batches}`);
      }
      
      // Check final count
      const [mysqlCount] = await mysqlPool.execute('SELECT COUNT(*) as count FROM reservations');
      console.log(`\nMigration completed. Successfully migrated ${successCount}/${pgReservations.rowCount} reservations.`);
      console.log(`Current reservations in MySQL: ${(mysqlCount as any)[0].count}`);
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
migrateAllReservations();