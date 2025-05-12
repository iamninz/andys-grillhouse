import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { format, parse } from "date-fns";
import { motion } from "framer-motion";

interface ReservationConfirmationProps {
  reservation: {
    id: number;
    name: string;
    email: string;
    date: string;
    time: string;
    guests: number;
    tableName: string;
    tableZone?: string;
    specialRequests?: string | null;
    emailSent: boolean;
    totalCapacity?: number;
    selectedTables?: any[];
    additionalReservationIds?: number[];
  };
  onClose: () => void;
}

export default function ReservationConfirmation({
  reservation,
  onClose,
}: ReservationConfirmationProps) {
  // Format date for display
  const formattedDate = reservation.date ? 
    format(parse(reservation.date, 'yyyy-MM-dd', new Date()), 'MMMM d, yyyy') : 
    '';
    
  // Format time for display (convert 24h to 12h)
  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(":");
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? "PM" : "AM";
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  return (
    <motion.div 
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div 
        className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 md:p-8"
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
      >
        <div className="text-center mb-6">
          <div className="bg-[#7d0910]/10 inline-flex items-center justify-center w-16 h-16 rounded-full mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-[#7d0910]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-[#7d0910] mb-2">Reservation Confirmed!</h2>
          <p className="text-gray-700 font-medium">
            Thank you for choosing Andy's Grillhouse. Your reservation has been successfully booked.
          </p>
          
          {reservation.emailSent && (
            <div className="mt-3 text-sm text-green-600 font-medium flex items-center justify-center bg-green-50 py-2 px-3 rounded-md">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              Confirmation email sent to <span className="font-bold ml-1">{reservation.email}</span>
            </div>
          )}
        </div>
        
        <div className="bg-[#f3eed9] rounded-lg p-5 mb-6 border border-[#bc8379]/20 shadow-sm">
          <h3 className="font-bold text-[#7d0910] mb-3 text-lg">Reservation Details</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-700 font-medium">Reservation #:</span>
              <span className="font-bold text-gray-900">{reservation.id}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-700 font-medium">Name:</span>
              <span className="font-bold text-gray-900">{reservation.name}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-700 font-medium">Date:</span>
              <span className="font-bold text-gray-900">{formattedDate}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-700 font-medium">Time:</span>
              <span className="font-bold text-gray-900">{formatTime(reservation.time)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-700 font-medium">Guests:</span>
              <span className="font-bold text-gray-900">{reservation.guests} {reservation.guests === 1 ? 'person' : 'people'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-700 font-medium">
                {reservation.selectedTables && reservation.selectedTables.length > 1 
                  ? `Tables (${reservation.selectedTables.length}):` 
                  : "Table:"}
              </span>
              <span className="font-bold text-gray-900">{reservation.tableName}</span>
            </div>
            {reservation.tableZone && (
              <div className="flex justify-between items-center">
                <span className="text-gray-700 font-medium">Zone:</span>
                <span className="font-bold text-gray-900">{reservation.tableZone}</span>
              </div>
            )}
            {reservation.totalCapacity && (
              <div className="flex justify-between items-center">
                <span className="text-gray-700 font-medium">Table Capacity:</span>
                <span className="font-bold text-gray-900">{reservation.totalCapacity} seats</span>
              </div>
            )}
            {reservation.specialRequests && (
              <div className="block pt-3 mt-2 border-t border-[#bc8379]/30">
                <span className="text-gray-700 font-medium block mb-1">Special Requests:</span>
                <p className="italic text-gray-700 bg-white p-2 rounded">{reservation.specialRequests}</p>
              </div>
            )}
          </div>
        </div>
        
        <div className="text-sm text-gray-700 font-medium mb-6 bg-blue-50 p-3 rounded-md border border-blue-100 flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-500 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Need to modify or cancel? Please contact us at least 24 hours before your reservation.
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            variant="outline"
            className="flex-1 border-[#7d0910] text-[#7d0910] hover:bg-[#7d0910]/5"
            onClick={onClose}
          >
            Close
          </Button>
          <Link href="/">
            <Button
              className="w-full bg-[#7d0910] hover:bg-[#7d0910]/90 text-white font-medium"
            >
              Return to Homepage
            </Button>
          </Link>
        </div>
      </motion.div>
    </motion.div>
  );
}