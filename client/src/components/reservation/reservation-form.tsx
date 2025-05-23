import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { TIME_SLOTS } from "@/lib/constants";
import { TableWithStatus, reservationFormSchema, ReservationFormValues } from "@/lib/types";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ReservationFormProps {
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  selectedTime: string;
  setSelectedTime: (time: string) => void;
  selectedTables: TableWithStatus[];
  totalCapacity: number;
  isLoading: boolean;
  showReserveButton?: boolean;
  onReservationSuccess?: (reservation: any) => void;
  onGuestCountChange?: (count: number) => void;
}

export default function ReservationForm({
  selectedDate,
  setSelectedDate,
  selectedTime,
  setSelectedTime,
  selectedTables,
  totalCapacity,
  isLoading,
  showReserveButton = true,
  onReservationSuccess,
  onGuestCountChange,
}: ReservationFormProps) {
  const { toast } = useToast();

  // Check if a date is blocked
  const checkBlockedDate = async (date: string) => {
    try {
      const response = await apiRequest("GET", `/api/blocked-dates/check/${date}`);
      const result = await response.json();
      return result.isBlocked;
    } catch (error) {
      return false;
    }
  };
  
  // Set up form with validation
  const form = useForm<ReservationFormValues>({
    resolver: zodResolver(reservationFormSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      date: selectedDate,
      time: selectedTime,
      guests: 2,
      specialRequests: "",
      tableId: selectedTables.length > 0 ? selectedTables[0].id : 0, // Primary table for the reservation
    },
  });
  
  // Create reservation mutation
  const createReservation = useMutation({
    mutationFn: async (data: ReservationFormValues) => {
      // Get the primary table ID
      const primaryTableId = selectedTables.length > 0 ? selectedTables[0].id : 0;
      
      // Create a comma-separated string of additional table IDs
      const additionalTableIds = selectedTables.length > 1 
        ? selectedTables.slice(1).map(table => table.id).join(',') 
        : '';
      
      // Include additional table IDs in the request
      const reservationData = {
        ...data,
        tableId: primaryTableId,
        additionalTableIds,
      };
      
      const response = await apiRequest("POST", "/api/reservations", reservationData);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create reservation');
      }
      
      return response.json();
    },
    onSuccess: (response) => {
      // Check if email was sent successfully
      const emailSent = response.emailSent;
      
      // Show toast notification
      toast({
        title: "Reservation Confirmed",
        description: emailSent 
          ? "Your tables have been reserved successfully! A confirmation email has been sent to your inbox."
          : "Your tables have been reserved successfully! However, we couldn't send a confirmation email at this time.",
      });
      
      // Reset form
      form.reset();
      
      // Call the success callback if provided
      if (onReservationSuccess) {
        // Get table details for the confirmation
        const tableNames = selectedTables.map(table => table.name).join(', ');
        
        // Get unique zones
        const uniqueZonesSet = new Set<string>();
        selectedTables.forEach(table => {
          if (table.zone) uniqueZonesSet.add(table.zone);
        });
        const tableZones = Array.from(uniqueZonesSet).join(', ');
        
        // Create reservation object with form data
        const reservationData = {
          ...response,
          name: form.getValues("name"),
          email: form.getValues("email"),
          date: form.getValues("date"),
          time: form.getValues("time"),
          guests: form.getValues("guests"),
          specialRequests: form.getValues("specialRequests"),
          tableName: tableNames,
          tableZone: tableZones,
          selectedTables: selectedTables,
          totalCapacity: totalCapacity
        };
        
        onReservationSuccess(reservationData);
      }
    },
    onError: (error: any) => {
      toast({
        title: "Reservation Failed",
        description: error.message || "There was an error making your reservation. Please try again.",
        variant: "destructive",
      });
    },
  });
  
  // Update form when date, time or tables change
  useEffect(() => {
    form.setValue("date", selectedDate);
    form.setValue("time", selectedTime);
    
    // Set tableId to the first selected table's ID if available
    if (selectedTables.length > 0) {
      form.setValue("tableId", selectedTables[0].id);
    } else {
      form.setValue("tableId", 0);
    }
  }, [selectedDate, selectedTime, selectedTables, form]);
  
  // Handle guest count changes and notify parent component
  const handleGuestCountChange = (value: string) => {
    const guestCount = parseInt(value);
    form.setValue("guests", guestCount);
    
    // Notify parent component about the change
    if (onGuestCountChange) {
      onGuestCountChange(guestCount);
    }
  };
  
  // Handle form submission
  const onSubmit = (data: ReservationFormValues) => {
    if (selectedTables.length === 0) {
      toast({
        title: "Table Selection Required",
        description: "Please select at least one table from the floor plan.",
        variant: "destructive",
      });
      return;
    }
    
    if (totalCapacity < data.guests) {
      toast({
        title: "Insufficient Capacity",
        description: `Your selected tables can accommodate ${totalCapacity} guests, but you've requested seating for ${data.guests} guests. Please select additional tables.`,
        variant: "destructive",
      });
      return;
    }
    
    createReservation.mutate(data);
  };
  
  // Get current date for min date attribute
  const today = new Date().toISOString().split("T")[0];
  
  return (
    <div>
      <div className="flex flex-wrap justify-between items-center mb-6">
        <h3 className="font-heading text-2xl font-bold">Reservation Details</h3>
      </div>
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                    <Input placeholder="John Doe" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Address</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="john@example.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl>
                    <Input placeholder="(555) 123-4567" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="guests"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Number of Guests</FormLabel>
                  <Select
                    onValueChange={(value) => {
                      field.onChange(parseInt(value));
                      handleGuestCountChange(value);
                    }}
                    defaultValue={field.value.toString()}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select number of guests" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20].map((num) => (
                        <SelectItem key={num} value={num.toString()}>
                          {num} {num === 1 ? "Guest" : "Guests"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date</FormLabel>
                  <FormControl>
                    <Input
                      type="date"
                      min={today}
                      {...field}
                      onChange={async (e) => {
                        const newDate = e.target.value;
                        field.onChange(e);
                        setSelectedDate(newDate);
                        
                        // Check if the selected date is blocked
                        if (newDate) {
                          const isBlocked = await checkBlockedDate(newDate);
                          if (isBlocked) {
                            toast({
                              title: "Date Not Available",
                              description: "This date is blocked for reservations. Please select a different date.",
                              variant: "destructive",
                            });
                          }
                        }
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="time"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Time</FormLabel>
                  <Select
                    onValueChange={(value) => {
                      field.onChange(value);
                      setSelectedTime(value);
                    }}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select time" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {TIME_SLOTS.map((time) => {
                        // Convert 24h format to 12h
                        const [hours, minutes] = time.split(":");
                        const hour = parseInt(hours);
                        const ampm = hour >= 12 ? "PM" : "AM";
                        const hour12 = hour % 12 || 12;
                        const display = `${hour12}:${minutes} ${ampm}`;
                        
                        return (
                          <SelectItem key={time} value={time}>
                            {display}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="flex items-center gap-2">
              <div className={`bg-white border rounded p-2 ${showReserveButton ? 'flex-1' : 'w-full'}`}>
                <p className="text-sm font-medium">
                  Selected Tables: <span className="font-bold">
                    {selectedTables.length > 0 
                      ? `${selectedTables.length} (Capacity: ${totalCapacity})` 
                      : "None"}
                  </span>
                </p>
                <p className="text-xs italic mt-1">
                  Please select tables from the floor plan below to accommodate {form.getValues("guests")} guests.
                </p>
              </div>
              
              {showReserveButton && (
                <Button
                  type="submit"
                  className="bg-primary hover:bg-secondary text-white font-bold h-full"
                  disabled={isLoading || createReservation.isPending || selectedTables.length === 0 || totalCapacity < form.getValues("guests")}
                >
                  {createReservation.isPending ? "Processing..." : "Reserve"}
                </Button>
              )}
            </div>
          </div>
          
          <FormField
            control={form.control}
            name="specialRequests"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Special Requests</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Let us know if you have any special requests"
                    className="resize-none h-20"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </form>
      </Form>
    </div>
  );
}
