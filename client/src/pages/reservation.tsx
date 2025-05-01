import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { parse, format } from "date-fns";
import { TableWithStatus } from "@/lib/types";
import ReservationForm from "@/components/reservation/reservation-form";
import TableSelector from "@/components/reservation/table-selector";
import { useTables } from "@/hooks/use-tables";

export default function Reservation() {
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
  
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedTime, setSelectedTime] = useState("18:00"); // Default to 6:00 PM
  const [selectedTable, setSelectedTable] = useState<TableWithStatus | null>(null);
  
  // Get tables with reservation status
  const { 
    tables, 
    isLoading,
    setSelectedTable: setTableSelected
  } = useTables(selectedDate, selectedTime);
  
  // Handle table selection
  const handleTableSelect = (table: TableWithStatus) => {
    if (table.status === 'reserved') return;
    
    // Create a clone to avoid reference issues
    const tableClone = {...table};
    
    // Deselect if already selected
    if (selectedTable?.id === tableClone.id) {
      setSelectedTable(null);
      setTableSelected(null);
    } else {
      setSelectedTable(tableClone);
      setTableSelected(tableClone);
    }
  };
  
  // Format date for display
  const formattedDate = selectedDate ? 
    format(parse(selectedDate, 'yyyy-MM-dd', new Date()), 'MMMM d, yyyy') : 
    '';
  
  return (
    <div>
      {/* Hero Section */}
      <section className="bg-primary text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="font-heading text-5xl font-bold mb-4">Reserve Your Table</h1>
          <p className="max-w-2xl mx-auto text-lg">
            Choose your preferred date, time, and table for an unforgettable dining experience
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
              selectedTable={selectedTable}
              isLoading={isLoading}
              showReserveButton={false}
            />
            
            {/* Divider */}
            <div className="my-8 border-t border-gray-200"></div>
            
            {/* Table Selection - Full Width */}
            <TableSelector 
              tables={tables}
              selectedTable={selectedTable}
              onTableSelect={handleTableSelect}
              isLoading={isLoading}
              selectedDate={formattedDate}
              selectedTime={selectedTime}
            />
            
            {/* Action Buttons - Below Floor Plan */}
            <div className="mt-8 flex justify-center">
              <button
                className="bg-primary hover:bg-secondary text-white font-bold py-4 px-12 rounded-full text-lg shadow-lg transition-colors duration-300 disabled:opacity-70 disabled:cursor-not-allowed"
                disabled={isLoading || !selectedTable}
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
    </div>
  );
}
