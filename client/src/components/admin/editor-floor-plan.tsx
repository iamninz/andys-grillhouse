import React, { useRef } from "react";
import { TableWithStatus } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import Draggable from "react-draggable";

interface EditorFloorPlanProps {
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

export default function EditorFloorPlan({
  tables,
  selectedTable,
  draggedTable,
  onTableClick,
  onTableDragStart,
  onTableDragEnd,
  onTableDrop,
  updateTablePosition,
  isLoading
}: EditorFloorPlanProps) {
  const floorPlanRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef(false);
  
  // Handle table selection
  const handleTableClick = (table: TableWithStatus) => {
    // Only trigger selection if we haven't dragged
    if (!dragStartRef.current) {
      onTableClick(table);
    }
    
    // Reset drag flag
    dragStartRef.current = false;
  };
  
  const handleDragStart = (id: number) => {
    dragStartRef.current = true;
    onTableDragStart(id);
  };
  
  const handleDragStop = (id: number, data: { x: number, y: number }) => {
    onTableDragEnd();
    onTableDrop(id, data.x, data.y);
    
    // Wait a bit before allowing clicking to prevent click after drag
    setTimeout(() => {
      dragStartRef.current = false;
    }, 50);
  };
  
  const handleDrag = (id: number, data: { x: number, y: number }) => {
    updateTablePosition(id, data.x, data.y);
  };
  
  if (isLoading) {
    return <Skeleton className="w-full h-[400px] rounded-lg" />;
  }
  
  return (
    <div 
      ref={floorPlanRef}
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
        
        if (draggedTable === table.id) {
          bgColor = "#FF9800"; // Accent orange with opacity
          textColor = "text-white";
        } else if (selectedTable?.id === table.id) {
          bgColor = "#FF9800"; // Accent orange
          textColor = "text-white";
        }
        
        // Determine shape class
        const shape = table.shape || "circle";
        const shapeClass = shape === "circle" ? "rounded-full" : "rounded-md";
        
        return (
          <Draggable
            key={table.id}
            bounds="parent"
            position={{ x: table.x, y: table.y }}
            onStart={() => handleDragStart(table.id)}
            onDrag={(_, data) => handleDrag(table.id, data)}
            onStop={(_, data) => handleDragStop(table.id, data)}
          >
            <div
              data-table-id={table.id}
              className={cn(
                "cursor-grab active:cursor-grabbing",
                textColor,
                shapeClass,
                "flex items-center justify-center absolute",
                "transition-shadow select-none"
              )}
              style={{
                width: `${table.width || 60}px`,
                height: `${table.height || 60}px`,
                opacity: draggedTable === table.id ? 0.8 : 1,
                zIndex: draggedTable === table.id ? 100 : 10,
                boxShadow: selectedTable?.id === table.id ? '0 0 0 3px #FFB300, 0 2px 4px rgba(0,0,0,0.2)' : '0 2px 4px rgba(0,0,0,0.2)',
                background: bgColor,
                border: '1px solid rgba(0,0,0,0.1)',
                touchAction: 'none' // Disable browser handling of touch events
              }}
              onClick={(e) => {
                e.stopPropagation();
                handleTableClick(table);
              }}
            >
              <span className="font-bold">{table.name}</span>
            </div>
          </Draggable>
        );
      })}
    </div>
  );
}