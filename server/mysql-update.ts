import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";

// Load environment variables
dotenv.config({ path: '.env.mysql' });

// MySQL connection credentials from environment variables
const MYSQL_HOST = process.env.MYSQL_HOST;
const MYSQL_PORT = parseInt(process.env.MYSQL_PORT || '3306');
const MYSQL_USER = process.env.MYSQL_USER;
const MYSQL_PASSWORD = process.env.MYSQL_PASSWORD;
const MYSQL_DATABASE = process.env.MYSQL_DATABASE;

// Password hashing utilities
const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

// SQL for updating tables
const addIsAdminColumn = `
ALTER TABLE users 
ADD COLUMN is_admin TINYINT(1) NOT NULL DEFAULT 0
`;

// Create admin user with hashed password
const updateAdminPassword = `
UPDATE users 
SET password = ?, is_admin = 1
WHERE username = 'admin'
`;

const insertAdminUser = `
INSERT INTO users (username, password, is_admin)
VALUES ('admin', ?, 1)
`;

async function updateMySQLSchema() {
  console.log('===== Updating MySQL Schema for Andy\'s Grillhouse =====');
  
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
    
    console.log('Connection successful. Updating database schema...');
    
    // Check if is_admin column exists
    const [userColumns] = await connection.execute('DESCRIBE users');
    const hasIsAdmin = userColumns.some((col: any) => col.Field === 'is_admin');
    
    if (!hasIsAdmin) {
      console.log('Adding is_admin column to users table...');
      await connection.execute(addIsAdminColumn);
      console.log('is_admin column added successfully.');
    } else {
      console.log('is_admin column already exists in users table.');
    }
    
    // Check if admin user exists
    const [adminUsers] = await connection.execute('SELECT * FROM users WHERE username = ?', ['admin']);
    const hashedPassword = await hashPassword('admin123');
    
    if (Array.isArray(adminUsers) && adminUsers.length > 0) {
      console.log('Updating admin user password...');
      await connection.execute(updateAdminPassword, [hashedPassword]);
      console.log('Admin user updated successfully.');
    } else {
      console.log('Creating admin user...');
      await connection.execute(insertAdminUser, [hashedPassword]);
      console.log('Admin user created successfully.');
    }
    
    // Create database configuration file
    console.log('\nCreating database configuration file...');
    
    await connection.end();
    console.log('\nMySQL schema update completed successfully!');
    console.log('\nAdmin user credentials:');
    console.log('  Username: admin');
    console.log('  Password: admin123');
    console.log('  (Please change this password after first login)');
    
  } catch (error) {
    console.error('Error updating MySQL schema:', error);
  }
}

// Run the update
updateMySQLSchema().catch(console.error);