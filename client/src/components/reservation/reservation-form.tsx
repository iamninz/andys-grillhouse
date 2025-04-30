import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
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
  selectedTable: TableWithStatus | null;
  isLoading: boolean;
}

export default function ReservationForm({
  selectedDate,
  setSelectedDate,
  selectedTime,
  setSelectedTime,
  selectedTable,
  isLoading,
}: ReservationFormProps) {
  const { toast } = useToast();
  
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
      tableId: selectedTable?.id || 0,
    },
  });
  
  // Create reservation mutation
  const createReservation = useMutation({
    mutationFn: async (data: ReservationFormValues) => {
      const response = await apiRequest("POST", "/api/reservations", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Reservation Confirmed",
        description: "Your table has been reserved successfully!",
      });
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Reservation Failed",
        description: error.message || "There was an error making your reservation. Please try again.",
        variant: "destructive",
      });
    },
  });
  
  // Update form when date, time or table changes
  useEffect(() => {
    form.setValue("date", selectedDate);
    form.setValue("time", selectedTime);
    form.setValue("tableId", selectedTable?.id || 0);
  }, [selectedDate, selectedTime, selectedTable, form]);
  
  // Handle form submission
  const onSubmit = (data: ReservationFormValues) => {
    if (!selectedTable) {
      toast({
        title: "Table Selection Required",
        description: "Please select a table from the floor plan.",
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
      <h3 className="font-heading text-2xl font-bold mb-6">Reservation Details</h3>
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                    onValueChange={(value) => field.onChange(parseInt(value))}
                    defaultValue={field.value.toString()}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select number of guests" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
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
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                      onChange={(e) => {
                        field.onChange(e);
                        setSelectedDate(e.target.value);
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
                    className="resize-none"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <div>
            <p className="text-sm text-neutral-dark mb-2">
              Selected Table: <span className="font-bold">
                {selectedTable ? selectedTable.name : "None"}
              </span>
            </p>
            <p className="text-xs text-neutral-dark italic">
              Please select your preferred table from the floor plan.
            </p>
          </div>
          
          <Button
            type="submit"
            className="w-full bg-primary hover:bg-secondary text-white font-bold"
            disabled={isLoading || createReservation.isPending}
          >
            {createReservation.isPending ? "Processing..." : "Complete Reservation"}
          </Button>
          
          <p className="mt-2 text-xs text-center text-neutral-dark">
            By reserving a table, you agree to our reservation policy.
          </p>
        </form>
      </Form>
    </div>
  );
}
