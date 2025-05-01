import React, { useState } from "react";
import { TableWithStatus } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { AlertCircle } from "lucide-react";
import { ZONE_COLORS, TABLE_ZONES } from "@/lib/constants";

// Simple click-to-place implementation instead of dragging
interface ClickableFloorPlanProps {
  tables: TableWithStatus[];
  selectedTable: TableWithStatus | null;
  draggedTable: number | null;
  onTableClick: (table: TableWithStatus) => void;
  onTableDragStart: (id: number) => void;
  onTableDragEnd: () => void;
  onTableDrop: (id: number, x: number, y: number) => void;
  updateTablePosition: (id: number, x: number, y: number) => void;
  isLoading: boolean;
}

export default function ClickableFloorPlan({
  tables,
  selectedTable,
  draggedTable,
  onTableClick,
  onTableDragStart,
  onTableDragEnd,
  onTableDrop,
  updateTablePosition,
  isLoading
}: ClickableFloorPlanProps) {
  const [moveMode, setMoveMode] = useState(false);
  
  // Handle selecting a table
  const handleTableSelect = (e: React.MouseEvent, table: TableWithStatus) => {
    e.stopPropagation();
    
    // Create a deep clone to prevent reference issues
    const tableClone = JSON.parse(JSON.stringify(table));
    onTableClick(tableClone);
  };
  
  // Handle click on floor plan to place selected table
  const handleFloorPlanClick = (e: React.MouseEvent) => {
    // Only act if we have a selected table and we're in move mode
    if (!selectedTable || !moveMode) return;
    
    // Get click coordinates relative to the floor plan
    const floorPlan = e.currentTarget as HTMLDivElement;
    const rect = floorPlan.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Adjust for table center
    const tableWidth = selectedTable.width || 60;
    const tableHeight = selectedTable.height || 60;
    const adjustedX = x - (tableWidth / 2);
    const adjustedY = y - (tableHeight / 2);
    
    // Update position
    updateTablePosition(selectedTable.id, adjustedX, adjustedY);
    onTableDrop(selectedTable.id, adjustedX, adjustedY);
    
    // Turn off move mode after placing
    setMoveMode(false);
  };
  
  // Toggle move mode for the selected table
  const toggleMoveMode = () => {
    setMoveMode(!moveMode);
  };
  
  if (isLoading) {
    return <Skeleton className="w-full h-[400px] rounded-lg" />;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          {selectedTable && (
            <button 
              onClick={toggleMoveMode}
              className={cn(
                "px-3 py-1 text-sm rounded-md transition-colors",
                moveMode 
                  ? "bg-amber-500 text-white hover:bg-amber-600" 
                  : "bg-slate-200 hover:bg-slate-300"
              )}
            >
              {moveMode ? "Placing Table - Click to Position" : "Select Position"}
            </button>
          )}
        </div>
        
        {moveMode && (
          <div className="flex items-center text-amber-600 bg-amber-50 px-3 py-1 rounded text-sm">
            <AlertCircle className="h-4 w-4 mr-2" />
            Click anywhere on the floor plan to place the selected table
          </div>
        )}
      </div>
      
      <div 
        onClick={handleFloorPlanClick}
        className={cn(
          "relative bg-gray-100 p-4 rounded-lg border border-gray-300 h-[400px] overflow-hidden",
          moveMode && "cursor-crosshair"
        )}
      >
        {/* Wall decorations */}
        <div className="absolute top-2 left-2 right-2 h-4 bg-primary/20 rounded flex items-center justify-around">
          <div className="w-2 h-2 bg-primary rounded-full"></div>
          <div className="w-2 h-2 bg-primary rounded-full"></div>
          <div className="w-2 h-2 bg-primary rounded-full"></div>
        </div>
        
        {/* Zone Labels - z-10 to appear over tables */}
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
          let bgColor;
          
          if (selectedTable?.id === table.id) {
            bgColor = "#9333EA"; // Purple (distinct from all zone colors)
          } else {
            // Use zone-based colors when available
            bgColor = zone === "Bar" ? "#D97706" // amber-600 
              : zone === "Front Dining Area" ? "#059669" // emerald-600
              : zone === "Outside" ? "#0284C7" // sky-600
              : "#4CAF50"; // Default green
          }
          
          let textColor = "text-white";
          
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
                selectedTable?.id === table.id && "ring-2 ring-purple-600"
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
        
        {/* Placement hint */}
        {moveMode && selectedTable && (
          <div className="absolute inset-0 bg-yellow-500/10 flex items-center justify-center pointer-events-none">
            <div className="text-yellow-800 bg-yellow-100 px-4 py-2 rounded-full shadow-md">
              Click to place table {selectedTable.name}
            </div>
          </div>
        )}
      </div>
      
      <div className="text-sm text-neutral-dark">
        <p>
          Select a table by clicking on it, then click "Select Position" to move it.
          Click anywhere on the floor plan to place the table at that position.
        </p>
      </div>
    </div>
  );
}