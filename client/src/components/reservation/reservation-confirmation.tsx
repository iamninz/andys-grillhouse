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
    specialRequests?: string | null;
    emailSent: boolean;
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
          <div className="bg-primary/10 inline-flex items-center justify-center w-16 h-16 rounded-full mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Reservation Confirmed!</h2>
          <p className="text-neutral-dark">
            Thank you for choosing Andy's Grillhouse. Your reservation has been successfully booked.
          </p>
          
          {reservation.emailSent && (
            <div className="mt-2 text-sm text-success flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              Confirmation email sent to {reservation.email}
            </div>
          )}
        </div>
        
        <div className="bg-neutral-50 rounded-lg p-4 mb-6">
          <h3 className="font-medium text-gray-900 mb-2">Reservation Details</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-neutral-dark">Reservation #:</span>
              <span className="font-medium">{reservation.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-dark">Name:</span>
              <span className="font-medium">{reservation.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-dark">Date:</span>
              <span className="font-medium">{formattedDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-dark">Time:</span>
              <span className="font-medium">{formatTime(reservation.time)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-dark">Guests:</span>
              <span className="font-medium">{reservation.guests} {reservation.guests === 1 ? 'person' : 'people'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-dark">Table:</span>
              <span className="font-medium">{reservation.tableName}</span>
            </div>
            {reservation.specialRequests && (
              <div className="block pt-1 border-t">
                <span className="text-neutral-dark block mb-1">Special Requests:</span>
                <p className="italic text-neutral-dark">{reservation.specialRequests}</p>
              </div>
            )}
          </div>
        </div>
        
        <div className="text-xs text-neutral-dark mb-6">
          Need to modify or cancel? Please contact us at least 24 hours before your reservation.
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            variant="outline"
            className="flex-1"
            onClick={onClose}
          >
            Close
          </Button>
          <Link href="/">
            <Button
              className="w-full bg-primary hover:bg-secondary"
            >
              Return to Homepage
            </Button>
          </Link>
        </div>
      </motion.div>
    </motion.div>
  );
}