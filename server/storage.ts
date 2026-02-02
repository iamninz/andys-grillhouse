import { db, sessionStore } from "./unified-db";
import { users, tables, reservations, menuCategories, menuItems, blockedDates, instagramPosts } from "@shared/schema";
import { eq, and, desc, asc } from "drizzle-orm";
import {
  type User, type InsertUser,
  type Table, type InsertTable,
  type Reservation, type InsertReservation,
  type MenuCategory, type InsertMenuCategory,
  type MenuItem, type InsertMenuItem,
  type BlockedDate, type InsertBlockedDate,
  type InstagramPost, type InsertInstagramPost
} from "@shared/schema";
import session from "express-session";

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

  // Blocked dates operations
  getBlockedDates(): Promise<BlockedDate[]>;
  isDateBlocked(date: string): Promise<boolean>;
  blockDate(blockedDate: InsertBlockedDate): Promise<BlockedDate>;
  unblockDate(date: string): Promise<boolean>;

  // Instagram posts operations
  getInstagramPosts(): Promise<InstagramPost[]>;
  getAllInstagramPosts(): Promise<InstagramPost[]>;
  getInstagramPost(id: number): Promise<InstagramPost | undefined>;
  createInstagramPost(post: InsertInstagramPost): Promise<InstagramPost>;
  updateInstagramPost(id: number, post: Partial<InsertInstagramPost>): Promise<InstagramPost | undefined>;
  deleteInstagramPost(id: number): Promise<boolean>;
}

// Database storage implementation
export class DatabaseStorage implements IStorage {
  // Session store for authentication
  sessionStore: session.Store;

  constructor() {
    // Use the session store from unified-db that works with both PostgreSQL and MySQL
    this.sessionStore = sessionStore;
  }

