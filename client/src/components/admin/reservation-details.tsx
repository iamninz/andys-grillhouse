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
        <CardHeader className="border-b">
          <CardTitle className="font-heading text-[#7d0910]">Reservation Details</CardTitle>
        </CardHeader>
        <CardContent className="text-center py-8">
          <p className="text-gray-700">Select a reservation to view details</p>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle className="font-heading text-[#7d0910]">Reservation Details</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <div className="space-y-4">
            <h3 className="font-semibold text-lg text-[#7d0910]">{reservation.name}</h3>
            
            <div className="grid grid-cols-2 gap-3 text-sm bg-[#f3eed9]/30 p-3 rounded-md border border-[#bc8379]/20">
              <div className="font-medium text-gray-700">Date:</div>
              <div className="font-bold text-gray-900">{formatDate(reservation.date)}</div>
              
              <div className="font-medium text-gray-700">Time:</div>
              <div className="font-bold text-gray-900">{formatTime(reservation.time)}</div>
              
              <div className="font-medium text-gray-700">Guests:</div>
              <div className="font-bold text-gray-900">{reservation.guests}</div>
              
              <div className="font-medium text-gray-700">Table:</div>
              <div className="font-bold text-gray-900">{reservation.tableName || `Table ${reservation.tableId}`}</div>
              
              <div className="font-medium text-gray-700">Phone:</div>
              <div className="font-bold text-gray-900">{reservation.phone}</div>
              
              <div className="font-medium text-gray-700">Email:</div>
              <div className="font-bold text-gray-900 truncate">{reservation.email}</div>
            </div>
          </div>
          
          {reservation.specialRequests && (
            <div className="space-y-2">
              <h4 className="font-medium text-[#7d0910]">Special Requests:</h4>
              <p className="text-sm text-gray-700 bg-white p-3 rounded-md border border-gray-200">
                {reservation.specialRequests}
              </p>
            </div>
          )}
          
          <div className="space-y-2">
            <h4 className="font-medium text-[#7d0910]">Status:</h4>
            <Select
              value={status}
              onValueChange={handleStatusChange}
              disabled={updateReservation.isPending}
            >
              <SelectTrigger className="border-gray-300 focus:ring-[#7d0910] focus:border-[#7d0910]">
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
