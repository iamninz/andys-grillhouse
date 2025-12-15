import { useState, useEffect } from "react";
import { format, parse } from "date-fns";
import ReservationForm from "@/components/reservation/reservation-form";
import ReservationConfirmation from "@/components/reservation/reservation-confirmation";
import { useToast } from "@/hooks/use-toast";

const getDefaultTime = (date: string) => {
  return date.endsWith("-12-25") ? "11:00" : "17:00";
};

export default function Reservation() {
  const today = new Date().toISOString().split('T')[0];
  const { toast } = useToast();
  
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedTime, setSelectedTime] = useState(getDefaultTime(today));
  
  // Update time when date changes to/from December 25
  useEffect(() => {
    const isChristmas = selectedDate.endsWith("-12-25");
    const currentTimeIsChristmasSlot = selectedTime.startsWith("11") || selectedTime.startsWith("12") || selectedTime.startsWith("13") || selectedTime.startsWith("14") || selectedTime.startsWith("15") || selectedTime.startsWith("16");
    
    if (isChristmas && !currentTimeIsChristmasSlot) {
      setSelectedTime("11:00");
    } else if (!isChristmas && currentTimeIsChristmasSlot) {
      setSelectedTime("17:00");
    }
  }, [selectedDate]);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [confirmedReservation, setConfirmedReservation] = useState<any>(null);
  const [guestCount, setGuestCount] = useState(2);
  
  // Format date for display
  const formattedDate = selectedDate ? 
    format(parse(selectedDate, 'yyyy-MM-dd', new Date()), 'MMMM d, yyyy') : 
    '';
  
  // Update guest count from reservation form
  const handleGuestCountChange = (count: number) => {
    setGuestCount(count);
  };
  
  // Handle successful reservation
  const handleReservationSuccess = (reservation: any) => {
    setConfirmedReservation(reservation);
    setShowConfirmation(true);
  };

  // Close confirmation modal and reset form
  const handleCloseConfirmation = () => {
    setShowConfirmation(false);
    
    // Reset form to defaults
    setSelectedDate(today);
    setSelectedTime(getDefaultTime(today));
    setGuestCount(2);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-primary text-white mt-20 pt-28 pb-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="font-heading text-4xl md:text-5xl font-bold mb-4">
            Reserve Your Table
          </h1>
          <p className="text-xl mb-8 text-white/90">
            Book your dining experience at Andy's Grillhouse
          </p>

        </div>
      </section>

      {/* Reservation Form Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4 max-w-4xl">
          <ReservationForm 
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            selectedTime={selectedTime}
            setSelectedTime={setSelectedTime}
            selectedTables={[]} // Empty array since we're not using table selection
            totalCapacity={0} // Not needed without table selection
            isLoading={false}
            onReservationSuccess={handleReservationSuccess}
            onGuestCountChange={handleGuestCountChange}
          />
        </div>
      </section>

      {/* Confirmation Modal */}
      {showConfirmation && confirmedReservation && (
        <ReservationConfirmation 
          reservation={confirmedReservation}
          onClose={handleCloseConfirmation}
        />
      )}
    </div>
  );
}