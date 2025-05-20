/**
 * PHP API Service
 * 
 * This service provides functions to interact with the PHP API endpoints
 * instead of directly accessing the database. This allows the Node.js backend
 * to work with the PHP API that connects to the MySQL database.
 */

import fetch from 'node-fetch';
import { User, InsertUser, Table, InsertTable, Reservation, InsertReservation, MenuCategory, InsertMenuCategory, MenuItem, InsertMenuItem } from '@shared/schema';

// Configure the base URL for the PHP API
const PHP_API_BASE_URL = process.env.PHP_API_URL || 'https://your-website.com/php-api';

/**
 * Generic function to make API requests to the PHP endpoints
 */
async function apiRequest<T>(
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  endpoint: string,
  data?: any,
  params?: Record<string, string>
): Promise<T> {
  // Build URL with query parameters
  let url = `${PHP_API_BASE_URL}/${endpoint}.php`;
  
  if (params) {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      queryParams.append(key, value);
    });
    url += `?${queryParams.toString()}`;
  }
  
  // Configure request options
  const options: any = {
    method,
    headers: {
      'Accept': 'application/json',
    },
  };
  
  // Add body for POST and PUT requests
  if ((method === 'POST' || method === 'PUT') && data) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(data);
  }
  
  try {
    const response = await fetch(url, options);
    const result = await response.json();
    
    if (!response.ok) {
      throw new Error(result.error || 'An error occurred');
    }
    
    return result as T;
  } catch (error) {
    console.error(`API request failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    throw error;
  }
}

/**
 * PHP API Service that implements the IStorage interface
 * This allows it to be used as a drop-in replacement for the existing storage implementation
 */
export class PhpApiService {
  // User operations
  async getUser(id: number): Promise<User | undefined> {
    try {
      return await apiRequest<User>('GET', 'users', undefined, { id: id.toString() });
    } catch (error) {
      return undefined;
    }
  }
  
  async getUserByUsername(username: string): Promise<User | undefined> {
    try {
      return await apiRequest<User>('GET', 'users', undefined, { username });
    } catch (error) {
      return undefined;
    }
  }
  
  async createUser(user: InsertUser): Promise<User> {
    return await apiRequest<User>('POST', 'users', user);
  }
  
  // Table operations
  async getTables(): Promise<Table[]> {
    return await apiRequest<Table[]>('GET', 'tables');
  }
  
  async getTable(id: number): Promise<Table | undefined> {
    try {
      return await apiRequest<Table>('GET', 'tables', undefined, { id: id.toString() });
    } catch (error) {
      return undefined;
    }
  }
  
  async createTable(table: InsertTable): Promise<Table> {
    return await apiRequest<Table>('POST', 'tables', table);
  }
  
  async updateTable(id: number, table: Partial<InsertTable>): Promise<Table | undefined> {
    try {
      return await apiRequest<Table>('PUT', 'tables', table, { id: id.toString() });
    } catch (error) {
      console.error('Error updating table:', error);
      return undefined;
    }
  }
  
  async deleteTable(id: number): Promise<boolean> {
    try {
      await apiRequest('DELETE', 'tables', undefined, { id: id.toString() });
      return true;
    } catch (error) {
      return false;
    }
  }
  
  // Reservation operations
  async getReservations(): Promise<Reservation[]> {
    return await apiRequest<Reservation[]>('GET', 'reservations');
  }
  
  async getReservationsByDate(date: string): Promise<Reservation[]> {
    return await apiRequest<Reservation[]>('GET', 'reservations', undefined, { date });
  }
  
  async getReservation(id: number): Promise<Reservation | undefined> {
    try {
      return await apiRequest<Reservation>('GET', 'reservations', undefined, { id: id.toString() });
    } catch (error) {
      return undefined;
    }
  }
  
  async createReservation(reservation: InsertReservation): Promise<Reservation> {
    return await apiRequest<Reservation>('POST', 'reservations', reservation);
  }
  
  async updateReservation(id: number, reservation: Partial<InsertReservation>): Promise<Reservation | undefined> {
    try {
      return await apiRequest<Reservation>('PUT', 'reservations', reservation, { id: id.toString() });
    } catch (error) {
      return undefined;
    }
  }
  
  async deleteReservation(id: number): Promise<boolean> {
    try {
      await apiRequest('DELETE', 'reservations', undefined, { id: id.toString() });
      return true;
    } catch (error) {
      return false;
    }
  }
  
  // Menu category operations
  async getMenuCategories(): Promise<MenuCategory[]> {
    return await apiRequest<MenuCategory[]>('GET', 'menu/categories');
  }
  
  async getMenuCategory(id: number): Promise<MenuCategory | undefined> {
    try {
      return await apiRequest<MenuCategory>('GET', 'menu/categories', undefined, { id: id.toString() });
    } catch (error) {
      return undefined;
    }
  }
  
  async createMenuCategory(category: InsertMenuCategory): Promise<MenuCategory> {
    return await apiRequest<MenuCategory>('POST', 'menu/categories', category);
  }
  
  // Menu item operations
  async getMenuItems(): Promise<MenuItem[]> {
    return await apiRequest<MenuItem[]>('GET', 'menu/items');
  }
  
  async getMenuItemsByCategory(categoryId: number): Promise<MenuItem[]> {
    return await apiRequest<MenuItem[]>('GET', 'menu/items', undefined, { categoryId: categoryId.toString() });
  }
  
  async getMenuItem(id: number): Promise<MenuItem | undefined> {
    try {
      return await apiRequest<MenuItem>('GET', 'menu/items', undefined, { id: id.toString() });
    } catch (error) {
      return undefined;
    }
  }
  
  async createMenuItem(item: InsertMenuItem): Promise<MenuItem> {
    return await apiRequest<MenuItem>('POST', 'menu/items', item);
  }
}

// Create an instance to be used throughout the application
export const phpApiService = new PhpApiService();