import { Pool } from '@neondatabase/serverless';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import ws from 'ws';
import { neonConfig } from '@neondatabase/serverless';

// Setup WebSocket for Neon
neonConfig.webSocketConstructor = ws;

// Load environment variables for migration
dotenv.config({ path: '.env.migration' });

async function migrateMissingReservations() {
  console.log('Starting migration of missing reservations...');
  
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
    // First, find out which reservations are already in MySQL
    console.log('Finding existing reservation IDs in MySQL...');
    const [existingIds] = await mysqlPool.execute('SELECT id FROM reservations');
    const existingIdSet = new Set((existingIds as any[]).map(row => row.id));
    
    console.log(`Found ${existingIdSet.size} reservations already in MySQL`);
    
    // Get all reservation IDs from PostgreSQL
    console.log('Getting all reservation IDs from PostgreSQL...');
    const pgReservationIds = await pgPool.query('SELECT id FROM reservations ORDER BY id');
    
    if (pgReservationIds.rowCount && pgReservationIds.rowCount > 0) {
      const totalCount = pgReservationIds.rowCount;
      console.log(`Found ${totalCount} total reservations in PostgreSQL`);
      
      // Find missing IDs
      const missingIds = [];
      for (const row of pgReservationIds.rows) {
        if (!existingIdSet.has(row.id)) {
          missingIds.push(row.id);
        }
      }
      
      console.log(`Found ${missingIds.length} reservations missing from MySQL`);
      
      if (missingIds.length > 0) {
        console.log('Missing IDs:', missingIds);
        
        // Migrate the missing reservations
        let successCount = 0;
        
        for (const id of missingIds) {
          // Get the reservation from PostgreSQL
          const pgReservation = await pgPool.query('SELECT * FROM reservations WHERE id = $1', [id]);
          
          if (pgReservation.rows.length > 0) {
            const reservation = pgReservation.rows[0];
            console.log(`Migrating reservation ${reservation.id} for: ${reservation.name}`);
            
            try {
              // Insert into MySQL
              await mysqlPool.execute(
                'INSERT INTO reservations (id, name, email, phone, date, time, guests, table_id, special_requests, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [
                  reservation.id,
                  reservation.name || 'Guest',
                  reservation.email || 'guest@example.com',
                  reservation.phone || '',
                  reservation.date || '2023-01-01',
                  reservation.time || '18:00',
                  reservation.guests || reservation.party_size || 1,
                  reservation.table_id || reservation.tableid || 1,
                  reservation.special_requests || reservation.specialrequests || null,
                  reservation.status || 'confirmed',
                  reservation.created_at || reservation.createdat || new Date()
                ]
              );
              
              successCount++;
              console.log(`Successfully migrated reservation ${reservation.id}`);
            } catch (error) {
              console.error(`Error migrating reservation ${reservation.id}:`, error);
            }
          }
        }
        
        // Check final count
        const [mysqlCount] = await mysqlPool.execute('SELECT COUNT(*) as count FROM reservations');
        console.log(`\nMigration completed. Successfully migrated ${successCount}/${missingIds.length} missing reservations.`);
        console.log(`Current total reservations in MySQL: ${(mysqlCount as any)[0].count}`);
      } else {
        console.log('No missing reservations to migrate.');
      }
    } else {
      console.log('No reservations found in PostgreSQL');
    }
  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    await pgPool.end();
    await mysqlPool.end();
  }
}

// Run the migration
migrateMissingReservations();