  // User operations
  async getUser(id: number): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username));
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    if (process.env.DATABASE_TYPE?.toLowerCase() === 'mysql') {
      const result = await db.insert(users).values(insertUser);
      const insertId = (result as any)[0].insertId;
      const user = await this.getUser(insertId);
      if (!user) throw new Error('Failed to create user');
      return user;
    } else {
      const result = await db.insert(users).values(insertUser).returning();
      return result[0];
    }
  }

  // Table operations
  async getTables(): Promise<Table[]> {
    return db.select().from(tables);
  }

  async getTable(id: number): Promise<Table | undefined> {
    const result = await db.select().from(tables).where(eq(tables.id, id));
    return result[0];
  }

  async createTable(insertTable: InsertTable): Promise<Table> {
    if (process.env.DATABASE_TYPE?.toLowerCase() === 'mysql') {
      const result = await db.insert(tables).values(insertTable);
      const insertId = (result as any)[0].insertId;
      const table = await this.getTable(insertId);
      if (!table) throw new Error('Failed to create table');
      return table;
    } else {
      const result = await db.insert(tables).values(insertTable).returning();
      return result[0];
    }
  }

  async updateTable(id: number, tableUpdate: Partial<InsertTable>): Promise<Table | undefined> {
    try {
      // MySQL and PostgreSQL handle this differently
      if (process.env.DATABASE_TYPE?.toLowerCase() === 'mysql') {
        // For MySQL, we update then fetch separately
        await db.update(tables).set(tableUpdate).where(eq(tables.id, id));
        // Then get the updated table
        return this.getTable(id);
      } else {
        // PostgreSQL can use returning()
        const result = await db
          .update(tables)
          .set(tableUpdate)
          .where(eq(tables.id, id))
          .returning();
        return result[0];
      }
    } catch (error) {
      console.error('Error updating table:', error);
      return undefined;
    }
  }

  async deleteTable(id: number): Promise<boolean> {
    try {
      // First check if table exists
      const table = await this.getTable(id);
      if (!table) {
        return false;
      }

      // MySQL and PostgreSQL handle this differently
      if (process.env.DATABASE_TYPE?.toLowerCase() === 'mysql') {
        const result = await db.delete(tables).where(eq(tables.id, id));
        // MySQL returns affectedRows property
        return result[0] && result[0].affectedRows > 0;
      } else {
        // PostgreSQL can use returning()
        const result = await db.delete(tables).where(eq(tables.id, id)).returning();
        return result.length > 0;
      }
    } catch (error) {
      console.error('Error deleting table:', error);
      return false;
    }
  }

  // Reservation operations
  async getReservations(): Promise<Reservation[]> {
    return db.select().from(reservations);
  }

  async getReservationsByDate(date: string): Promise<Reservation[]> {
    return db
      .select()
      .from(reservations)
      .where(eq(reservations.date, date))
      .orderBy(reservations.time);
  }

  async getReservation(id: number): Promise<Reservation | undefined> {
    const result = await db.select().from(reservations).where(eq(reservations.id, id));
    return result[0];
  }

  async createReservation(insertReservation: InsertReservation): Promise<Reservation> {
    if (process.env.DATABASE_TYPE?.toLowerCase() === 'mysql') {
      const result = await db.insert(reservations).values(insertReservation);
      const insertId = (result as any)[0].insertId;
      const reservation = await this.getReservation(insertId);
      if (!reservation) throw new Error('Failed to create reservation');
      return reservation;
    } else {
      const result = await db.insert(reservations).values(insertReservation).returning();
      return result[0];
    }
  }

  async updateReservation(id: number, reservationUpdate: Partial<InsertReservation>): Promise<Reservation | undefined> {
    if (process.env.DATABASE_TYPE?.toLowerCase() === 'mysql') {
      await db.update(reservations).set(reservationUpdate).where(eq(reservations.id, id));
      return this.getReservation(id);
    } else {
      const result = await db
        .update(reservations)
        .set(reservationUpdate)
        .where(eq(reservations.id, id))
        .returning();
      return result[0];
    }
  }

  async deleteReservation(id: number): Promise<boolean> {
    try {
      // First check if reservation exists
      const reservation = await this.getReservation(id);
      if (!reservation) {
        return false;
      }

      // MySQL and PostgreSQL handle this differently
      if (process.env.DATABASE_TYPE?.toLowerCase() === 'mysql') {
        const result = await db.delete(reservations).where(eq(reservations.id, id));
        // MySQL returns affectedRows property
        return result[0] && result[0].affectedRows > 0;
      } else {
        // PostgreSQL can use returning()
        const result = await db.delete(reservations).where(eq(reservations.id, id)).returning();
        return result.length > 0;
      }
    } catch (error) {
      console.error('Error deleting reservation:', error);
      return false;
    }
  }

  // Menu category operations
  async getMenuCategories(): Promise<MenuCategory[]> {
    return db.select().from(menuCategories).orderBy(menuCategories.order);
  }

  async getMenuCategory(id: number): Promise<MenuCategory | undefined> {
    const result = await db.select().from(menuCategories).where(eq(menuCategories.id, id));
    return result[0];
  }

  async createMenuCategory(insertCategory: InsertMenuCategory): Promise<MenuCategory> {
    if (process.env.DATABASE_TYPE?.toLowerCase() === 'mysql') {
      const result = await db.insert(menuCategories).values(insertCategory);
      const insertId = (result as any)[0].insertId;
      const category = await this.getMenuCategory(insertId);
      if (!category) throw new Error('Failed to create menu category');
      return category;
    } else {
      const result = await db.insert(menuCategories).values(insertCategory).returning();
      return result[0];
    }
  }

  // Menu item operations
  async getMenuItems(): Promise<MenuItem[]> {
    return db.select().from(menuItems);
  }

  async getMenuItemsByCategory(categoryId: number): Promise<MenuItem[]> {
    return db.select().from(menuItems).where(eq(menuItems.categoryId, categoryId));
  }

  async getMenuItem(id: number): Promise<MenuItem | undefined> {
    const result = await db.select().from(menuItems).where(eq(menuItems.id, id));
    return result[0];
  }

  async createMenuItem(insertItem: InsertMenuItem): Promise<MenuItem> {
    if (process.env.DATABASE_TYPE?.toLowerCase() === 'mysql') {
      const result = await db.insert(menuItems).values(insertItem);
      const insertId = (result as any)[0].insertId;
      const item = await this.getMenuItem(insertId);
      if (!item) throw new Error('Failed to create menu item');
      return item;
    } else {
      const result = await db.insert(menuItems).values(insertItem).returning();
      return result[0];
    }
  }

  // Blocked dates operations
  async getBlockedDates(): Promise<BlockedDate[]> {
    return db.select().from(blockedDates).orderBy(desc(blockedDates.date));
  }

  async isDateBlocked(date: string): Promise<boolean> {
    const result = await db.select().from(blockedDates).where(eq(blockedDates.date, date));
    return result.length > 0;
  }

  async blockDate(insertBlockedDate: InsertBlockedDate): Promise<BlockedDate> {
    if (process.env.DATABASE_TYPE?.toLowerCase() === 'mysql') {
      const result = await db.insert(blockedDates).values(insertBlockedDate);
      const insertId = (result as any)[0].insertId;
      const blockedDate = await db.select().from(blockedDates).where(eq(blockedDates.id, insertId));
      if (!blockedDate[0]) throw new Error('Failed to block date');
      return blockedDate[0];
    } else {
      const result = await db.insert(blockedDates).values(insertBlockedDate).returning();
      return result[0];
    }
  }

  async unblockDate(date: string): Promise<boolean> {
    try {
      if (process.env.DATABASE_TYPE?.toLowerCase() === 'mysql') {
        const result = await db.delete(blockedDates).where(eq(blockedDates.date, date));
        return (result as any).affectedRows > 0;
      } else {
        const result = await db.delete(blockedDates).where(eq(blockedDates.date, date)).returning();
        return result.length > 0;
      }
    } catch (error) {
      console.error('Error unblocking date:', error);
      return false;
    }
  }

  // Instagram posts operations
  async getInstagramPosts(): Promise<InstagramPost[]> {
    return db.select().from(instagramPosts)
      .where(eq(instagramPosts.isActive, true))
      .orderBy(desc(instagramPosts.createdAt));
  }

  async getAllInstagramPosts(): Promise<InstagramPost[]> {
    return db.select().from(instagramPosts)
      .orderBy(desc(instagramPosts.createdAt));
  }

  async getInstagramPost(id: number): Promise<InstagramPost | undefined> {
    const result = await db.select().from(instagramPosts).where(eq(instagramPosts.id, id));
    return result[0];
  }

  async createInstagramPost(insertPost: InsertInstagramPost): Promise<InstagramPost> {
    if (process.env.DATABASE_TYPE?.toLowerCase() === 'mysql') {
      const result = await db.insert(instagramPosts).values(insertPost);
      const insertId = (result as any)[0].insertId;
      const post = await this.getInstagramPost(insertId);
      if (!post) throw new Error('Failed to create Instagram post');
      return post;
    } else {
      const result = await db.insert(instagramPosts).values(insertPost).returning();
      return result[0];
    }
  }

  async updateInstagramPost(id: number, postUpdate: Partial<InsertInstagramPost>): Promise<InstagramPost | undefined> {
    try {
      if (process.env.DATABASE_TYPE?.toLowerCase() === 'mysql') {
        await db.update(instagramPosts).set(postUpdate).where(eq(instagramPosts.id, id));
        return this.getInstagramPost(id);
      } else {
        const result = await db
          .update(instagramPosts)
          .set(postUpdate)
          .where(eq(instagramPosts.id, id))
          .returning();
        return result[0];
      }
    } catch (error) {
      console.error('Error updating Instagram post:', error);
      return undefined;
    }
  }

  async deleteInstagramPost(id: number): Promise<boolean> {
    try {
      const post = await this.getInstagramPost(id);
      if (!post) {
        return false;
      }

      if (process.env.DATABASE_TYPE?.toLowerCase() === 'mysql') {
        const result = await db.delete(instagramPosts).where(eq(instagramPosts.id, id));
        return result[0] && result[0].affectedRows > 0;
      } else {
        const result = await db.delete(instagramPosts).where(eq(instagramPosts.id, id)).returning();
        return result.length > 0;
      }
    } catch (error) {
      console.error('Error deleting Instagram post:', error);
      return false;
    }
  }
}

export const storage = new DatabaseStorage();