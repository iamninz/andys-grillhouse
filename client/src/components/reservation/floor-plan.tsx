import { TableWithStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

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
          bgColor = "#FF9800"; // Accent orange
        } else if (table.status === "reserved") {
          bgColor = "#F44336"; // Alert red
        } else {
          bgColor = "#4CAF50"; // Success green
        }
        
        // Determine shape class
        const shapeClass = table.shape === "circle" ? "rounded-full" : "rounded-md";
        
        // Determine interactivity
        const isInteractive = table.status !== "reserved";
        const cursorClass = isInteractive ? "cursor-pointer" : "cursor-not-allowed";
        
        return (
          <div
            key={table.id}
            className={`${cursorClass} ${shapeClass} flex items-center justify-center absolute shadow-md transition-all duration-200`}
            style={{
              top: `${table.y}px`,
              left: `${table.x}px`,
              width: `${table.width}px`,
              height: `${table.height}px`,
              background: bgColor,
              border: '1px solid rgba(0,0,0,0.1)',
              boxShadow: selectedTable?.id === table.id ? '0 0 0 3px #FFB300, 0 2px 4px rgba(0,0,0,0.2)' : '0 2px 4px rgba(0,0,0,0.2)',
              transform: selectedTable?.id === table.id ? 'scale(1.05)' : 'scale(1)',
              opacity: table.status === "reserved" ? 0.7 : 1
            }}
            onClick={() => isInteractive && onTableSelect(table)}
          >
            <div className="text-white text-center">
              <span className="font-bold">{table.name}</span>
              {(table.width > 100 || table.height > 100) && 
                <div className="text-xs mt-1">({table.capacity} seats)</div>
              }
            </div>
          </div>
        );
      })}
    </div>
  );
}
