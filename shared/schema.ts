import { mysqlTable, varchar, int, boolean, timestamp, json } from "drizzle-orm/mysql-core";
import { createInsertSchema } from "drizzle-zod";
import { relations } from "drizzle-orm";
import { z } from "zod";

// User schema
export const users = mysqlTable("users", {
  id: int("id").primaryKey().autoincrement(),
  username: varchar("username", { length: 255 }).notNull().unique(),
  password: varchar("password", { length: 255 }).notNull(),
  isAdmin: boolean("is_admin").notNull().default(false),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  isAdmin: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Table schema (restaurant tables)
export const tables = mysqlTable("tables", {
  id: int("id").primaryKey().autoincrement(),
  name: varchar("name", { length: 255 }).notNull(),
  capacity: int("capacity").notNull(),
  x: int("x").notNull(),
  y: int("y").notNull(),
  width: int("width").notNull(),
  height: int("height").notNull(),
  shape: varchar("shape", { length: 50 }).default("circle").notNull(), // circle, rectangle
  zone: varchar("zone", { length: 100 }).default("Main").notNull(), // Bar, Front Dining Area, Outside, etc.
  isActive: boolean("is_active").notNull().default(true),
});

export const insertTableSchema = createInsertSchema(tables).omit({
  id: true
});

export type InsertTable = z.infer<typeof insertTableSchema>;
export type Table = typeof tables.$inferSelect;

// Reservation schema
export const reservations = mysqlTable("reservations", {
  id: int("id").primaryKey().autoincrement(),
  tableId: int("table_id").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 50 }).notNull(),
  date: varchar("date", { length: 10 }).notNull(), // YYYY-MM-DD format
  time: varchar("time", { length: 5 }).notNull(), // HH:MM format
  guests: int("guests").notNull(),
  specialRequests: varchar("special_requests", { length: 1000 }),
  status: varchar("status", { length: 50 }).notNull().default("pending"), // pending, confirmed, seated, completed, cancelled
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertReservationSchema = createInsertSchema(reservations).omit({
  id: true,
  createdAt: true,
  status: true,
});

export type InsertReservation = z.infer<typeof insertReservationSchema>;
export type Reservation = typeof reservations.$inferSelect;

// Menu categories
export const menuCategories = mysqlTable("menu_categories", {
  id: int("id").primaryKey().autoincrement(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  order: int("order").notNull().default(0),
});

export const insertMenuCategorySchema = createInsertSchema(menuCategories).omit({
  id: true,
});

export type InsertMenuCategory = z.infer<typeof insertMenuCategorySchema>;
export type MenuCategory = typeof menuCategories.$inferSelect;

// Menu items
export const menuItems = mysqlTable("menu_items", {
  id: int("id").primaryKey().autoincrement(),
  name: varchar("name", { length: 255 }).notNull(),
  description: varchar("description", { length: 1000 }).notNull(),
  price: int("price").notNull(), // cents
  categoryId: int("category_id").notNull(),
  image: varchar("image", { length: 500 }),
  tags: json("tags").$type<string[]>(),
  isSpecial: boolean("is_special").notNull().default(false),
});

export const insertMenuItemSchema = createInsertSchema(menuItems).omit({
  id: true,
});

export type InsertMenuItem = z.infer<typeof insertMenuItemSchema>;
export type MenuItem = typeof menuItems.$inferSelect;

// Define relations
export const tablesRelations = relations(tables, ({ many }) => ({
  reservations: many(reservations),
}));

export const reservationsRelations = relations(reservations, ({ one }) => ({
  table: one(tables, {
    fields: [reservations.tableId],
    references: [tables.id],
  }),
}));

export const menuCategoriesRelations = relations(menuCategories, ({ many }) => ({
  items: many(menuItems),
}));

export const menuItemsRelations = relations(menuItems, ({ one }) => ({
  category: one(menuCategories, {
    fields: [menuItems.categoryId],
    references: [menuCategories.id],
  }),
}));

// Blocked dates schema - for admin to disable bookings on specific days
export const blockedDates = mysqlTable("blocked_dates", {
  id: int("id").primaryKey().autoincrement(),
  date: varchar("date", { length: 10 }).notNull().unique(), // YYYY-MM-DD format
  reason: varchar("reason", { length: 500 }), // Optional reason for blocking (holiday, maintenance, etc.)
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertBlockedDateSchema = createInsertSchema(blockedDates).omit({
  id: true,
  createdAt: true,
});

export type InsertBlockedDate = z.infer<typeof insertBlockedDateSchema>;
export type BlockedDate = typeof blockedDates.$inferSelect;

// Instagram posts schema - for managing Instagram feed display
export const instagramPosts = mysqlTable("instagram_posts", {
  id: int("id").primaryKey().autoincrement(),
  imageUrl: varchar("image_url", { length: 1000 }).notNull(), // Can be image or video URL
  permalink: varchar("permalink", { length: 1000 }).notNull(),
  caption: varchar("caption", { length: 2000 }).notNull(),
  mediaType: varchar("media_type", { length: 20 }).notNull().default("image"), // "image" or "video"
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertInstagramPostSchema = createInsertSchema(instagramPosts).omit({
  id: true,
  createdAt: true,
});

export type InsertInstagramPost = z.infer<typeof insertInstagramPostSchema>;
export type InstagramPost = typeof instagramPosts.$inferSelect;
