import express, { type Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { z } from "zod";
import { sendContactFormEmail } from "./email";
import { 
  insertTableSchema, 
  insertReservationSchema,
  insertMenuCategorySchema,
  insertMenuItemSchema 
} from "@shared/schema";

// Middleware to check if user is admin
function isAdmin(req: Request, res: Response, next: NextFunction) {
  if (req.isAuthenticated() && req.user && (req.user.isAdmin === true || req.user.username === 'admin')) {
    return next();
  }
  res.status(403).json({ message: "Access denied. Admin privileges required." });
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Set up authentication
  setupAuth(app);
  
  // API routes
  const apiRouter = express.Router();
  
  // Tables
  apiRouter.get("/tables", async (req: Request, res: Response) => {
    const tables = await storage.getTables();
    res.json(tables);
  });
  
  apiRouter.get("/tables/:id", async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid table ID" });
    }
    
    const table = await storage.getTable(id);
    if (!table) {
      return res.status(404).json({ message: "Table not found" });
    }
    
    res.json(table);
  });
  
  apiRouter.post("/tables", isAdmin, async (req: Request, res: Response) => {
    try {
      const validatedData = insertTableSchema.parse(req.body);
      const newTable = await storage.createTable(validatedData);
      res.status(201).json(newTable);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid table data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create table" });
    }
  });
  
  apiRouter.put("/tables/:id", isAdmin, async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid table ID" });
    }
    
    try {
      // Partial validation - allow subset of fields
      const validatedData = insertTableSchema.partial().parse(req.body);
      const updatedTable = await storage.updateTable(id, validatedData);
      
      if (!updatedTable) {
        return res.status(404).json({ message: "Table not found" });
      }
      
      res.json(updatedTable);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid table data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update table" });
    }
  });
  
  apiRouter.delete("/tables/:id", isAdmin, async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid table ID" });
    }
    
    const deleted = await storage.deleteTable(id);
    if (!deleted) {
      return res.status(404).json({ message: "Table not found" });
    }
    
    res.status(204).end();
  });
  
  // Reservations
  apiRouter.get("/reservations", async (req: Request, res: Response) => {
    const { date } = req.query;
    
    if (date && typeof date === "string") {
      const reservations = await storage.getReservationsByDate(date);
      return res.json(reservations);
    }
    
    const reservations = await storage.getReservations();
    res.json(reservations);
  });
  
  apiRouter.get("/reservations/:id", async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid reservation ID" });
    }
    
    const reservation = await storage.getReservation(id);
    if (!reservation) {
      return res.status(404).json({ message: "Reservation not found" });
    }
    
    res.json(reservation);
  });
  
  apiRouter.post("/reservations", async (req: Request, res: Response) => {
    try {
      // Extract data for additional tables
      const { additionalTableIds, ...requestData } = req.body;
      
      // Validate primary table data
      const validatedData = insertReservationSchema.parse(requestData);
      
      // Check if the date is blocked FIRST
      console.log("Checking if date is blocked:", validatedData.date);
      const dateBlocked = await storage.isDateBlocked(validatedData.date);
      console.log("Date blocked result:", dateBlocked);
      if (dateBlocked) {
        return res.status(400).json({ 
          message: "Reservations are not available on this date. Please select a different date." 
        });
      }
      
      // Auto-assign table based on guest count if no table specified
      let primaryTable;
      if (validatedData.tableId === 0) {
        // Find available tables for the date/time
        const dateReservations = await storage.getReservationsByDate(validatedData.date);
        const allTables = await storage.getTables();
        
        // Filter out reserved tables at this time
        const availableTables = allTables.filter(table => {
          const isReserved = dateReservations.some(reservation => {
            if (reservation.tableId !== table.id) return false;
            if (reservation.time !== validatedData.time) return false;
            
            // Check if reservation is still active
            if (reservation.status === 'completed' || reservation.status === 'cancelled') {
              return false;
            }
            
            if (reservation.status === 'seated') {
              const reservationDateTime = new Date(`${reservation.date}T${reservation.time}`);
              const now = new Date();
              const twoHoursInMs = 2 * 60 * 60 * 1000;
              return (now.getTime() - reservationDateTime.getTime()) < twoHoursInMs;
            }
            
            return reservation.status === 'pending' || reservation.status === 'confirmed';
          });
          
          return !isReserved;
        });
        
        if (availableTables.length === 0) {
          return res.status(400).json({ 
            message: "No tables available for the selected date and time. Please choose a different time slot." 
          });
        }
        
        // Sort available tables by capacity (largest first for better utilization)
        const sortedTables = availableTables.sort((a, b) => b.capacity - a.capacity);
        
        // Try to find a single table that fits the party
        primaryTable = sortedTables.find(table => table.capacity >= validatedData.guests);
        
        // If no single table fits, use the largest available table
        if (!primaryTable) {
          primaryTable = sortedTables[0];
        }
          
        if (!primaryTable) {
          return res.status(400).json({ 
            message: "No suitable table found for your party size. Please try a different time slot." 
          });
        }
          
        validatedData.tableId = primaryTable.id;
      } else {
        // Check if specified table exists
        primaryTable = await storage.getTable(validatedData.tableId);
        if (!primaryTable) {
          return res.status(400).json({ message: "Selected table does not exist" });
        }
      }
      
      // Process additional table IDs if provided
      const additionalTables = [];
      if (additionalTableIds && additionalTableIds.length > 0) {
        // Parse additional table IDs from comma-separated string if needed
        const tableIds = typeof additionalTableIds === 'string' 
          ? additionalTableIds.split(',').map(id => parseInt(id.trim()))
          : Array.isArray(additionalTableIds) 
            ? additionalTableIds.map(id => parseInt(id))
            : [];
        
        // Fetch all additional tables
        for (const tableId of tableIds) {
          if (isNaN(tableId)) continue;
          
          const table = await storage.getTable(tableId);
          if (table) {
            additionalTables.push(table);
          }
        }
      }
      
      // Calculate total capacity across all tables
      const totalTables = [primaryTable, ...additionalTables];
      const totalCapacity = totalTables.reduce((sum, table) => sum + table.capacity, 0);
      
      // Check if combined table capacity is sufficient
      if (validatedData.guests > totalCapacity) {
        return res.status(400).json({ 
          message: `Combined table capacity (${totalCapacity}) is not sufficient for ${validatedData.guests} guests` 
        });
      }
      
      // Check if any selected tables are already reserved at the specified time
      const dateReservations = await storage.getReservationsByDate(validatedData.date);
      
      // Check primary table
      let reservedTableNames: string[] = [];
      
      // Helper function to check if a reservation is still active (within 2-hour seating window)
      const isReservationActive = (reservation: any) => {
        if (reservation.status === 'completed' || reservation.status === 'cancelled') {
          return false;
        }
        
        // If reservation is seated, check if it's been more than 2 hours
        if (reservation.status === 'seated') {
          const reservationDateTime = new Date(`${reservation.date}T${reservation.time}`);
          const now = new Date();
          const twoHoursInMs = 2 * 60 * 60 * 1000; // 2 hours in milliseconds
          
          // If more than 2 hours have passed since the reservation time, table is available
          return (now.getTime() - reservationDateTime.getTime()) < twoHoursInMs;
        }
        
        // For pending and confirmed reservations, they're active
        return reservation.status === 'pending' || reservation.status === 'confirmed';
      };

      const isPrimaryTableReserved = dateReservations.some(
        reservation => 
          reservation.tableId === validatedData.tableId && 
          reservation.time === validatedData.time &&
          isReservationActive(reservation)
      );
      
      if (isPrimaryTableReserved) {
        reservedTableNames.push(primaryTable.name);
      }
      
      // Check additional tables
      for (const table of additionalTables) {
        const isReserved = dateReservations.some(
          reservation => 
            reservation.tableId === table.id && 
            reservation.time === validatedData.time &&
            isReservationActive(reservation)
        );
        
        if (isReserved) {
          reservedTableNames.push(table.name);
        }
      }
      
      if (reservedTableNames.length > 0) {
        return res.status(400).json({ 
          message: `The following tables are already reserved at this time: ${reservedTableNames.join(', ')}` 
        });
      }
      
      // Create the primary reservation
      let reservationNotes = validatedData.specialRequests || '';
      if (additionalTables.length > 0) {
        reservationNotes += (reservationNotes ? ' ' : '') + 
          `Additional tables: ${additionalTables.map(t => t.name).join(', ')}`;
      }
      
      const newReservation = await storage.createReservation({
        ...validatedData,
        specialRequests: reservationNotes
      });
      
      // Create additional reservations for each additional table
      const additionalReservations = [];
      for (const table of additionalTables) {
        const additionalReservation = await storage.createReservation({
          ...validatedData,
          tableId: table.id,
          specialRequests: `Part of multi-table reservation #${newReservation.id}`
        });
        additionalReservations.push(additionalReservation);
      }
      
      // Get combined table information for the email
      const allTableNames = totalTables.map(t => t.name).join(', ');
      
      // Get unique zones manually
      const uniqueZonesArray: string[] = [];
      totalTables.forEach(t => {
        if (t.zone && !uniqueZonesArray.includes(t.zone)) {
          uniqueZonesArray.push(t.zone);
        }
      });
      const uniqueZones = uniqueZonesArray.join(', ');
      
      try {
        // Import email service and send confirmation email
        const { sendReservationConfirmation } = await import('./email');
        
        const emailSent = await sendReservationConfirmation(
          newReservation, 
          allTableNames,
          uniqueZones
        );
        
        // Return the reservation with email status and additional table info
        res.status(201).json({ 
          ...newReservation, 
          emailSent,
          tableName: allTableNames,
          tableZone: uniqueZones,
          additionalReservationIds: additionalReservations.map(r => r.id),
          totalCapacity,
          // Make sure we specifically include the correct guest count
          guests: validatedData.guests
        });
      } catch (emailError) {
        console.error("Email sending error:", emailError);
        // Still return the reservation, but indicate email wasn't sent
        res.status(201).json({ 
          ...newReservation, 
          emailSent: false,
          tableName: totalTables.map(t => t.name).join(', '),
          tableZone: uniqueZones,
          additionalReservationIds: additionalReservations.map(r => r.id),
          totalCapacity,
          // Make sure we specifically include the correct guest count
          guests: validatedData.guests
        });
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid reservation data", errors: error.errors });
      }
      console.error("Reservation error:", error);
      res.status(500).json({ message: "Failed to create reservation" });
    }
  });
  
  apiRouter.put("/reservations/:id", isAdmin, async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid reservation ID" });
    }
    
    try {
      // Allow updating status field
      const validatedData = insertReservationSchema.partial().extend({
        status: z.enum(["pending", "confirmed", "seated", "completed", "cancelled"])
      }).parse(req.body);
      
      const updatedReservation = await storage.updateReservation(id, validatedData);
      
      if (!updatedReservation) {
        return res.status(404).json({ message: "Reservation not found" });
      }
      
      res.json(updatedReservation);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid reservation data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update reservation" });
    }
  });
  
  apiRouter.delete("/reservations/:id", isAdmin, async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid reservation ID" });
    }
    
    const deleted = await storage.deleteReservation(id);
    if (!deleted) {
      return res.status(404).json({ message: "Reservation not found" });
    }
    
    res.status(204).end();
  });
  
  // Menu Categories
  apiRouter.get("/menu/categories", async (req: Request, res: Response) => {
    const categories = await storage.getMenuCategories();
    res.json(categories);
  });
  
  apiRouter.get("/menu/categories/:id", async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid category ID" });
    }
    
    const category = await storage.getMenuCategory(id);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }
    
    res.json(category);
  });
  
  apiRouter.post("/menu/categories", isAdmin, async (req: Request, res: Response) => {
    try {
      const validatedData = insertMenuCategorySchema.parse(req.body);
      const newCategory = await storage.createMenuCategory(validatedData);
      res.status(201).json(newCategory);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid category data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create category" });
    }
  });
  
  // Menu Items
  apiRouter.get("/menu/items", async (req: Request, res: Response) => {
    const { categoryId } = req.query;
    
    if (categoryId && typeof categoryId === "string") {
      const id = parseInt(categoryId);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid category ID" });
      }
      
      const items = await storage.getMenuItemsByCategory(id);
      return res.json(items);
    }
    
    const items = await storage.getMenuItems();
    res.json(items);
  });
  
  apiRouter.get("/menu/items/:id", async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid item ID" });
    }
    
    const item = await storage.getMenuItem(id);
    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }
    
    res.json(item);
  });
  
  apiRouter.post("/menu/items", isAdmin, async (req: Request, res: Response) => {
    try {
      const validatedData = insertMenuItemSchema.parse(req.body);
      
      // Check if category exists
      const category = await storage.getMenuCategory(validatedData.categoryId);
      if (!category) {
        return res.status(400).json({ message: "Category does not exist" });
      }
      
      const newItem = await storage.createMenuItem(validatedData);
      res.status(201).json(newItem);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid item data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create item" });
    }
  });
  
  // Contact Form Endpoint
  const contactFormSchema = z.object({
    name: z.string().min(1, "Name is required"),
    email: z.string().email("Invalid email address"),
    subject: z.string().min(1, "Subject is required"),
    message: z.string().min(1, "Message is required")
  });

  apiRouter.post("/contact", async (req: Request, res: Response) => {
    try {
      const validatedData = contactFormSchema.parse(req.body);
      
      const success = await sendContactFormEmail(
        validatedData.name,
        validatedData.email,
        validatedData.subject,
        validatedData.message
      );
      
      if (success) {
        res.status(200).json({ message: "Message sent successfully" });
      } else {
        res.status(500).json({ message: "Failed to send message" });
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid form data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to process contact form" });
    }
  });

  // Blocked dates endpoints (admin only)
  apiRouter.get("/blocked-dates", isAdmin, async (req: Request, res: Response) => {
    try {
      const blockedDates = await storage.getBlockedDates();
      res.json(blockedDates);
    } catch (error) {
      console.error("Error getting blocked dates:", error);
      res.status(500).json({ message: "Failed to get blocked dates" });
    }
  });

  apiRouter.post("/blocked-dates", isAdmin, async (req: Request, res: Response) => {
    try {
      const { date, reason } = req.body;
      console.log("Blocking date request:", { date, reason });
      
      if (!date) {
        return res.status(400).json({ message: "Date is required" });
      }
      
      // Check if date is already blocked
      const isBlocked = await storage.isDateBlocked(date);
      if (isBlocked) {
        return res.status(400).json({ message: "Date is already blocked" });
      }
      
      const blockedDate = await storage.blockDate({ date, reason });
      console.log("Successfully blocked date:", blockedDate);
      res.status(201).json(blockedDate);
    } catch (error) {
      console.error("Error blocking date:", error);
      res.status(500).json({ message: "Failed to block date" });
    }
  });

  apiRouter.delete("/blocked-dates/:date", isAdmin, async (req: Request, res: Response) => {
    try {
      const { date } = req.params;
      const success = await storage.unblockDate(date);
      
      if (success) {
        res.status(204).end();
      } else {
        res.status(404).json({ message: "Blocked date not found" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to unblock date" });
    }
  });

  apiRouter.get("/blocked-dates/check/:date", async (req: Request, res: Response) => {
    try {
      const { date } = req.params;
      const isBlocked = await storage.isDateBlocked(date);
      res.json({ isBlocked });
    } catch (error) {
      res.status(500).json({ message: "Failed to check if date is blocked" });
    }
  });

  // Mount API routes
  app.use("/api", apiRouter);

  const httpServer = createServer(app);

  return httpServer;
}
