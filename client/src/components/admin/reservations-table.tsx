import { ReservationWithTable, StatusColors } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { RESERVATION_STATUS } from "@/lib/constants";
import { Edit, Trash2 } from "lucide-react";
import { format } from "date-fns";

interface ReservationsTableProps {
  reservations: ReservationWithTable[];
  isLoading: boolean;
  selectedReservation: ReservationWithTable | null;
  setSelectedReservation: (reservation: ReservationWithTable | null) => void;
  deleteReservation: {
    mutateAsync: (id: number) => Promise<any>;
    isPending: boolean;
  };
}

export default function ReservationsTable({
  reservations,
  isLoading,
  selectedReservation,
  setSelectedReservation,
  deleteReservation
}: ReservationsTableProps) {
  // Handle row selection
  const handleSelectReservation = (reservation: ReservationWithTable) => {
    if (selectedReservation?.id === reservation.id) {
      setSelectedReservation(null);
    } else {
      setSelectedReservation(reservation);
    }
  };
  
  // Handle delete
  const handleDelete = async (id: number, event: React.MouseEvent) => {
    event.stopPropagation();
    
    if (confirm("Are you sure you want to delete this reservation?")) {
      try {
        await deleteReservation.mutateAsync(id);
        if (selectedReservation?.id === id) {
          setSelectedReservation(null);
        }
      } catch (error) {
        console.error("Failed to delete reservation:", error);
      }
    }
  };
  
  // Format date for display
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return format(date, 'MMM d, yyyy');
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
  
  // Sort reservations by date, time, and status
  const sortedReservations = [...reservations].sort((a, b) => {
    // First check for the date
    const dateCompare = a.date.localeCompare(b.date);
    if (dateCompare !== 0) {
      return dateCompare;
    }
    
    // If same date, check status (seated first, then confirmed, then pending)
    const statusOrder = {
      seated: 0,
      confirmed: 1,
      pending: 2,
      completed: 3,
      cancelled: 4
    };
    
    const statusA = statusOrder[a.status as keyof typeof statusOrder] || 99;
    const statusB = statusOrder[b.status as keyof typeof statusOrder] || 99;
    
    if (statusA !== statusB) {
      return statusA - statusB;
    }
    
    // If same status, sort by time
    return a.time.localeCompare(b.time);
  });
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2">Loading reservations...</p>
        </div>
      </div>
    );
  }

  if (sortedReservations.length === 0) {
    return (
      <div className="bg-white rounded-lg p-8 text-center border border-gray-200">
        <h3 className="font-heading text-xl font-bold mb-2 text-[#7d0910]">No Reservations</h3>
        <p className="text-gray-700 mb-4">There are no reservations for this date.</p>
      </div>
    );
  }
  
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full bg-white rounded-lg overflow-hidden border border-gray-200 shadow-sm">
        <thead className="bg-primary text-white">
          <tr>
            <th className="py-3 px-4 text-left font-medium">Date</th>
            <th className="py-3 px-4 text-left font-medium">Time</th>
            <th className="py-3 px-4 text-left font-medium">Name</th>
            <th className="py-3 px-4 text-left font-medium">Guests</th>
            <th className="py-3 px-4 text-left font-medium">Table</th>
            <th className="py-3 px-4 text-left font-medium">Status</th>
            <th className="py-3 px-4 text-left font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {sortedReservations.map((reservation) => (
            <tr 
              key={reservation.id} 
              className={`border-b border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors text-gray-900 ${
                selectedReservation?.id === reservation.id ? 'bg-[#f3eed9]/50' : ''
              }`}
              onClick={() => handleSelectReservation(reservation)}
            >
              <td className="py-3 px-4">{formatDate(reservation.date)}</td>
              <td className="py-3 px-4">{formatTime(reservation.time)}</td>
              <td className="py-3 px-4">{reservation.name}</td>
              <td className="py-3 px-4">{reservation.guests}</td>
              <td className="py-3 px-4">{reservation.tableName || `Table ${reservation.tableId}`}</td>
              <td className="py-3 px-4">
                <span className={`px-2 py-1 ${StatusColors[reservation.status as keyof typeof StatusColors]} rounded-full text-xs`}>
                  {reservation.status.charAt(0).toUpperCase() + reservation.status.slice(1)}
                </span>
              </td>
              <td className="py-3 px-4">
                <div className="flex space-x-2">
                  <Button 
                    variant="ghost" 
                    size="icon"
                    className="text-primary hover:text-secondary"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectReservation(reservation);
                    }}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon"
                    className="text-alert hover:text-red-700"
                    onClick={(e) => handleDelete(reservation.id, e)}
                    disabled={deleteReservation.isPending}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
