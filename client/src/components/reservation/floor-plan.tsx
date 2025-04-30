import { TableWithStatus } from "@/lib/types";

interface FloorPlanProps {
  tables: TableWithStatus[];
  selectedTable: TableWithStatus | null;
  onTableSelect: (table: TableWithStatus) => void;
}

export default function FloorPlan({ 
  tables, 
  selectedTable, 
  onTableSelect 
}: FloorPlanProps) {
  return (
    <div className="relative bg-gray-100 p-4 rounded-lg border border-gray-300 h-[400px]">
      {/* Wall decorations */}
      <div className="absolute top-2 left-2 right-2 h-4 bg-primary/20 rounded flex items-center justify-around">
        <div className="w-2 h-2 bg-primary rounded-full"></div>
        <div className="w-2 h-2 bg-primary rounded-full"></div>
        <div className="w-2 h-2 bg-primary rounded-full"></div>
      </div>
      
      {/* Bar area */}
      <div className="absolute top-12 right-8 w-24 h-12 bg-primary/30 rounded-sm flex items-center justify-center">
        <span className="text-xs text-primary font-bold">BAR</span>
      </div>
      
      {/* Tables */}
      {tables.map((table) => {
        // Determine status color
        let bgColor;
        if (selectedTable?.id === table.id) {
          bgColor = "bg-accent";
        } else if (table.status === "reserved") {
          bgColor = "bg-alert";
        } else {
          bgColor = "bg-success";
        }
        
        // Determine shape class
        const shapeClass = table.shape === "circle" ? "rounded-full" : "rounded-md";
        
        return (
          <div
            key={table.id}
            className={`table-indicator ${table.status === "reserved" ? "reserved" : "available"} ${
              selectedTable?.id === table.id ? "selected" : ""
            } ${bgColor} ${shapeClass} flex items-center justify-center absolute`}
            style={{
              top: `${table.y}px`,
              left: `${table.x}px`,
              width: `${table.width}px`,
              height: `${table.height}px`,
            }}
            onClick={() => onTableSelect(table)}
          >
            <span className="text-white font-bold">{table.name}</span>
          </div>
        );
      })}
    </div>
  );
}
