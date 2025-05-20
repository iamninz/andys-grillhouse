import { mysqlTable, text, int, boolean, timestamp, primaryKey } from "drizzle-orm/mysql-core";
import { createInsertSchema } from "drizzle-zod";
import { relations } from "drizzle-orm";
import { z } from "zod";

// User schema
export const users = mysqlTable("users", {
  id: int("id").primaryKey().autoincrement(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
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
  name: text("name").notNull(),
  capacity: int("capacity").notNull(),
  x: int("x").notNull(),
  y: int("y").notNull(),
  width: int("width").notNull(),
  height: int("height").notNull(),
  shape: text("shape").default("circle").notNull(), // circle, rectangle
  zone: text("zone").default("Main").notNull(), // Bar, Front Dining Area, Outside, etc.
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
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  date: text("date").notNull(), // YYYY-MM-DD format
  time: text("time").notNull(), // HH:MM format
  guests: int("guests").notNull(),
  specialRequests: text("special_requests"),
  status: text("status").notNull().default("pending"), // pending, confirmed, seated, completed, cancelled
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
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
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
  name: text("name").notNull(),
  description: text("description").notNull(),
  price: int("price").notNull(), // cents
  categoryId: int("category_id").notNull(),
  image: text("image"),
  // MySQL doesn't directly support array types, so we'll use a comma-separated string
  tags: text("tags"),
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