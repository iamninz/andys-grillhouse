import React from "react";
import { TableWithStatus } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

// Improved floor plan with arrow controls
interface ImprovedFloorPlanProps {
  tables: TableWithStatus[];
  selectedTable: TableWithStatus | null;
  onTableClick: (table: TableWithStatus) => void;
  onTableMove: (id: number, direction: 'up' | 'down' | 'left' | 'right') => void;
  isLoading: boolean;
}

export default function ImprovedFloorPlan({
  tables,
  selectedTable,
  onTableClick,
  onTableMove,
  isLoading
}: ImprovedFloorPlanProps) {
  // Handle table selection with deep cloning
  const handleTableSelect = (e: React.MouseEvent, table: TableWithStatus) => {
    e.stopPropagation();
    // Create a deep clone to prevent reference issues
    const tableClone = JSON.parse(JSON.stringify(table));
    onTableClick(tableClone);
  };
  
  if (isLoading) {
    return <Skeleton className="w-full h-[400px] rounded-lg" />;
  }

  return (
    <div className="relative space-y-4">
      {/* Floor plan area */}
      <div 
        className="relative bg-gray-100 p-4 rounded-lg border border-gray-300 h-[400px] overflow-hidden"
      >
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
          let bgColor = "#4CAF50"; // Success green
          let textColor = "text-white";
          
          if (selectedTable?.id === table.id) {
            bgColor = "#FF9800"; // Accent orange
            textColor = "text-white";
          }
          
          // Determine shape class
          const shape = table.shape || "circle";
          const shapeClass = shape === "circle" ? "rounded-full" : "rounded-md";
          
          return (
            <div
              key={table.id}
              onClick={(e) => handleTableSelect(e, table)}
              className={cn(
                "cursor-pointer",
                textColor,
                shapeClass,
                "flex items-center justify-center absolute",
                "transition-all select-none",
                selectedTable?.id === table.id && "ring-2 ring-amber-500"
              )}
              style={{
                top: `${table.y}px`,
                left: `${table.x}px`,
                width: `${table.width || 60}px`,
                height: `${table.height || 60}px`,
                background: bgColor,
                boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                border: '1px solid rgba(0,0,0,0.1)',
              }}
            >
              <span className="font-bold">{table.name}</span>
            </div>
          );
        })}
      </div>
      
      {/* Controls Panel */}
      {selectedTable && (
        <div className="bg-white rounded-md border p-4">
          <h3 className="font-bold text-lg mb-2">
            Table Controls: {selectedTable.name}
          </h3>
          
          <div className="grid grid-cols-3 gap-2 max-w-[200px] mx-auto">
            <div className="col-start-2">
              <Button 
                variant="secondary" 
                size="sm"
                onClick={() => onTableMove(selectedTable.id, 'up')}
                className="w-full"
              >
                Up
              </Button>
            </div>
            
            <div className="col-start-1 row-start-2">
              <Button 
                variant="secondary" 
                size="sm"
                onClick={() => onTableMove(selectedTable.id, 'left')}
                className="w-full"
              >
                Left
              </Button>
            </div>
            
            <div className="col-start-3 row-start-2">
              <Button 
                variant="secondary" 
                size="sm"
                onClick={() => onTableMove(selectedTable.id, 'right')}
                className="w-full"
              >
                Right
              </Button>
            </div>
            
            <div className="col-start-2 row-start-3">
              <Button 
                variant="secondary" 
                size="sm"
                onClick={() => onTableMove(selectedTable.id, 'down')}
                className="w-full"
              >
                Down
              </Button>
            </div>
          </div>
          
          <div className="mt-3 text-xs text-muted-foreground text-center">
            Table position: X: {selectedTable.x}px, Y: {selectedTable.y}px
          </div>
        </div>
      )}
    </div>
  );
}