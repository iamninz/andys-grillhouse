import { Pool } from '@neondatabase/serverless';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import * as schema from '@shared/schema';
import { drizzle } from 'drizzle-orm/neon-serverless';
import { drizzle as mysqlDrizzle } from 'drizzle-orm/mysql2';
import ws from 'ws';
import { neonConfig } from '@neondatabase/serverless';

// Setup WebSocket for Neon
neonConfig.webSocketConstructor = ws;

// Load environment variables for migration
dotenv.config({ path: '.env.migration' });

async function migratePgToMySql() {
  console.log('Starting migration from PostgreSQL to MySQL...');
  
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
    console.error('Missing MySQL credentials. Make sure MYSQL_HOST, MYSQL_USER, MYSQL_PASSWORD, and MYSQL_DATABASE are set.');
    process.exit(1);
  }
  
  // Initialize PostgreSQL connection
  console.log('Connecting to PostgreSQL database...');
  const pgPool = new Pool({ connectionString: pgConnectionString });
  const pgDb = drizzle(pgPool, { schema });
  
  // Initialize MySQL connection
  console.log('Connecting to MySQL database...');
  const mysqlPool = mysql.createPool({
    host: process.env.MYSQL_HOST,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
    port: parseInt(process.env.MYSQL_PORT || '3306'),
  });
  const mysqlDb = mysqlDrizzle(mysqlPool);
  
  try {
    // Migrate tables
    console.log('Migrating tables...');
    const tables = await pgDb.select().from(schema.tables);
    
    if (tables.length > 0) {
      console.log(`Found ${tables.length} tables to migrate`);
      
      // Clear existing data to avoid conflicts
      await mysqlPool.execute('SET FOREIGN_KEY_CHECKS = 0');
      await mysqlPool.execute('TRUNCATE TABLE tables');
      await mysqlPool.execute('SET FOREIGN_KEY_CHECKS = 1');
      
      for (const table of tables) {
        console.log(`Migrating table: ${table.name}`);
        
        // Insert raw query to ensure ID is preserved, including the is_active field
        await mysqlPool.execute(
          'INSERT INTO tables (id, name, x, y, width, height, shape, capacity, zone, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [table.id, table.name, table.x, table.y, table.width, table.height, table.shape, table.capacity, table.zone, 1]
        );
      }
      console.log('Tables migration completed');
    } else {
      console.log('No tables found to migrate');
    }
    
    // Migrate reservations
    console.log('Migrating reservations...');
    const reservations = await pgDb.select().from(schema.reservations);
    
    if (reservations.length > 0) {
      console.log(`Found ${reservations.length} reservations to migrate`);
      
      // Clear existing data
      await mysqlPool.execute('SET FOREIGN_KEY_CHECKS = 0');
      await mysqlPool.execute('TRUNCATE TABLE reservations');
      await mysqlPool.execute('SET FOREIGN_KEY_CHECKS = 1');
      
      for (const reservation of reservations) {
        console.log(`Migrating reservation for: ${reservation.name}`);
        
        // Use raw query to handle all fields correctly, adjusting field names and ensuring no undefined values
        const guests = reservation.guests || reservation.party_size || 1;
        const tableId = reservation.tableId || reservation.table_id || 1;
        const specialRequests = reservation.specialRequests || reservation.special_requests || null;
        const status = reservation.status || 'confirmed';
        const createdAt = reservation.createdAt || reservation.created_at || new Date();
        
        await mysqlPool.execute(
          'INSERT INTO reservations (id, name, email, phone, date, time, guests, table_id, special_requests, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [
            reservation.id, 
            reservation.name, 
            reservation.email, 
            reservation.phone, 
            reservation.date, 
            reservation.time, 
            guests,
            tableId,
            specialRequests,
            status,
            createdAt
          ]
        );
      }
      console.log('Reservations migration completed');
    } else {
      console.log('No reservations found to migrate');
    }
    
    // Migrate menu categories if they exist
    try {
      console.log('Migrating menu categories...');
      const categories = await pgDb.select().from(schema.menuCategories);
      
      if (categories.length > 0) {
        console.log(`Found ${categories.length} menu categories to migrate`);
        
        // Clear existing data
        await mysqlPool.execute('SET FOREIGN_KEY_CHECKS = 0');
        await mysqlPool.execute('TRUNCATE TABLE menu_categories');
        await mysqlPool.execute('SET FOREIGN_KEY_CHECKS = 1');
        
        for (const category of categories) {
          console.log(`Migrating category: ${category.name}`);
          
          await mysqlPool.execute(
            'INSERT INTO menu_categories (id, name, slug, display_order) VALUES (?, ?, ?, ?)',
            [category.id, category.name, category.slug || '', category.order || 0]
          );
        }
        console.log('Menu categories migration completed');
      } else {
        console.log('No menu categories found to migrate');
      }
      
      // Migrate menu items
      console.log('Migrating menu items...');
      const items = await pgDb.select().from(schema.menuItems);
      
      if (items.length > 0) {
        console.log(`Found ${items.length} menu items to migrate`);
        
        // Clear existing data
        await mysqlPool.execute('SET FOREIGN_KEY_CHECKS = 0');
        await mysqlPool.execute('TRUNCATE TABLE menu_items');
        await mysqlPool.execute('SET FOREIGN_KEY_CHECKS = 1');
        
        for (const item of items) {
          console.log(`Migrating menu item: ${item.name}`);
          
          // Handle field name differences and prevent undefined values
          const categoryId = item.categoryId || item.category_id || 1;
          const imageUrl = item.image || item.image_url || null;
          const isSpecial = item.isSpecial || item.is_special || false;
          
          await mysqlPool.execute(
            'INSERT INTO menu_items (id, name, description, price, category_id, image_url, is_special) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [
              item.id, 
              item.name, 
              item.description, 
              item.price, 
              categoryId, 
              imageUrl, 
              isSpecial ? 1 : 0  // Convert boolean to 1/0 for MySQL
            ]
          );
        }
        console.log('Menu items migration completed');
      } else {
        console.log('No menu items found to migrate');
      }
    } catch (err) {
      console.log('Menu tables not found or could not be migrated:', err);
    }
    
    console.log('Migration completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    // Close connections
    await pgPool.end();
    await mysqlPool.end();
  }
}

// Run the migration
migratePgToMySql();