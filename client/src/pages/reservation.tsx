import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { parse, format } from "date-fns";
import { TableWithStatus } from "@/lib/types";
import ReservationForm from "@/components/reservation/reservation-form";
import TableSelector from "@/components/reservation/table-selector";
import ReservationConfirmation from "@/components/reservation/reservation-confirmation";
import { useTables } from "@/hooks/use-tables";
import { useToast } from "@/hooks/use-toast";

export default function Reservation() {
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
  const { toast } = useToast();
  
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedTime, setSelectedTime] = useState("12:00"); // Default to 12:00 PM
  const [selectedTables, setSelectedTables] = useState<TableWithStatus[]>([]);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [confirmedReservation, setConfirmedReservation] = useState<any>(null);
  const [guestCount, setGuestCount] = useState(2); // Default to 2 guests
  
  // Get tables with reservation status
  const { 
    tables, 
    isLoading
  } = useTables(selectedDate, selectedTime);
  
  // Calculate total capacity of selected tables
  const totalSelectedCapacity = selectedTables.reduce((sum, table) => sum + table.capacity, 0);
  
  // Handle table selection
  const handleTableSelect = (table: TableWithStatus) => {
    if (table.status === 'reserved') return;
    
    // Create a clone to avoid reference issues
    const tableClone = {...table};
    
    // Check if table is already selected
    const isAlreadySelected = selectedTables.some(t => t.id === tableClone.id);
    
    if (isAlreadySelected) {
      // Remove from selection
      setSelectedTables(prev => prev.filter(t => t.id !== tableClone.id));
    } else {
      // Add to selection if we haven't reached capacity or if this would help reach capacity
      if (totalSelectedCapacity >= guestCount && selectedTables.length > 0) {
        // We already have enough capacity, show a toast to inform user
        toast({
          title: "Multiple tables selected",
          description: `You've selected tables with a total capacity of ${totalSelectedCapacity} for ${guestCount} guests. You can deselect tables if needed.`,
        });
      }
      
      // Add the new table to selection
      setSelectedTables(prev => [...prev, tableClone]);
    }
  };
  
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
    setSelectedTables([]);
    
    // Reset form to defaults
    setSelectedDate(today);
    setSelectedTime("12:00");
    setGuestCount(2);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-primary text-white mt-20 pt-28 pb-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="font-heading text-5xl font-bold mb-3">Reserve Your Table</h1>
          <p className="max-w-2xl mx-auto text-lg">
            Choose your preferred date, time, and tables for an unforgettable dining experience
          </p>
        </div>
      </section>
      
      {/* Reservation Section */}
      <section className="py-16 bg-neutral-light">
        <div className="container mx-auto px-4">
          <div className="bg-white rounded-xl shadow-xl p-6 md:p-8 max-w-7xl mx-auto">
            {/* Reservation Form - Full Width */}
            <ReservationForm 
              selectedDate={selectedDate}
              setSelectedDate={setSelectedDate}
              selectedTime={selectedTime}
              setSelectedTime={setSelectedTime}
              selectedTables={selectedTables}
              totalCapacity={totalSelectedCapacity}
              isLoading={isLoading}
              showReserveButton={false}
              onReservationSuccess={handleReservationSuccess}
              onGuestCountChange={handleGuestCountChange}
            />
            
            {/* Divider */}
            <div className="my-8 border-t border-gray-200"></div>
            
            {/* Table Selection - Full Width */}
            <TableSelector 
              tables={tables}
              selectedTables={selectedTables}
              onTableSelect={handleTableSelect}
              isLoading={isLoading}
              selectedDate={formattedDate}
              selectedTime={selectedTime}
              guestCount={guestCount}
              totalCapacity={totalSelectedCapacity}
            />
            
            {/* Action Buttons - Below Floor Plan */}
            <div className="mt-8 flex flex-col items-center">
              {/* Capacity Summary */}
              <div className="mb-4 text-center">
                <p className="text-sm font-medium">
                  Selected <span className="font-bold text-primary">{selectedTables.length}</span> table{selectedTables.length !== 1 ? 's' : ''} with 
                  <span className="font-bold text-primary"> {totalSelectedCapacity}</span> total capacity for 
                  <span className="font-bold text-primary"> {guestCount}</span> guest{guestCount !== 1 ? 's' : ''}
                </p>
                {totalSelectedCapacity < guestCount && selectedTables.length > 0 && (
                  <p className="text-xs text-red-600 mt-1">
                    The selected tables don't have enough capacity. Please select more tables.
                  </p>
                )}
              </div>
              
              <button
                className="bg-primary hover:bg-secondary text-white font-bold py-4 px-12 rounded-full text-lg shadow-lg transition-colors duration-300 disabled:opacity-70 disabled:cursor-not-allowed"
                disabled={isLoading || selectedTables.length === 0 || totalSelectedCapacity < guestCount}
                onClick={() => {
                  // Find the form element and submit it
                  document.querySelector('form')?.dispatchEvent(
                    new Event('submit', { cancelable: true, bubbles: true })
                  );
                }}
              >
                {isLoading ? "Processing..." : "Complete Reservation"}
              </button>
            </div>
          </div>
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
