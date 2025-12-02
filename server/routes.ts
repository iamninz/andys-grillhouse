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
  insertMenuItemSchema,
  insertInstagramPostSchema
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
      
      // Use a default table assignment (will be handled by restaurant staff)
      if (validatedData.tableId === 0) {
        // Get any table for the system (table assignment will be handled manually by staff)
        const tables = await storage.getTables();
        if (tables.length > 0) {
          validatedData.tableId = tables[0].id; // Use first available table as placeholder
        } else {
          return res.status(400).json({ message: "No tables configured in system" });
        }
      }
      
      // Create the reservation without complex table validation
      const newReservation = await storage.createReservation(validatedData);
      
      // Get table information for email (optional)
      const table = await storage.getTable(validatedData.tableId);
      const tableName = table ? table.name : 'TBD';
      const tableZone = table ? table.zone : undefined;
      
      try {
        // Import email service and send confirmation email
        const { sendReservationConfirmation } = await import('./email');
        
        const emailSent = await sendReservationConfirmation(
          newReservation, 
          tableName,
          tableZone
        );
        
        // Add subscriber to Mailchimp (non-blocking)
        const { addSubscriberToMailchimp } = await import('./mailchimp');
        
        // Parse name into first and last name
        const nameParts = validatedData.name.trim().split(' ');
        const firstName = nameParts[0] || validatedData.name;
        const lastName = nameParts.slice(1).join(' ') || '';
        
        // Add to Mailchimp asynchronously (don't wait for it)
        addSubscriberToMailchimp(
          validatedData.email,
          firstName,
          lastName,
          validatedData.phone || ''
        ).catch(error => {
          console.error("Mailchimp error (non-critical):", error);
        });
        
        // Return the reservation with email status
        res.status(201).json({ 
          ...newReservation, 
          emailSent,
          tableName,
          tableZone,
          additionalReservationIds: [],
          totalCapacity: table ? table.capacity : 0,
          guests: validatedData.guests
        });
      } catch (emailError) {
        console.error("Email sending error:", emailError);
        // Still return the reservation, but indicate email wasn't sent
        res.status(201).json({ 
          ...newReservation, 
          emailSent: false,
          tableName,
          tableZone,
          additionalReservationIds: [],
          totalCapacity: table ? table.capacity : 0,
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

  // Instagram posts endpoints
  // Proxy endpoint to serve Instagram images (bypasses CORS)
  // SECURITY: Only proxies Instagram CDN URLs to prevent SSRF attacks
  apiRouter.get("/instagram-image-proxy", async (req: Request, res: Response) => {
    try {
      const imageUrl = req.query.url as string;
      
      if (!imageUrl) {
        return res.status(400).json({ message: "Image URL is required" });
      }

      // SECURITY: Validate URL format and protocol
      let parsedUrl;
      try {
        parsedUrl = new URL(imageUrl);
      } catch (error) {
        console.warn("Invalid URL format attempted:", imageUrl);
        return res.status(400).json({ message: "Invalid URL format" });
      }

      // SECURITY: Only allow HTTPS protocol
      if (parsedUrl.protocol !== 'https:') {
        console.warn("Non-HTTPS URL rejected:", imageUrl);
        return res.status(403).json({ message: "Only HTTPS URLs are allowed" });
      }

      // SECURITY: Whitelist only Instagram CDN domains
      const allowedDomains = [
        'cdninstagram.com',
        'fbcdn.net',
        'scontent.cdninstagram.com',
        'scontent-lax3-1.cdninstagram.com',
        'scontent-syd2-1.cdninstagram.com',
        // Add other Instagram CDN subdomains as needed
      ];

      const hostname = parsedUrl.hostname.toLowerCase();
      const isAllowedDomain = allowedDomains.some(domain => 
        hostname === domain || hostname.endsWith('.' + domain)
      );

      if (!isAllowedDomain) {
        console.warn("Unauthorized domain rejected:", hostname, "from URL:", imageUrl);
        return res.status(403).json({ message: "Only Instagram CDN URLs are allowed" });
      }

      // Fetch the image from Instagram with proper headers
      const imageResponse = await fetch(imageUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Referer': 'https://www.instagram.com/',
        }
      });

      if (!imageResponse.ok) {
        return res.status(404).json({ message: "Image not found" });
      }

      // Verify content type is an image or video
      const contentType = imageResponse.headers.get('content-type') || '';
      if (!contentType.startsWith('image/') && !contentType.startsWith('video/')) {
        console.warn("Non-media content type rejected:", contentType);
        return res.status(400).json({ message: "URL does not point to an image or video" });
      }

      // Get the media data
      const mediaBuffer = await imageResponse.arrayBuffer();

      // Set appropriate headers and send the media
      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=86400'); // Cache for 24 hours
      
      // For videos, add additional headers to support streaming
      if (contentType.startsWith('video/')) {
        res.setHeader('Accept-Ranges', 'bytes');
      }
      
      res.send(Buffer.from(mediaBuffer));
    } catch (error) {
      console.error("Error proxying Instagram image:", error);
      res.status(500).json({ message: "Failed to fetch image" });
    }
  });

  // Extract media URL (image or video) from Instagram post URL
  apiRouter.post("/instagram-posts/extract-image", isAdmin, async (req: Request, res: Response) => {
    try {
      const { postUrl } = req.body;
      
      if (!postUrl || typeof postUrl !== 'string') {
        return res.status(400).json({ message: "Post URL is required" });
      }

      // Validate Instagram URL
      if (!postUrl.includes('instagram.com')) {
        return res.status(400).json({ message: "Invalid Instagram URL" });
      }

      let mediaUrl: string | null = null;
      let mediaType: 'image' | 'video' = 'image';

      // Fetch the page and parse Open Graph tags
      try {
        const pageResponse = await fetch(postUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
          }
        });

        if (pageResponse.ok) {
          const html = await pageResponse.text();
          
          // Check og:type to determine if it's a video
          const ogTypeMatch = html.match(/<meta property="og:type" content="([^"]+)"/);
          const isVideo = ogTypeMatch && ogTypeMatch[1] === 'video.other';
          
          if (isVideo) {
            // Look for og:video meta tag
            const ogVideoMatch = html.match(/<meta property="og:video" content="([^"]+)"/);
            if (ogVideoMatch && ogVideoMatch[1]) {
              mediaUrl = ogVideoMatch[1];
              mediaType = 'video';
            }
            
            // Also try og:video:secure_url
            if (!mediaUrl) {
              const ogVideoSecureMatch = html.match(/<meta property="og:video:secure_url" content="([^"]+)"/);
              if (ogVideoSecureMatch && ogVideoSecureMatch[1]) {
                mediaUrl = ogVideoSecureMatch[1];
                mediaType = 'video';
              }
            }
          }
          
          // If not a video or video extraction failed, try image
          if (!mediaUrl) {
            const ogImageMatch = html.match(/<meta property="og:image" content="([^"]+)"/);
            if (ogImageMatch && ogImageMatch[1]) {
              mediaUrl = ogImageMatch[1];
              mediaType = 'image';
            }
            
            // Fallback: Look for twitter:image
            if (!mediaUrl) {
              const twitterImageMatch = html.match(/<meta name="twitter:image" content="([^"]+)"/);
              if (twitterImageMatch && twitterImageMatch[1]) {
                mediaUrl = twitterImageMatch[1];
                mediaType = 'image';
              }
            }
          }
        }
      } catch (err) {
        console.log('HTML parsing approach failed:', err);
      }

      // Try direct media URL format as fallback for images
      if (!mediaUrl) {
        try {
          const directUrl = postUrl.replace(/\/$/, '') + '/media/?size=l';
          const directResponse = await fetch(directUrl, {
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            },
            redirect: 'follow'
          });

          if (directResponse.ok && directResponse.headers.get('content-type')?.startsWith('image/')) {
            mediaUrl = directResponse.url;
            mediaType = 'image';
          }
        } catch (err) {
          console.log('Direct media URL approach failed:', err);
        }
      }

      if (mediaUrl) {
        res.json({ imageUrl: mediaUrl, mediaType });
      } else {
        res.status(404).json({ 
          message: "Could not extract media from Instagram post. Please try copying the URL manually or use a different post." 
        });
      }
    } catch (error) {
      console.error("Error extracting Instagram media:", error);
      res.status(500).json({ message: "Failed to extract media from Instagram post" });
    }
  });

  // Refresh all Instagram post images (re-extract from permalinks)
  apiRouter.post("/instagram-posts/refresh-all", isAdmin, async (req: Request, res: Response) => {
    try {
      const allPosts = await storage.getAllInstagramPosts();
      const results: { id: number; success: boolean; error?: string }[] = [];

      for (const post of allPosts) {
        try {
          // Extract new image URL from the permalink
          let mediaUrl: string | null = null;
          let mediaType: 'image' | 'video' = 'image';

          // Fetch the page and parse Open Graph tags
          const pageResponse = await fetch(post.permalink, {
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
          });

          if (pageResponse.ok) {
            const html = await pageResponse.text();
            
            // Check og:type to determine if it's a video
            const ogTypeMatch = html.match(/<meta property="og:type" content="([^"]+)"/);
            const isVideo = ogTypeMatch && ogTypeMatch[1] === 'video.other';
            
            if (isVideo) {
              const ogVideoMatch = html.match(/<meta property="og:video" content="([^"]+)"/);
              if (ogVideoMatch && ogVideoMatch[1]) {
                mediaUrl = ogVideoMatch[1];
                mediaType = 'video';
              }
              if (!mediaUrl) {
                const ogVideoSecureMatch = html.match(/<meta property="og:video:secure_url" content="([^"]+)"/);
                if (ogVideoSecureMatch && ogVideoSecureMatch[1]) {
                  mediaUrl = ogVideoSecureMatch[1];
                  mediaType = 'video';
                }
              }
            }
            
            if (!mediaUrl) {
              const ogImageMatch = html.match(/<meta property="og:image" content="([^"]+)"/);
              if (ogImageMatch && ogImageMatch[1]) {
                mediaUrl = ogImageMatch[1];
                mediaType = 'image';
              }
              if (!mediaUrl) {
                const twitterImageMatch = html.match(/<meta name="twitter:image" content="([^"]+)"/);
                if (twitterImageMatch && twitterImageMatch[1]) {
                  mediaUrl = twitterImageMatch[1];
                  mediaType = 'image';
                }
              }
            }
          }

          if (mediaUrl) {
            await storage.updateInstagramPost(post.id, { imageUrl: mediaUrl, mediaType });
            results.push({ id: post.id, success: true });
          } else {
            results.push({ id: post.id, success: false, error: "Could not extract media URL" });
          }
        } catch (err) {
          results.push({ id: post.id, success: false, error: String(err) });
        }
      }

      const successCount = results.filter(r => r.success).length;
      const failCount = results.filter(r => !r.success).length;

      res.json({ 
        message: `Refreshed ${successCount} of ${allPosts.length} posts`,
        successCount,
        failCount,
        results
      });
    } catch (error) {
      console.error("Error refreshing Instagram posts:", error);
      res.status(500).json({ message: "Failed to refresh Instagram posts" });
    }
  });

  apiRouter.get("/instagram-posts", async (req: Request, res: Response) => {
    try {
      const posts = await storage.getInstagramPosts();
      res.json(posts);
    } catch (error) {
      console.error("Error getting Instagram posts:", error);
      res.status(500).json({ message: "Failed to get Instagram posts" });
    }
  });

  apiRouter.get("/instagram-posts/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid post ID" });
      }
      const post = await storage.getInstagramPost(id);
      if (!post) {
        return res.status(404).json({ message: "Instagram post not found" });
      }
      res.json(post);
    } catch (error) {
      console.error("Error getting Instagram post:", error);
      res.status(500).json({ message: "Failed to get Instagram post" });
    }
  });

  apiRouter.post("/instagram-posts", isAdmin, async (req: Request, res: Response) => {
    try {
      const validatedData = insertInstagramPostSchema.parse(req.body);
      const newPost = await storage.createInstagramPost(validatedData);
      res.status(201).json(newPost);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid post data", errors: error.errors });
      }
      console.error("Error creating Instagram post:", error);
      res.status(500).json({ message: "Failed to create Instagram post" });
    }
  });

  apiRouter.put("/instagram-posts/:id", isAdmin, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid post ID" });
      }
      const validatedData = insertInstagramPostSchema.partial().parse(req.body);
      const updatedPost = await storage.updateInstagramPost(id, validatedData);
      if (!updatedPost) {
        return res.status(404).json({ message: "Instagram post not found" });
      }
      res.json(updatedPost);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid post data", errors: error.errors });
      }
      console.error("Error updating Instagram post:", error);
      res.status(500).json({ message: "Failed to update Instagram post" });
    }
  });

  apiRouter.delete("/instagram-posts/:id", isAdmin, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid post ID" });
      }
      const success = await storage.deleteInstagramPost(id);
      if (!success) {
        return res.status(404).json({ message: "Instagram post not found" });
      }
      res.status(204).end();
    } catch (error) {
      console.error("Error deleting Instagram post:", error);
      res.status(500).json({ message: "Failed to delete Instagram post" });
    }
  });

  // Mount API routes
  app.use("/api", apiRouter);

  const httpServer = createServer(app);

  return httpServer;
}
