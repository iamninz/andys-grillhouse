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
  name: z.string().min(1, "Name is required").min(2, "Name must be at least 2 characters"),
  email: z.string().min(1, "Email is required").email("Please enter a valid email"),
  phone: z.string().min(1, "Phone number is required").min(7, "Please enter a valid phone number"),
  date: z.string().min(1, "Date is required").refine(val => {
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    return dateRegex.test(val);
  }, "Please select a valid date"),
  time: z.string().min(1, "Time is required"),
  guests: z.number().min(1, "Number of guests is required").max(10, "Maximum 10 guests allowed"),
  specialRequests: z.string().optional(),
  tableId: z.number().min(0, "Table assignment error"),
});

export type ReservationFormValues = z.infer<typeof reservationFormSchema>;

// Define admin reservation management types
export interface ReservationWithTable extends Reservation {
  tableName?: string;
}

// Status badge colors with improved contrast
export const StatusColors = {
  pending: "bg-blue-100 text-blue-900 border border-blue-200",
  confirmed: "bg-yellow-100 text-amber-900 border border-yellow-200",
  seated: "bg-green-100 text-green-900 border border-green-200",
  completed: "bg-gray-100 text-gray-900 border border-gray-200",
  cancelled: "bg-red-100 text-red-900 border border-red-200"
};

// Define Menu Item with formatted price
export interface MenuItemWithFormattedPrice extends MenuItem {
  formattedPrice: string;
}
