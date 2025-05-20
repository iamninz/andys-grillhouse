import { Pool } from '@neondatabase/serverless';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import ws from 'ws';
import { neonConfig } from '@neondatabase/serverless';

// Setup WebSocket for Neon
neonConfig.webSocketConstructor = ws;

// Load environment variables for migration
dotenv.config({ path: '.env.migration' });

async function migrateAllData() {
  console.log('Starting complete data migration from PostgreSQL to MySQL...');
  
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
    // Set MySQL to allow larger batch inserts and longer query execution
    await mysqlPool.execute('SET GLOBAL max_allowed_packet = 67108864'); // 64MB
    await mysqlPool.execute('SET GLOBAL connect_timeout = 600'); // 10 minutes
    await mysqlPool.execute('SET GLOBAL wait_timeout = 600'); // 10 minutes
    
    // Step 1: Count all reservations in PostgreSQL
    console.log('Counting reservations in PostgreSQL...');
    const pgReservationCount = await pgPool.query('SELECT COUNT(*) FROM reservations');
    const totalCount = parseInt(pgReservationCount.rows[0].count);
    console.log(`Total reservations in PostgreSQL: ${totalCount}`);
    
    // Step 2: Prepare the MySQL table by truncating it first
    console.log('Preparing MySQL reservations table...');
    await mysqlPool.execute('SET FOREIGN_KEY_CHECKS = 0');
    await mysqlPool.execute('TRUNCATE TABLE reservations');
    await mysqlPool.execute('SET FOREIGN_KEY_CHECKS = 1');
    
    // Step 3: Get all reservations from PostgreSQL
    console.log('Fetching all reservations from PostgreSQL...');
    const pgReservations = await pgPool.query('SELECT * FROM reservations');
    
    if (pgReservations.rowCount && pgReservations.rowCount > 0) {
      console.log(`Found ${pgReservations.rowCount} reservations to migrate`);
      
      // Migrate in batches of 10 to avoid timeout issues
      const batchSize = 10;
      const batches = Math.ceil(pgReservations.rows.length / batchSize);
      
      console.log(`Migrating in ${batches} batches of ${batchSize} reservations each...`);
      
      for (let i = 0; i < batches; i++) {
        const start = i * batchSize;
        const end = Math.min(start + batchSize, pgReservations.rows.length);
        const batchRows = pgReservations.rows.slice(start, end);
        
        console.log(`Processing batch ${i+1}/${batches} (reservations ${start+1}-${end})...`);
        
        for (const reservation of batchRows) {
          // Insert each reservation with careful handling of missing columns
          try {
            console.log(`Migrating reservation for: ${reservation.name}`);
            
            // Determine column names in PostgreSQL schema and handle any missing data
            const phone = reservation.phone || '';
            const date = reservation.date || '2023-01-01';
            const time = reservation.time || '18:00';
            
            // Handle different field names in schema
            const guests = reservation.guests || reservation.party_size || 1;
            const tableId = reservation.table_id || reservation.tableid || 1;
            const specialRequests = reservation.special_requests || reservation.specialrequests || null;
            const status = reservation.status || 'confirmed';
            const createdAt = reservation.created_at || reservation.createdat || new Date();
            
            // Insert into MySQL with explicit handling of each field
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
          } catch (err) {
            console.error(`Error migrating reservation ${reservation.id} (${reservation.name}):`, err);
            // Continue with next reservation even if one fails
          }
        }
        
        console.log(`Completed batch ${i+1}/${batches}`);
      }
      
      // Check final count in MySQL to verify all data was migrated
      const [mysqlCount] = await mysqlPool.execute('SELECT COUNT(*) as count FROM reservations');
      console.log(`\nMigration completed. Reservations in MySQL: ${(mysqlCount as any)[0].count}`);
      
      if ((mysqlCount as any)[0].count === pgReservations.rowCount) {
        console.log('All reservations were successfully migrated!');
      } else {
        console.log(`Warning: Only ${(mysqlCount as any)[0].count} out of ${pgReservations.rowCount} reservations were migrated.`);
      }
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
migrateAllData();