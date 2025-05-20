import { Pool } from '@neondatabase/serverless';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import ws from 'ws';
import { neonConfig } from '@neondatabase/serverless';

// Setup WebSocket for Neon
neonConfig.webSocketConstructor = ws;

// Load environment variables for migration
dotenv.config({ path: '.env.migration' });

async function finishMigration() {
  console.log('Finishing migration of remaining reservations...');
  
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
    // Find remaining reservations to migrate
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
      
      console.log(`Found ${missingIds.length} reservations still missing from MySQL`);
      
      if (missingIds.length > 0) {
        console.log('Missing IDs:', missingIds);
        
        // Insert the remaining reservations one by one
        for (const id of missingIds) {
          // Get the remaining reservation data
          console.log(`Migrating reservation ID ${id}...`);
          
          try {
            // Get the reservation data from PostgreSQL
            const result = await pgPool.query('SELECT * FROM reservations WHERE id = $1', [id]);
            
            if (result.rows.length > 0) {
              const reservation = result.rows[0];
              
              // Insert to MySQL, handling various field name possibilities
              await mysqlPool.execute(
                'INSERT INTO reservations (id, name, email, phone, date, time, guests, table_id, special_requests, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [
                  id,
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
              
              console.log(`Successfully migrated reservation ID ${id} for ${reservation.name}`);
            } else {
              console.log(`No data found for reservation ID ${id}`);
            }
          } catch (err) {
            console.error(`Error migrating reservation ${id}:`, err);
          }
        }
        
        // Final verification
        const [finalCount] = await mysqlPool.execute('SELECT COUNT(*) as count FROM reservations');
        console.log(`\nMigration complete. Final reservation count in MySQL: ${(finalCount as any)[0].count}`);
        
        if ((finalCount as any)[0].count === totalCount) {
          console.log('SUCCESS: All reservations have been successfully migrated!');
        } else {
          console.log(`WARNING: Only ${(finalCount as any)[0].count} out of ${totalCount} reservations were migrated.`);
        }
      } else {
        console.log('All reservations have already been migrated successfully!');
      }
    }
  } catch (error) {
    console.error('Error during migration:', error);
  } finally {
    await pgPool.end();
    await mysqlPool.end();
  }
}

// Run the migration
finishMigration();