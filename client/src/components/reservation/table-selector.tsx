import { TableWithStatus } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import FloorPlan from "./floor-plan";

interface TableSelectorProps {
  tables: TableWithStatus[];
  selectedTables: TableWithStatus[];
  onTableSelect: (table: TableWithStatus) => void;
  isLoading: boolean;
  selectedDate: string;
  selectedTime: string;
  guestCount: number;
  totalCapacity: number;
}

export default function TableSelector({
  tables,
  selectedTables,
  onTableSelect,
  isLoading,
  selectedDate,
  selectedTime,
  guestCount,
  totalCapacity
}: TableSelectorProps) {
  // Convert 24h time to 12h time for display
  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(":");
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? "PM" : "AM";
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };
  
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h3 className="font-heading text-2xl font-bold">Floor Plan</h3>
        <div className="bg-white rounded-lg p-2 border">
          <p className="text-sm font-medium">
            Showing tables for: <span className="font-bold text-primary">{selectedDate} at {formatTime(selectedTime)}</span>
          </p>
        </div>
      </div>
      
      {/* Reservation Instructions */}
      <div className="mb-6 bg-blue-50 border-l-4 border-blue-400 p-4 rounded-md">
        <h4 className="text-lg font-medium text-blue-900 mb-1">Multiple Table Selection</h4>
        <p className="text-blue-800 text-sm">
          You can select multiple tables to accommodate {guestCount} guests. 
          Click on available tables to select or deselect them. 
          The total capacity of your selected tables should be at least {guestCount}.
        </p>
      </div>
      
      {/* Floor Plan */}
      {isLoading ? (
        <Skeleton className="w-full h-[500px] rounded-lg" />
      ) : (
        <FloorPlan 
          tables={tables} 
          selectedTables={selectedTables} 
          onTableSelect={onTableSelect} 
        />
      )}
      
      {/* Zone Legend */}
      <div className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2">
        <div className="flex items-center">
          <div className="w-4 h-4 rounded-full bg-amber-600 mr-2"></div>
          <span className="text-sm text-amber-800 font-medium">Bar Area</span>
        </div>
        <div className="flex items-center">
          <div className="w-4 h-4 rounded-full bg-emerald-600 mr-2"></div>
          <span className="text-sm text-emerald-800 font-medium">Front Dining Area</span>
        </div>
        <div className="flex items-center">
          <div className="w-4 h-4 rounded-full bg-sky-600 mr-2"></div>
          <span className="text-sm text-sky-800 font-medium">Outside</span>
        </div>
        <div className="flex items-center">
          <div className="w-4 h-4 rounded-full bg-red-500 mr-2"></div>
          <span className="text-sm text-red-700 font-medium">Reserved</span>
        </div>
        <div className="flex items-center">
          <div className="w-4 h-4 rounded-full bg-purple-600 mr-2"></div>
          <span className="text-sm text-purple-800 font-medium">Selected</span>
        </div>
      </div>
      
      {/* Selected Tables List */}
      {selectedTables.length > 0 && (
        <div className="mt-6 bg-gray-50 border rounded-md p-4">
          <h4 className="font-medium mb-2 text-sm">Selected Tables:</h4>
          <div className="flex flex-wrap gap-2">
            {selectedTables.map(table => (
              <div 
                key={table.id}
                className="bg-purple-100 border border-purple-300 px-3 py-1 rounded-full text-xs flex items-center"
              >
                <span className="font-medium mr-1">{table.name}</span>
                <span className="text-gray-500">({table.capacity} seats)</span>
              </div>
            ))}
          </div>
        </div>
      )}
      
      <p className="mt-4 text-center text-sm text-neutral-dark">
        {selectedTables.length === 0 
          ? "Select available tables by clicking on them in the floor plan above."
          : "Click on selected tables to deselect them if needed."}
      </p>
    </div>
  );
}
