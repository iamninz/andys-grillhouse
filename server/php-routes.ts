/**
 * Example PHP API Integration Routes
 * 
 * This shows how to integrate the PHP API with your existing Node.js application
 * by replacing the direct database calls with PHP API calls.
 */

import express, { Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { phpApiService } from "./php-api-service";

// Admin middleware
function isAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.isAuthenticated() || !req.user || req.user.role !== "admin") {
    return res.status(403).json({ error: "Admin access required" });
  }
  next();
}

export async function setupPhpApiRoutes(app: express.Express): Promise<Server> {
  const apiRouter = express.Router();
  app.use("/api", apiRouter);

  // Table endpoints
  apiRouter.get("/tables", async (_req: Request, res: Response) => {
    try {
      const tables = await phpApiService.getTables();
      res.json(tables);
    } catch (error) {
      res.status(500).json({ message: "Failed to get tables" });
    }
  });

  apiRouter.get("/tables/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const table = await phpApiService.getTable(id);
      
      if (!table) {
        return res.status(404).json({ message: "Table not found" });
      }
      
      res.json(table);
    } catch (error) {
      res.status(500).json({ message: "Failed to get table" });
    }
  });

  apiRouter.post("/tables", isAdmin, async (req: Request, res: Response) => {
    try {
      const table = await phpApiService.createTable(req.body);
      res.status(201).json(table);
    } catch (error) {
      res.status(500).json({ message: "Failed to create table" });
    }
  });

  apiRouter.put("/tables/:id", isAdmin, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const table = await phpApiService.updateTable(id, req.body);
      
      if (!table) {
        return res.status(404).json({ message: "Table not found" });
      }
      
      res.json(table);
    } catch (error) {
      res.status(500).json({ message: "Failed to update table" });
    }
  });

  apiRouter.delete("/tables/:id", isAdmin, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const result = await phpApiService.deleteTable(id);
      
      if (!result) {
        return res.status(404).json({ message: "Table not found or couldn't be deleted" });
      }
      
      res.status(204).end();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete table" });
    }
  });

  // Reservation endpoints
  apiRouter.get("/reservations", async (req: Request, res: Response) => {
    try {
      if (req.query.date) {
        const reservations = await phpApiService.getReservationsByDate(req.query.date as string);
        res.json(reservations);
      } else {
        const reservations = await phpApiService.getReservations();
        res.json(reservations);
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to get reservations" });
    }
  });

  apiRouter.get("/reservations/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const reservation = await phpApiService.getReservation(id);
      
      if (!reservation) {
        return res.status(404).json({ message: "Reservation not found" });
      }
      
      res.json(reservation);
    } catch (error) {
      res.status(500).json({ message: "Failed to get reservation" });
    }
  });

  apiRouter.post("/reservations", async (req: Request, res: Response) => {
    try {
      const reservation = await phpApiService.createReservation(req.body);
      res.status(201).json(reservation);
    } catch (error) {
      res.status(500).json({ message: "Failed to create reservation" });
    }
  });

  apiRouter.put("/reservations/:id", isAdmin, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const reservation = await phpApiService.updateReservation(id, req.body);
      
      if (!reservation) {
        return res.status(404).json({ message: "Reservation not found" });
      }
      
      res.json(reservation);
    } catch (error) {
      res.status(500).json({ message: "Failed to update reservation" });
    }
  });

  apiRouter.delete("/reservations/:id", isAdmin, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const result = await phpApiService.deleteReservation(id);
      
      if (!result) {
        return res.status(404).json({ message: "Reservation not found or couldn't be deleted" });
      }
      
      res.status(204).end();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete reservation" });
    }
  });

  // Menu category endpoints
  apiRouter.get("/menu/categories", async (_req: Request, res: Response) => {
    try {
      const categories = await phpApiService.getMenuCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ message: "Failed to get menu categories" });
    }
  });

  apiRouter.get("/menu/categories/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const category = await phpApiService.getMenuCategory(id);
      
      if (!category) {
        return res.status(404).json({ message: "Menu category not found" });
      }
      
      res.json(category);
    } catch (error) {
      res.status(500).json({ message: "Failed to get menu category" });
    }
  });

  apiRouter.post("/menu/categories", isAdmin, async (req: Request, res: Response) => {
    try {
      const category = await phpApiService.createMenuCategory(req.body);
      res.status(201).json(category);
    } catch (error) {
      res.status(500).json({ message: "Failed to create menu category" });
    }
  });

  // Menu item endpoints
  apiRouter.get("/menu/items", async (req: Request, res: Response) => {
    try {
      if (req.query.categoryId) {
        const categoryId = parseInt(req.query.categoryId as string);
        const items = await phpApiService.getMenuItemsByCategory(categoryId);
        res.json(items);
      } else {
        const items = await phpApiService.getMenuItems();
        res.json(items);
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to get menu items" });
    }
  });

  apiRouter.get("/menu/items/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const item = await phpApiService.getMenuItem(id);
      
      if (!item) {
        return res.status(404).json({ message: "Menu item not found" });
      }
      
      res.json(item);
    } catch (error) {
      res.status(500).json({ message: "Failed to get menu item" });
    }
  });

  apiRouter.post("/menu/items", isAdmin, async (req: Request, res: Response) => {
    try {
      const item = await phpApiService.createMenuItem(req.body);
      res.status(201).json(item);
    } catch (error) {
      res.status(500).json({ message: "Failed to create menu item" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}