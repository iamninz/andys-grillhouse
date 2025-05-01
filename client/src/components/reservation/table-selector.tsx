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
      <h3 className="font-heading text-2xl font-bold mb-6">Table Selection</h3>
      
      {/* Date and Time Info */}
      <div className="mb-4">
        <p className="text-sm font-medium text-neutral-dark">
          Showing available tables for:
        </p>
        <p className="font-bold text-primary">
          {selectedDate} at {formatTime(selectedTime)}
        </p>
      </div>
      
      {/* Table Legend */}
      <div className="flex flex-wrap items-center mb-4 gap-4">
        <div className="flex items-center">
          <div className="w-4 h-4 bg-success rounded-full mr-2"></div>
          <span className="text-sm">Available</span>
        </div>
        <div className="flex items-center">
          <div className="w-4 h-4 bg-alert rounded-full mr-2"></div>
          <span className="text-sm">Reserved</span>
        </div>
        <div className="flex items-center">
          <div className="w-4 h-4 bg-accent rounded-full mr-2"></div>
          <span className="text-sm">Selected</span>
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
    </div>
  );
}
