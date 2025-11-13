import { db } from "./db";
import { users } from "@shared/schema";
import { eq } from "drizzle-orm";
import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

export async function seedAdminUser() {
  try {
    // Check if admin user already exists
    const adminUser = await db.select().from(users).where(eq(users.username, "admin")).execute();
    
    if (adminUser.length === 0) {
      console.log("Creating admin user...");
      // Create admin user
      const hashedPassword = await hashPassword("AGH2025@@");
      
      await db.insert(users).values({
        username: "admin",
        password: hashedPassword,
        isAdmin: true
      }).execute();
      
      console.log("Admin user created successfully");
    } else {
      console.log("Admin user already exists");
    }
  } catch (error) {
    console.error("Error seeding admin user:", error);
  }
}