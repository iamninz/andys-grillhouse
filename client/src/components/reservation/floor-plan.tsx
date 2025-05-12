import { TableWithStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import { ZoomIn, ZoomOut, Move } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ZONE_COLORS, TABLE_ZONES } from "@/lib/constants";

interface FloorPlanProps {
  tables: TableWithStatus[];
  selectedTables: TableWithStatus[];
  onTableSelect: (table: TableWithStatus) => void;
}

export default function FloorPlan({ 
  tables, 
  selectedTables, 
  onTableSelect 
}: FloorPlanProps) {
  // Find the maximum x coordinate of any table to ensure proper width
  const maxX = tables.length > 0 
    ? Math.max(...tables.map(table => table.x + (table.width || 0))) 
    : 0;
  
  // Calculate minimum content width to ensure all tables are visible
  // Add extra padding to ensure tables on the edge are fully visible
  const minContentWidth = maxX + 100; // Adding 100px for padding
  
  return (
    <div className="relative bg-gray-100 rounded-lg border border-gray-300 h-[500px]">
      <TransformWrapper
        initialScale={1}
        minScale={0.5}
        maxScale={2.5}
        centerOnInit
        limitToBounds={false}
        wheel={{ step: 0.1 }}
      >
        {({ zoomIn, zoomOut, resetTransform }) => (
          <>
            {/* Zoom controls */}
            <div className="absolute right-3 bottom-3 bg-white p-1 rounded-md shadow-md z-10 flex flex-col gap-1">
              <Button 
                variant="outline" 
                size="sm" 
                className="h-7 w-7 p-0" 
                onClick={() => zoomIn(0.1)}
              >
                <ZoomIn className="h-3 w-3" />
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                className="h-7 w-7 p-0" 
                onClick={() => zoomOut(0.1)}
              >
                <ZoomOut className="h-3 w-3" />
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                className="h-7 w-7 p-0" 
                onClick={() => resetTransform()}
              >
                <Move className="h-3 w-3" />
              </Button>
            </div>
            
            <TransformComponent 
              wrapperStyle={{ width: "100%", height: "100%" }}
              contentStyle={{ 
                width: "100%", 
                height: "100%",
                minWidth: `${minContentWidth}px` 
              }}
            >
              <div className="relative w-full h-full p-4">
                {/* Wall decorations */}
                <div className="absolute top-2 left-2 right-2 h-4 bg-primary/20 rounded flex items-center justify-around">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                </div>
                
                {/* Zone Labels */}
                {TABLE_ZONES.map(zone => {
                  // Find tables in this zone
                  const tablesInZone = tables.filter(t => t.zone === zone);
                  if (tablesInZone.length === 0) return null;
                  
                  // Calculate average position for the zone label
                  // Adjusting position for specific zones to avoid overlapping tables
                  const avgX = zone === "Front Dining Area" 
                    ? tablesInZone.reduce((sum, t) => sum + t.x, 0) / tablesInZone.length - 110 // Move label to the left of the Front Dining Area
                    : tablesInZone.reduce((sum, t) => sum + t.x, 0) / tablesInZone.length;
                  const avgY = tablesInZone.reduce((sum, t) => sum + t.y, 0) / tablesInZone.length - 40; // Increase vertical offset for all labels
                  
                  // Get the zone color class
                  const colorClass = ZONE_COLORS[zone as keyof typeof ZONE_COLORS] || "text-gray-700";
                  
                  return (
                    <div 
                      key={`zone-${zone}`}
                      className={cn(
                        "absolute px-3 py-1 rounded-md bg-white z-10",
                        "text-xs font-bold shadow-md pointer-events-none border",
                        colorClass
                      )}
                      style={{
                        left: `${avgX}px`,
                        top: `${avgY}px`,
                        transform: 'translate(-50%, -50%)'
                      }}
                    >
                      {zone}
                    </div>
                  );
                })}
                
                {/* Tables */}
                {tables.map((table) => {
                  // Determine zone-based color
                  const zone = table.zone || TABLE_ZONES[0];
                  
                  // Check if this table is in the selectedTables array
                  const isSelected = selectedTables.some(selected => selected.id === table.id);
                  
                  // Determine status color
                  let bgColor;
                  if (isSelected) {
                    bgColor = "#9333EA"; // Purple (distinct from all zone colors)
                  } else if (table.status === "reserved") {
                    bgColor = "#F44336"; // Alert red
                  } else {
                    // Use zone-based colors when available
                    bgColor = zone === "Bar" ? "#D97706" // amber-600 
                      : zone === "Front Dining Area" ? "#059669" // emerald-600
                      : zone === "Outside" ? "#0284C7" // sky-600
                      : "#4CAF50"; // Default green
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
                        boxShadow: isSelected ? '0 0 0 3px #9333EA, 0 2px 4px rgba(0,0,0,0.2)' : '0 2px 4px rgba(0,0,0,0.2)',
                        transform: isSelected ? 'scale(1.05)' : 'scale(1)',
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
            </TransformComponent>
          </>
        )}
      </TransformWrapper>
    </div>
  );
}
