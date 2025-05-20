import { db } from "./mysql-db";
import { pool } from "./mysql-db";
import { users, tables, reservations, menuCategories, menuItems } from "../shared/mysql-schema";
import { eq, and, desc } from "drizzle-orm";
import { 
  type User, type InsertUser,
  type Table, type InsertTable,
  type Reservation, type InsertReservation,
  type MenuCategory, type InsertMenuCategory,
  type MenuItem, type InsertMenuItem 
} from "../shared/mysql-schema";
import session from "express-session";
import MySQLStore from "express-mysql-session";

const SessionStore = MySQLStore(session);

export interface IStorage {
  // Session store for authentication
  sessionStore: session.Store;

  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Table operations
  getTables(): Promise<Table[]>;
  getTable(id: number): Promise<Table | undefined>;
  createTable(table: InsertTable): Promise<Table>;
  updateTable(id: number, table: Partial<InsertTable>): Promise<Table | undefined>;
  deleteTable(id: number): Promise<boolean>;
  
  // Reservation operations
  getReservations(): Promise<Reservation[]>;
  getReservationsByDate(date: string): Promise<Reservation[]>;
  getReservation(id: number): Promise<Reservation | undefined>;
  createReservation(reservation: InsertReservation): Promise<Reservation>;
  updateReservation(id: number, reservation: Partial<InsertReservation>): Promise<Reservation | undefined>;
  deleteReservation(id: number): Promise<boolean>;
  
  // Menu category operations
  getMenuCategories(): Promise<MenuCategory[]>;
  getMenuCategory(id: number): Promise<MenuCategory | undefined>;
  createMenuCategory(category: InsertMenuCategory): Promise<MenuCategory>;
  
  // Menu item operations
  getMenuItems(): Promise<MenuItem[]>;
  getMenuItemsByCategory(categoryId: number): Promise<MenuItem[]>;
  getMenuItem(id: number): Promise<MenuItem | undefined>;
  createMenuItem(item: InsertMenuItem): Promise<MenuItem>;
}

// MySQL implementation
export class MySQLStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    // Create session store using MySQL
    this.sessionStore = new SessionStore({
      // MySQL connection options
      host: process.env.MYSQL_HOST || 'localhost',
      port: parseInt(process.env.MYSQL_PORT || '3306'),
      user: process.env.MYSQL_USER || 'root',
      password: process.env.MYSQL_PASSWORD || '',
      database: process.env.MYSQL_DATABASE || 'andys_grillhouse',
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
  }

  // User operations
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser);
    const insertId = Number(result[0].insertId);
    const [user] = await db.select().from(users).where(eq(users.id, insertId));
    return user;
  }

  // Table operations
  async getTables(): Promise<Table[]> {
    return await db.select().from(tables);
  }

  async getTable(id: number): Promise<Table | undefined> {
    const [table] = await db.select().from(tables).where(eq(tables.id, id));
    return table;
  }

  async createTable(insertTable: InsertTable): Promise<Table> {
    const result = await db.insert(tables).values(insertTable);
    const insertId = Number(result[0].insertId);
    const [table] = await db.select().from(tables).where(eq(tables.id, insertId));
    return table;
  }

  async updateTable(id: number, tableUpdate: Partial<InsertTable>): Promise<Table | undefined> {
    await db.update(tables).set(tableUpdate).where(eq(tables.id, id));
    return this.getTable(id);
  }

  async deleteTable(id: number): Promise<boolean> {
    const result = await db.delete(tables).where(eq(tables.id, id));
    return result[0].affectedRows > 0;
  }

  // Reservation operations
  async getReservations(): Promise<Reservation[]> {
    return await db.select().from(reservations).orderBy(desc(reservations.createdAt));
  }

  async getReservationsByDate(date: string): Promise<Reservation[]> {
    return await db.select().from(reservations).where(eq(reservations.date, date));
  }

  async getReservation(id: number): Promise<Reservation | undefined> {
    const [reservation] = await db.select().from(reservations).where(eq(reservations.id, id));
    return reservation;
  }

  async createReservation(insertReservation: InsertReservation): Promise<Reservation> {
    const result = await db.insert(reservations).values(insertReservation);
    const insertId = Number(result[0].insertId);
    const [reservation] = await db.select().from(reservations).where(eq(reservations.id, insertId));
    return reservation;
  }

  async updateReservation(id: number, reservationUpdate: Partial<InsertReservation>): Promise<Reservation | undefined> {
    await db.update(reservations).set(reservationUpdate).where(eq(reservations.id, id));
    return this.getReservation(id);
  }

  async deleteReservation(id: number): Promise<boolean> {
    try {
      // First check if the reservation exists
      const reservation = await this.getReservation(id);
      if (!reservation) {
        return false;
      }
      
      // Then delete it
      const result = await db.delete(reservations).where(eq(reservations.id, id));
      return result[0].affectedRows > 0;
    } catch (error) {
      console.error('Error deleting reservation:', error);
      return false;
    }
  }

  // Menu category operations
  async getMenuCategories(): Promise<MenuCategory[]> {
    return await db.select().from(menuCategories).orderBy(menuCategories.order);
  }

  async getMenuCategory(id: number): Promise<MenuCategory | undefined> {
    const [category] = await db.select().from(menuCategories).where(eq(menuCategories.id, id));
    return category;
  }

  async createMenuCategory(insertCategory: InsertMenuCategory): Promise<MenuCategory> {
    const result = await db.insert(menuCategories).values(insertCategory);
    const insertId = Number(result[0].insertId);
    const [category] = await db.select().from(menuCategories).where(eq(menuCategories.id, insertId));
    return category;
  }

  // Menu item operations
  async getMenuItems(): Promise<MenuItem[]> {
    return await db.select().from(menuItems);
  }

  async getMenuItemsByCategory(categoryId: number): Promise<MenuItem[]> {
    return await db.select().from(menuItems).where(eq(menuItems.categoryId, categoryId));
  }

  async getMenuItem(id: number): Promise<MenuItem | undefined> {
    const [item] = await db.select().from(menuItems).where(eq(menuItems.id, id));
    return item;
  }

  async createMenuItem(insertItem: InsertMenuItem): Promise<MenuItem> {
    // Handle array of tags by converting to comma-separated string
    let processedItem = {...insertItem};
    if (Array.isArray(processedItem.tags)) {
      processedItem.tags = processedItem.tags.join(',');
    }
    
    const result = await db.insert(menuItems).values(processedItem);
    const insertId = Number(result[0].insertId);
    const [item] = await db.select().from(menuItems).where(eq(menuItems.id, insertId));
    
    // Convert tags back to array if needed
    if (item.tags) {
      // @ts-ignore - We need to handle the string-to-array conversion
      item.tags = item.tags.split(',');
    }
    
    return item;
  }
}

export const mysqlStorage = new MySQLStorage();