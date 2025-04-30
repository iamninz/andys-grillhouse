import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format } from "date-fns";
import { ReservationWithTable } from "@/lib/types";
import { RESERVATION_STATUS } from "@/lib/constants";
import { useToast } from "@/hooks/use-toast";
import { Trash2 } from "lucide-react";

interface ReservationDetailsProps {
  reservation: ReservationWithTable | null;
  updateReservation: {
    mutateAsync: (data: { id: number; data: any }) => Promise<any>;
    isPending: boolean;
  };
}

export default function ReservationDetails({
  reservation,
  updateReservation
}: ReservationDetailsProps) {
  const { toast } = useToast();
  const [status, setStatus] = useState<string>("");
  
  // Reset status when reservation changes
  if (reservation && status !== reservation.status) {
    setStatus(reservation.status);
  }
  
  // Format date for display
  const formatDate = (dateString: string) => {
    try {
      return format(new Date(`${dateString}T00:00:00`), 'MMMM d, yyyy');
    } catch (e) {
      return dateString;
    }
  };
  
  // Format time from 24h to 12h
  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(":");
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? "PM" : "AM";
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };
  
  // Handle status change
  const handleStatusChange = async (newStatus: string) => {
    if (!reservation) return;
    
    setStatus(newStatus);
    
    try {
      await updateReservation.mutateAsync({
        id: reservation.id,
        data: { status: newStatus }
      });
      
      toast({
        title: "Status Updated",
        description: `Reservation status changed to ${newStatus}.`,
      });
    } catch (error) {
      toast({
        title: "Update Failed",
        description: "There was a problem updating the reservation status.",
        variant: "destructive"
      });
      
      // Reset status on error
      setStatus(reservation.status);
    }
  };
  
  if (!reservation) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="font-heading">Reservation Details</CardTitle>
        </CardHeader>
        <CardContent className="text-center py-8">
          <p className="text-neutral-dark">Select a reservation to view details</p>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-heading">Reservation Details</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <div className="space-y-2">
            <h3 className="font-semibold text-lg">{reservation.name}</h3>
            
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="text-neutral-dark">Date:</div>
              <div>{formatDate(reservation.date)}</div>
              
              <div className="text-neutral-dark">Time:</div>
              <div>{formatTime(reservation.time)}</div>
              
              <div className="text-neutral-dark">Guests:</div>
              <div>{reservation.guests}</div>
              
              <div className="text-neutral-dark">Table:</div>
              <div>{reservation.tableName || `Table ${reservation.tableId}`}</div>
              
              <div className="text-neutral-dark">Phone:</div>
              <div>{reservation.phone}</div>
              
              <div className="text-neutral-dark">Email:</div>
              <div className="truncate">{reservation.email}</div>
            </div>
          </div>
          
          {reservation.specialRequests && (
            <div className="space-y-2">
              <h4 className="font-medium">Special Requests:</h4>
              <p className="text-sm bg-gray-50 p-3 rounded-md">
                {reservation.specialRequests}
              </p>
            </div>
          )}
          
          <div className="space-y-2">
            <h4 className="font-medium">Status:</h4>
            <Select
              value={status}
              onValueChange={handleStatusChange}
              disabled={updateReservation.isPending}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={RESERVATION_STATUS.PENDING}>Pending</SelectItem>
                <SelectItem value={RESERVATION_STATUS.CONFIRMED}>Confirmed</SelectItem>
                <SelectItem value={RESERVATION_STATUS.SEATED}>Seated</SelectItem>
                <SelectItem value={RESERVATION_STATUS.COMPLETED}>Completed</SelectItem>
                <SelectItem value={RESERVATION_STATUS.CANCELLED}>Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
