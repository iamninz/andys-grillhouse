import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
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

// SQL for creating tables
const createUserTable = `
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  is_admin TINYINT(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB;
`;

const createTablesTable = `
CREATE TABLE IF NOT EXISTS tables (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  capacity INT NOT NULL,
  x INT NOT NULL,
  y INT NOT NULL,
  width INT NOT NULL,
  height INT NOT NULL,
  shape VARCHAR(255) DEFAULT 'circle' NOT NULL,
  zone VARCHAR(255) DEFAULT 'Main' NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB;
`;

const createReservationsTable = `
CREATE TABLE IF NOT EXISTS reservations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  table_id INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(255) NOT NULL,
  date VARCHAR(255) NOT NULL,
  time VARCHAR(255) NOT NULL,
  guests INT NOT NULL,
  special_requests TEXT,
  status VARCHAR(255) NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (table_id) REFERENCES tables(id) ON DELETE CASCADE
) ENGINE=InnoDB;
`;

const createMenuCategoriesTable = `
CREATE TABLE IF NOT EXISTS menu_categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  \`order\` INT NOT NULL DEFAULT 0
) ENGINE=InnoDB;
`;

const createMenuItemsTable = `
CREATE TABLE IF NOT EXISTS menu_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  price INT NOT NULL,
  category_id INT NOT NULL,
  image VARCHAR(255),
  tags TEXT,
  is_special BOOLEAN NOT NULL DEFAULT FALSE,
  FOREIGN KEY (category_id) REFERENCES menu_categories(id) ON DELETE CASCADE
) ENGINE=InnoDB;
`;

const createSessionsTable = `
CREATE TABLE IF NOT EXISTS sessions (
  session_id VARCHAR(128) NOT NULL,
  expires INT UNSIGNED NOT NULL,
  data TEXT,
  PRIMARY KEY (session_id)
) ENGINE=InnoDB;
`;

// Create admin user query
const createAdminUser = `
INSERT INTO users (username, password, is_admin) 
VALUES ('admin', ?, 1)
ON DUPLICATE KEY UPDATE username='admin', is_admin=1;
`;

// Main function to set up MySQL tables
async function setupMySQLTables() {
  console.log('===== Setting up MySQL tables for Andy\'s Grillhouse =====');
  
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
    
    console.log('Connection successful. Creating tables...');
    
    // Create tables
    await connection.execute(createUserTable);
    await connection.execute(createTablesTable);
    await connection.execute(createReservationsTable);
    await connection.execute(createMenuCategoriesTable);
    await connection.execute(createMenuItemsTable);
    await connection.execute(createSessionsTable);
    
    // Create admin user with password 'admin123'
    const hashedPassword = await hashPassword('admin123');
    await connection.execute(createAdminUser, [hashedPassword]);
    
    console.log('Tables created successfully.');
    console.log('Admin user created:');
    console.log('  Username: admin');
    console.log('  Password: admin123');
    console.log('  (Please change this password after first login)');
    
    await connection.end();
    console.log('\nMySQL tables setup completed successfully!');
    
  } catch (error) {
    console.error('Error setting up MySQL tables:', error);
  }
}

// Run the setup
setupMySQLTables().catch(console.error);