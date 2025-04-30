import { 
  users, type User, type InsertUser,
  tables, type Table, type InsertTable,
  reservations, type Reservation, type InsertReservation,
  menuCategories, type MenuCategory, type InsertMenuCategory,
  menuItems, type MenuItem, type InsertMenuItem
} from "@shared/schema";

// Interface for storage operations
export interface IStorage {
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

// Memory storage implementation
export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private tablesData: Map<number, Table>;
  private reservationsData: Map<number, Reservation>;
  private menuCategoriesData: Map<number, MenuCategory>;
  private menuItemsData: Map<number, MenuItem>;
  private userCurrentId: number;
  private tableCurrentId: number;
  private reservationCurrentId: number;
  private menuCategoryCurrentId: number;
  private menuItemCurrentId: number;

  constructor() {
    this.users = new Map();
    this.tablesData = new Map();
    this.reservationsData = new Map();
    this.menuCategoriesData = new Map();
    this.menuItemsData = new Map();
    this.userCurrentId = 1;
    this.tableCurrentId = 1;
    this.reservationCurrentId = 1;
    this.menuCategoryCurrentId = 1;
    this.menuItemCurrentId = 1;
    
    // Initialize with sample data
    this.initSampleData();
  }

  // User operations
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.userCurrentId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }
  
  // Table operations
  async getTables(): Promise<Table[]> {
    return Array.from(this.tablesData.values());
  }
  
  async getTable(id: number): Promise<Table | undefined> {
    return this.tablesData.get(id);
  }
  
  async createTable(insertTable: InsertTable): Promise<Table> {
    const id = this.tableCurrentId++;
    const table: Table = { ...insertTable, id };
    this.tablesData.set(id, table);
    return table;
  }
  
  async updateTable(id: number, tableUpdate: Partial<InsertTable>): Promise<Table | undefined> {
    const existingTable = this.tablesData.get(id);
    if (!existingTable) return undefined;
    
    const updatedTable = { ...existingTable, ...tableUpdate };
    this.tablesData.set(id, updatedTable);
    return updatedTable;
  }
  
  async deleteTable(id: number): Promise<boolean> {
    return this.tablesData.delete(id);
  }
  
  // Reservation operations
  async getReservations(): Promise<Reservation[]> {
    return Array.from(this.reservationsData.values());
  }
  
  async getReservationsByDate(date: string): Promise<Reservation[]> {
    return Array.from(this.reservationsData.values()).filter(
      (reservation) => reservation.date === date
    );
  }
  
  async getReservation(id: number): Promise<Reservation | undefined> {
    return this.reservationsData.get(id);
  }
  
  async createReservation(insertReservation: InsertReservation): Promise<Reservation> {
    const id = this.reservationCurrentId++;
    const now = new Date();
    const reservation: Reservation = { 
      ...insertReservation, 
      id, 
      status: "pending", 
      createdAt: now 
    };
    this.reservationsData.set(id, reservation);
    return reservation;
  }
  
  async updateReservation(id: number, reservationUpdate: Partial<InsertReservation>): Promise<Reservation | undefined> {
    const existingReservation = this.reservationsData.get(id);
    if (!existingReservation) return undefined;
    
    const updatedReservation = { ...existingReservation, ...reservationUpdate };
    this.reservationsData.set(id, updatedReservation);
    return updatedReservation;
  }
  
  async deleteReservation(id: number): Promise<boolean> {
    return this.reservationsData.delete(id);
  }
  
  // Menu category operations
  async getMenuCategories(): Promise<MenuCategory[]> {
    return Array.from(this.menuCategoriesData.values());
  }
  
  async getMenuCategory(id: number): Promise<MenuCategory | undefined> {
    return this.menuCategoriesData.get(id);
  }
  
  async createMenuCategory(insertCategory: InsertMenuCategory): Promise<MenuCategory> {
    const id = this.menuCategoryCurrentId++;
    const category: MenuCategory = { ...insertCategory, id };
    this.menuCategoriesData.set(id, category);
    return category;
  }
  
  // Menu item operations
  async getMenuItems(): Promise<MenuItem[]> {
    return Array.from(this.menuItemsData.values());
  }
  
  async getMenuItemsByCategory(categoryId: number): Promise<MenuItem[]> {
    return Array.from(this.menuItemsData.values()).filter(
      (item) => item.categoryId === categoryId
    );
  }
  
  async getMenuItem(id: number): Promise<MenuItem | undefined> {
    return this.menuItemsData.get(id);
  }
  
  async createMenuItem(insertItem: InsertMenuItem): Promise<MenuItem> {
    const id = this.menuItemCurrentId++;
    const item: MenuItem = { ...insertItem, id };
    this.menuItemsData.set(id, item);
    return item;
  }

  // Initialize with sample data
  private initSampleData() {
    // Create admin user
    this.createUser({
      username: "admin",
      password: "admin123"
    });
    
    // Create default menu categories
    const categories = [
      { name: "Appetizers", slug: "appetizers", order: 1 },
      { name: "Steaks", slug: "steaks", order: 2 },
      { name: "Seafood", slug: "seafood", order: 3 },
      { name: "Sides", slug: "sides", order: 4 },
      { name: "Desserts", slug: "desserts", order: 5 }
    ];
    
    categories.forEach(category => {
      this.createMenuCategory(category);
    });
    
    // Create some menu items
    const menuItems = [
      {
        name: "Grilled Ribeye Steak",
        description: "16oz prime cut ribeye grilled to perfection, served with roasted garlic butter and your choice of two sides.",
        price: 3200,
        categoryId: 2,
        image: "https://images.unsplash.com/photo-1558030006-450675393462?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80",
        tags: ["Chef's Special"],
        isSpecial: true
      },
      {
        name: "Cedar Plank Salmon",
        description: "Wild-caught salmon grilled on a cedar plank with lemon-dill glaze, served with seasonal vegetables.",
        price: 2800,
        categoryId: 3,
        image: "https://images.unsplash.com/photo-1615937691194-97dbd3f3dc29?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80",
        tags: ["Gluten-Free"],
        isSpecial: false
      },
      {
        name: "Signature BBQ Ribs",
        description: "Full rack of slow-cooked ribs finished on the grill with our house BBQ sauce, served with coleslaw and fries.",
        price: 2600,
        categoryId: 2,
        image: "https://images.unsplash.com/photo-1544025162-d76694265947?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80",
        tags: ["House Favorite"],
        isSpecial: true
      }
    ];
    
    menuItems.forEach(item => {
      this.createMenuItem(item);
    });
    
    // Create some tables
    const tables = [
      { name: "T1", capacity: 2, x: 40, y: 80, width: 50, height: 50, shape: "circle", isActive: true },
      { name: "T2", capacity: 2, x: 120, y: 80, width: 50, height: 50, shape: "circle", isActive: true },
      { name: "T3", capacity: 2, x: 200, y: 80, width: 50, height: 50, shape: "circle", isActive: true },
      { name: "T4", capacity: 2, x: 40, y: 160, width: 50, height: 50, shape: "circle", isActive: true },
      { name: "T5", capacity: 2, x: 120, y: 160, width: 50, height: 50, shape: "circle", isActive: true },
      { name: "T6", capacity: 4, x: 200, y: 160, width: 50, height: 50, shape: "circle", isActive: true },
      { name: "T7", capacity: 4, x: 40, y: 240, width: 70, height: 50, shape: "rectangle", isActive: true },
      { name: "T8", capacity: 4, x: 140, y: 240, width: 70, height: 50, shape: "rectangle", isActive: true },
      { name: "T9", capacity: 6, x: 90, y: 320, width: 90, height: 50, shape: "rectangle", isActive: true }
    ];
    
    tables.forEach(table => {
      this.createTable(table);
    });
    
    // Create some reservations
    const today = new Date().toISOString().split('T')[0];
    
    const reservations = [
      {
        tableId: 3,
        name: "James Wilson",
        email: "james.wilson@example.com",
        phone: "555-1234",
        date: today,
        time: "17:30",
        guests: 2,
        specialRequests: "",
        status: "confirmed",
        createdAt: new Date()
      },
      {
        tableId: 6,
        name: "Sarah Johnson",
        email: "sarah.johnson@example.com",
        phone: "555-5678",
        date: today,
        time: "18:00",
        guests: 4,
        specialRequests: "",
        status: "seated",
        createdAt: new Date()
      }
    ];
    
    reservations.forEach(reservation => {
      const id = this.reservationCurrentId++;
      this.reservationsData.set(id, { ...reservation, id });
    });
  }
}

// Export storage instance
export const storage = new MemStorage();
