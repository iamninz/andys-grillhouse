import { Pool } from '@neondatabase/serverless';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import ws from 'ws';
import { neonConfig } from '@neondatabase/serverless';

// Setup WebSocket for Neon
neonConfig.webSocketConstructor = ws;

// Load environment variables for migration
dotenv.config({ path: '.env.migration' });

async function directMigration() {
  console.log('Starting direct PostgreSQL to MySQL migration...');
  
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
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });
  
  try {
    // Get all reservation IDs from PostgreSQL
    console.log('Getting reservation IDs from PostgreSQL...');
    const pgReservationIds = await pgPool.query('SELECT id FROM reservations ORDER BY id');
    
    if (pgReservationIds.rowCount && pgReservationIds.rowCount > 0) {
      const totalCount = pgReservationIds.rowCount;
      console.log(`Found ${totalCount} reservations to migrate`);
      
      // Clear the MySQL reservations table
      console.log('Clearing MySQL reservations table...');
      await mysqlPool.execute('SET FOREIGN_KEY_CHECKS = 0');
      await mysqlPool.execute('TRUNCATE TABLE reservations');
      await mysqlPool.execute('SET FOREIGN_KEY_CHECKS = 1');
      
      // Process each reservation individually to avoid timeout issues
      console.log('Starting migration of individual reservations...');
      let successCount = 0;
      
      // Process in smaller batches
      const batchSize = 2;
      for (let i = 0; i < totalCount; i += batchSize) {
        const endIndex = Math.min(i + batchSize, totalCount);
        console.log(`Processing reservations ${i+1} to ${endIndex} (of ${totalCount})...`);
        
        for (let j = i; j < endIndex; j++) {
          const reservationId = pgReservationIds.rows[j].id;
          
          // Get the individual reservation from PostgreSQL
          const pgReservation = await pgPool.query('SELECT * FROM reservations WHERE id = $1', [reservationId]);
          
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
            } catch (error) {
              console.error(`Error migrating reservation ${reservation.id}:`, error);
            }
          }
        }
        
        // Add a small pause between batches
        if (i + batchSize < totalCount) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }
      
      // Check final count
      const [mysqlCount] = await mysqlPool.execute('SELECT COUNT(*) as count FROM reservations');
      console.log(`\nMigration completed. Successfully migrated ${successCount}/${totalCount} reservations.`);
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
directMigration();