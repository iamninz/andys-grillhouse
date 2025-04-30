import React, { useRef, useState } from "react";
import { TableWithStatus } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

// Simple DIY draggable implementation
interface SimpleFloorPlanProps {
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

export default function SimpleFloorPlan({
  tables,
  selectedTable,
  draggedTable,
  onTableClick,
  onTableDragStart,
  onTableDragEnd,
  onTableDrop,
  updateTablePosition,
  isLoading
}: SimpleFloorPlanProps) {
  // Track whether we're dragging to avoid triggering click events
  const [isDragging, setIsDragging] = useState(false);
  // Track position during drag
  const [dragPosition, setDragPosition] = useState({ x: 0, y: 0 });
  // Track the initial mouse position for offset calculation
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });

  // Configure drag behavior
  const handleMouseDown = (e: React.MouseEvent, table: TableWithStatus) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Calculate the offset from the corner of the table
    const rect = (e.target as HTMLDivElement).getBoundingClientRect();
    const offsetX = e.clientX - rect.left;
    const offsetY = e.clientY - rect.top;
    
    setMouseOffset({ x: offsetX, y: offsetY });
    setIsDragging(true);
    onTableDragStart(table.id);
    
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };
  
  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging || draggedTable === null) return;
    
    // Get the floor plan container bounds
    const container = document.querySelector('[data-floorplan]') as HTMLDivElement;
    if (!container) return;
    
    const rect = container.getBoundingClientRect();
    
    // Calculate new position, accounting for the offset
    const x = e.clientX - rect.left - mouseOffset.x;
    const y = e.clientY - rect.top - mouseOffset.y;
    
    // Update the dragged table position
    setDragPosition({ x, y });
    updateTablePosition(draggedTable, x, y);
  };
  
  const handleMouseUp = () => {
    if (!isDragging) return;
    
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
    
    if (draggedTable !== null) {
      onTableDrop(draggedTable, dragPosition.x, dragPosition.y);
    }
    
    setIsDragging(false);
    onTableDragEnd();
    
    // Small delay to prevent immediate click event
    setTimeout(() => {}, 100);
  };
  
  // Handle table click (selection) that doesn't trigger during drag
  const handleClick = (e: React.MouseEvent, table: TableWithStatus) => {
    e.preventDefault();
    e.stopPropagation();
    
    // If we're not dragging, handle selection
    if (!isDragging) {
      onTableClick(table);
    }
  };
  
  if (isLoading) {
    return <Skeleton className="w-full h-[400px] rounded-lg" />;
  }

  return (
    <div 
      data-floorplan 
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
          <div
            key={table.id}
            data-table-id={table.id}
            className={cn(
              "cursor-grab active:cursor-grabbing",
              textColor,
              shapeClass,
              "flex items-center justify-center absolute",
              "transition-shadow select-none"
            )}
            style={{
              top: `${table.y}px`,
              left: `${table.x}px`,
              width: `${table.width || 60}px`,
              height: `${table.height || 60}px`,
              opacity: draggedTable === table.id ? 0.8 : 1,
              zIndex: draggedTable === table.id ? 100 : 10,
              boxShadow: selectedTable?.id === table.id ? '0 0 0 3px #FFB300, 0 2px 4px rgba(0,0,0,0.2)' : '0 2px 4px rgba(0,0,0,0.2)',
              background: bgColor,
              border: '1px solid rgba(0,0,0,0.1)',
              touchAction: 'none' // Disable browser handling of touch events
            }}
            onMouseDown={(e) => handleMouseDown(e, table)}
            onClick={(e) => handleClick(e, table)}
          >
            <span className="font-bold">{table.name}</span>
          </div>
        );
      })}
    </div>
  );
}