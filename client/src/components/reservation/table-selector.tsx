import { TableWithStatus } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import FloorPlan from "./floor-plan";

interface TableSelectorProps {
  tables: TableWithStatus[];
  selectedTable: TableWithStatus | null;
  onTableSelect: (table: TableWithStatus) => void;
  isLoading: boolean;
  selectedDate: string;
  selectedTime: string;
}

export default function TableSelector({
  tables,
  selectedTable,
  onTableSelect,
  isLoading,
  selectedDate,
  selectedTime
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
          <p className="text-sm font-medium text-neutral-dark">
            Showing tables for: <span className="font-bold text-primary">{selectedDate} at {formatTime(selectedTime)}</span>
          </p>
        </div>
      </div>
      
      {/* Floor Plan */}
      {isLoading ? (
        <Skeleton className="w-full h-[500px] rounded-lg" />
      ) : (
        <FloorPlan 
          tables={tables} 
          selectedTable={selectedTable} 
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
      </div>
      
      <p className="mt-4 text-center text-sm text-neutral-dark">
        Select an available table by clicking on it in the floor plan above.
      </p>
    </div>
  );
}
