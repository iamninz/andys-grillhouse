import mysql from 'mysql2/promise';
import * as readline from 'readline';
import * as fs from 'fs';

// Create interface for user input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Function to prompt for database credentials
async function promptForCredentials(): Promise<{
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
}> {
  return new Promise((resolve) => {
    rl.question('Enter MySQL Host (default: localhost): ', (host) => {
      rl.question('Enter MySQL Port (default: 3306): ', (portStr) => {
        rl.question('Enter MySQL Username: ', (user) => {
          rl.question('Enter MySQL Password: ', (password) => {
            rl.question('Enter MySQL Database Name: ', (database) => {
              resolve({
                host: host || 'localhost',
                port: parseInt(portStr || '3306'),
                user,
                password,
                database
              });
              
              rl.close();
            });
          });
        });
      });
    });
  });
}

// SQL for creating tables
const createUserTable = `
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  is_admin BOOLEAN NOT NULL DEFAULT FALSE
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
VALUES ('admin', ?, TRUE)
ON DUPLICATE KEY UPDATE username='admin', is_admin=TRUE;
`;

// Function to hash password
async function hashPassword(password: string): Promise<string> {
  const { scrypt, randomBytes } = await import('crypto');
  const { promisify } = await import('util');
  
  const scryptAsync = promisify(scrypt);
  const salt = randomBytes(16).toString('hex');
  const buf = await scryptAsync(password, salt, 64) as Buffer;
  return `${buf.toString('hex')}.${salt}`;
}

// Function to create .env file with MySQL credentials
function createEnvFile(credentials: {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
}) {
  const envContent = `
# MySQL Database Configuration
MYSQL_HOST=${credentials.host}
MYSQL_PORT=${credentials.port}
MYSQL_USER=${credentials.user}
MYSQL_PASSWORD=${credentials.password}
MYSQL_DATABASE=${credentials.database}

# Set this to 'mysql' to use MySQL, 'postgres' to use PostgreSQL
DATABASE_TYPE=mysql
`;

  fs.writeFileSync('.env.mysql', envContent);
  console.log('\n.env.mysql file created. To use MySQL, rename this file to .env or copy its contents to your existing .env file.');
}

// Main function to set up MySQL
async function setupMySQL() {
  console.log('===== cPanel MySQL Setup for Andy\'s Grillhouse =====');
  console.log('This script will set up the necessary database tables for your cPanel MySQL database.');
  console.log('Please enter your cPanel MySQL credentials below:');
  
  const credentials = await promptForCredentials();
  
  try {
    console.log('\nConnecting to MySQL database...');
    const connection = await mysql.createConnection({
      host: credentials.host,
      port: credentials.port,
      user: credentials.user,
      password: credentials.password,
      database: credentials.database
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
    
    // Create environment file with MySQL credentials
    createEnvFile(credentials);
    
    await connection.end();
    console.log('\nMySQL setup completed successfully!');
    
  } catch (error) {
    console.error('Error setting up MySQL:', error);
  }
}

// Run the setup
setupMySQL().catch(console.error);