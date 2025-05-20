// Database connector factory that supports both PostgreSQL and MySQL
import fs from 'fs';
import dotenv from 'dotenv';
import * as schema from '@shared/schema';
import * as mysqlSchema from '../shared/mysql-schema';
import { drizzle as drizzlePg } from 'drizzle-orm/neon-serverless';
import { drizzle as drizzleMysql } from 'drizzle-orm/mysql2';
import { Pool, neonConfig } from '@neondatabase/serverless';
import mysql from 'mysql2/promise';
import ws from 'ws';

// Load environment variables
dotenv.config();

// Determine which database to use from environment
const DATABASE_TYPE = process.env.DATABASE_TYPE?.toLowerCase() || 'postgres';

// Database configuration
export interface DBConfig {
  type: 'postgres' | 'mysql';
  db: any; // The Drizzle ORM instance
  pool: any; // The connection pool
  schema: any; // The schema definition
}

// Configure Postgres
function setupPostgres(): DBConfig {
  neonConfig.webSocketConstructor = ws;

  if (!process.env.DATABASE_URL) {
    throw new Error(
      "DATABASE_URL must be set for PostgreSQL. Did you forget to provision a database?",
    );
  }

  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const db = drizzlePg(pool, { schema });

  return {
    type: 'postgres',
    db,
    pool,
    schema
  };
}

// Configure MySQL
function setupMySQL(): DBConfig {
  const MYSQL_HOST = process.env.MYSQL_HOST || 'localhost';
  const MYSQL_PORT = parseInt(process.env.MYSQL_PORT || '3306');
  const MYSQL_USER = process.env.MYSQL_USER || 'root';
  const MYSQL_PASSWORD = process.env.MYSQL_PASSWORD || '';
  const MYSQL_DATABASE = process.env.MYSQL_DATABASE || 'andys_grillhouse';

  const pool = mysql.createPool({
    host: MYSQL_HOST,
    port: MYSQL_PORT,
    user: MYSQL_USER,
    password: MYSQL_PASSWORD,
    database: MYSQL_DATABASE,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });

  const db = drizzleMysql(pool, { schema: mysqlSchema, mode: 'default' });

  return {
    type: 'mysql',
    db,
    pool,
    schema: mysqlSchema
  };
}

// Export appropriate database configuration based on environment variable
let dbConfig: DBConfig;

try {
  if (DATABASE_TYPE === 'mysql') {
    console.log('Using MySQL database');
    dbConfig = setupMySQL();
  } else {
    console.log('Using PostgreSQL database');
    dbConfig = setupPostgres();
  }
} catch (error) {
  console.error(`Error setting up ${DATABASE_TYPE} database:`, error);
  // Default to PostgreSQL if there's an error
  console.log('Falling back to PostgreSQL database');
  dbConfig = setupPostgres();
}

export default dbConfig;