import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.mysql' });

// MySQL connection credentials from environment variables
const MYSQL_HOST = process.env.MYSQL_HOST;
const MYSQL_PORT = parseInt(process.env.MYSQL_PORT || '3306');
const MYSQL_USER = process.env.MYSQL_USER;
const MYSQL_PASSWORD = process.env.MYSQL_PASSWORD;
const MYSQL_DATABASE = process.env.MYSQL_DATABASE;

async function inspectMySQLDatabase() {
  console.log(`===== Inspecting MySQL Database: ${MYSQL_DATABASE} =====`);
  
  if (!MYSQL_HOST || !MYSQL_USER || !MYSQL_PASSWORD || !MYSQL_DATABASE) {
    console.error('Missing MySQL connection details. Please check your .env.mysql file.');
    process.exit(1);
  }
  
  try {
    console.log(`Connecting to MySQL database at ${MYSQL_HOST}...`);
    const connection = await mysql.createConnection({
      host: MYSQL_HOST,
      port: MYSQL_PORT,
      user: MYSQL_USER,
      password: MYSQL_PASSWORD,
      database: MYSQL_DATABASE
    });
    
    console.log('Connection successful. Checking tables...');
    
    // Get list of tables
    const [tables] = await connection.execute('SHOW TABLES');
    console.log('\nTables in database:');
    console.log(tables);
    
    // Get structure of the users table if it exists
    const [userTableExists] = await connection.execute(
      "SELECT COUNT(*) as count FROM information_schema.tables WHERE table_schema = ? AND table_name = 'users'",
      [MYSQL_DATABASE]
    );
    
    if (Array.isArray(userTableExists) && userTableExists.length > 0 && userTableExists[0].count > 0) {
      console.log('\nUsers table exists, checking columns:');
      const [userColumns] = await connection.execute('DESCRIBE users');
      console.log(userColumns);
    } else {
      console.log('\nUsers table does not exist.');
    }
    
    // Close the connection
    await connection.end();
    console.log('\nInspection completed.');
    
  } catch (error) {
    console.error('Error inspecting MySQL database:', error);
  }
}

// Run the inspection
inspectMySQLDatabase().catch(console.error);