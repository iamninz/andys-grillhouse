import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

/**
 * This script creates .env file for switching to MySQL database
 */
function createMySQLEnvironment() {
  console.log('Creating MySQL environment configuration...');
  
  // Check if we have the MySQL credentials
  if (!process.env.MYSQL_HOST || !process.env.MYSQL_USER || 
      !process.env.MYSQL_PASSWORD || !process.env.MYSQL_DATABASE) {
    console.error('Missing MySQL credentials. Make sure MYSQL_HOST, MYSQL_USER, MYSQL_PASSWORD, and MYSQL_DATABASE are set.');
    process.exit(1);
  }
  
  // Create a .env file for MySQL
  const envContent = `# MySQL Database Configuration
MYSQL_HOST=${process.env.MYSQL_HOST}
MYSQL_PORT=3306
MYSQL_USER=${process.env.MYSQL_USER}
MYSQL_PASSWORD=${process.env.MYSQL_PASSWORD}
MYSQL_DATABASE=${process.env.MYSQL_DATABASE}

# Use MySQL as the database
DATABASE_TYPE=mysql

# Session secret for auth
SESSION_SECRET=andy-grillhouse-session-secret

# Email configuration
GMAIL_EMAIL=${process.env.GMAIL_EMAIL || ''}
GMAIL_APP_PASSWORD=${process.env.GMAIL_APP_PASSWORD || ''}
`;

  // Write the .env file
  fs.writeFileSync('.env', envContent);
  console.log('Created .env file with MySQL configuration');
  console.log('The application will now use your cPanel MySQL database');
}

// Run the script
createMySQLEnvironment();