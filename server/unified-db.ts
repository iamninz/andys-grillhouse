import dotenv from 'dotenv';
import { drizzle as drizzlePg } from 'drizzle-orm/neon-serverless';
import { drizzle as drizzleMysql } from 'drizzle-orm/mysql2';
import { Pool, neonConfig } from '@neondatabase/serverless';
import mysql from 'mysql2/promise';
import ws from 'ws';
import * as pgSchema from '@shared/schema';  // PostgreSQL schema
import session from 'express-session';
import connectPg from 'connect-pg-simple';
import MySQLStoreFactory from 'express-mysql-session';

// Load environment variables
dotenv.config();

// Determine which database to use from environment
const DATABASE_TYPE = process.env.DATABASE_TYPE?.toLowerCase() || 'postgres';
console.log(`Using database type: ${DATABASE_TYPE}`);

// Database configuration interfaces
export interface DbInstance {
  db: any;
  pool: any;
  sessionStore: session.Store;
  type: 'postgres' | 'mysql';
}

// Configure PostgreSQL
function setupPostgres(): DbInstance {
  neonConfig.webSocketConstructor = ws;

  if (!process.env.DATABASE_URL) {
    throw new Error(
      "DATABASE_URL must be set for PostgreSQL. Did you forget to provision a database?",
    );
  }

  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const db = drizzlePg(pool, { schema: pgSchema });
  
  // Set up PostgreSQL session store
  const PostgresStore = connectPg(session);
  const sessionStore = new PostgresStore({
    pool,
    createTableIfMissing: true
  });

  return {
    db,
    pool,
    sessionStore,
    type: 'postgres'
  };
}

// Configure MySQL
function setupMySQL(): DbInstance {
  const MYSQL_HOST = process.env.MYSQL_HOST || 'localhost';
  const MYSQL_PORT = parseInt(process.env.MYSQL_PORT || '3306');
  const MYSQL_USER = process.env.MYSQL_USER || 'root';
  const MYSQL_PASSWORD = process.env.MYSQL_PASSWORD || '';
  const MYSQL_DATABASE = process.env.MYSQL_DATABASE || 'andys_grillhouse';

  // Create the connection pool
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

  // Create the Drizzle instance
  const db = drizzleMysql(pool, { 
    schema: pgSchema,  // We'll reuse the same schema, as Drizzle handles the SQL differences
    mode: 'default' 
  });
  
  // Set up MySQL session store
  const MySQLStore = MySQLStoreFactory(session);
  const sessionStore = new MySQLStore({
    host: MYSQL_HOST,
    port: MYSQL_PORT,
    user: MYSQL_USER,
    password: MYSQL_PASSWORD,
    database: MYSQL_DATABASE,
    // Session store options
    createDatabaseTable: true,
    schema: {
      tableName: 'sessions',
      columnNames: {
        session_id: 'session_id',
        expires: 'expires',
        data: 'data'
      }
    }
  });

  return {
    db,
    pool,
    sessionStore,
    type: 'mysql'
  };
}

// Create and export the appropriate database instance
let dbInstance: DbInstance;

try {
  if (DATABASE_TYPE === 'mysql') {
    console.log('Initializing MySQL database connection...');
    dbInstance = setupMySQL();
    console.log('MySQL database connection initialized successfully.');
  } else {
    console.log('Initializing PostgreSQL database connection...');
    dbInstance = setupPostgres();
    console.log('PostgreSQL database connection initialized successfully.');
  }
} catch (error) {
  console.error(`Error setting up ${DATABASE_TYPE} database:`, error);
  console.log('Falling back to PostgreSQL database...');
  dbInstance = setupPostgres();
}

export const { db, pool, sessionStore, type } = dbInstance;

// Log database connection status
console.log(`Database connection established: ${type.toUpperCase()}`);