import { z } from "zod";
import { 
  type Table, 
  type Reservation, 
  type MenuItem, 
  type MenuCategory 
} from "@shared/schema";

// Extend Table type for UI purposes
export interface TableWithStatus extends Table {
  status?: "available" | "reserved" | "selected";
}

// Define floor plan dimensions
export interface FloorPlanDimensions {
  width: number;
  height: number;
}

// Define reservation form values
export const reservationFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email"),
  phone: z.string().min(7, "Please enter a valid phone number"),
  date: z.string().refine(val => {
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    return dateRegex.test(val);
  }, "Please select a date"),
  time: z.string(),
  guests: z.number().min(1).max(10),
  specialRequests: z.string().optional(),
  tableId: z.number(),
});

export type ReservationFormValues = z.infer<typeof reservationFormSchema>;

// Define admin reservation management types
export interface ReservationWithTable extends Reservation {
  tableName?: string;
}

// Status badge colors
export const StatusColors = {
  pending: "bg-blue-100 text-blue-800",
  confirmed: "bg-yellow-100 text-yellow-800",
  seated: "bg-green-100 text-green-800",
  completed: "bg-gray-100 text-gray-800",
  cancelled: "bg-red-100 text-red-800"
};

// Define Menu Item with formatted price
export interface MenuItemWithFormattedPrice extends MenuItem {
  formattedPrice: string;
}
