import { useEffect, useRef } from "react";
import { TableWithStatus } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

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
  
  useEffect(() => {
    // Set up mouse move handler for dragging
    const handleMouseMove = (e: MouseEvent) => {
      if (draggedTable === null || !floorPlanRef.current) return;
      
      const rect = floorPlanRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      // Limit x and y to stay within the floor plan
      const boundedX = Math.max(0, Math.min(x, rect.width - 50));
      const boundedY = Math.max(0, Math.min(y, rect.height - 50));
      
      updateTablePosition(draggedTable, boundedX, boundedY);
    };
    
    // Set up touch move handler for dragging on mobile
    const handleTouchMove = (e: TouchEvent) => {
      if (draggedTable === null || !floorPlanRef.current || !e.touches[0]) return;
      
      const rect = floorPlanRef.current.getBoundingClientRect();
      const touch = e.touches[0];
      const x = touch.clientX - rect.left;
      const y = touch.clientY - rect.top;
      
      // Limit x and y to stay within the floor plan
      const boundedX = Math.max(0, Math.min(x, rect.width - 50));
      const boundedY = Math.max(0, Math.min(y, rect.height - 50));
      
      updateTablePosition(draggedTable, boundedX, boundedY);
      e.preventDefault(); // Prevent scrolling while dragging
    };
    
    // Set up mouse up handler to end dragging
    const handleMouseUp = (e: MouseEvent) => {
      if (draggedTable === null || !floorPlanRef.current) return;
      
      const rect = floorPlanRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      // Limit x and y to stay within the floor plan
      const boundedX = Math.max(0, Math.min(x, rect.width - 50));
      const boundedY = Math.max(0, Math.min(y, rect.height - 50));
      
      onTableDrop(draggedTable, boundedX, boundedY);
      onTableDragEnd();
    };
    
    // Set up touch end handler to end dragging on mobile
    const handleTouchEnd = (e: TouchEvent) => {
      if (draggedTable === null || !floorPlanRef.current) return;
      
      // Get the current position from the DOM element
      const table = document.querySelector(`.draggable-table[data-table-id="${draggedTable}"]`);
      let x = 0, y = 0;
      
      if (table) {
        // Get position from style
        const style = window.getComputedStyle(table);
        x = parseInt(style.left) || 0;
        y = parseInt(style.top) || 0;
      }
      
      onTableDrop(draggedTable, x, y);
      onTableDragEnd();
      e.preventDefault();
    };
    
    if (draggedTable !== null) {
      window.addEventListener('mousemove', handleMouseMove, { passive: false });
      window.addEventListener('touchmove', handleTouchMove, { passive: false });
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchend', handleTouchEnd);
      window.addEventListener('touchcancel', handleTouchEnd);
      
      // Disable browser text selection during drag
      document.body.style.userSelect = 'none';
      document.body.style.webkitUserSelect = 'none';
    }
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchEnd);
      
      // Re-enable text selection
      document.body.style.userSelect = '';
      document.body.style.webkitUserSelect = '';
    };
  }, [draggedTable, onTableDragEnd, onTableDrop, updateTablePosition]);
  
  if (isLoading) {
    return <Skeleton className="w-full h-[400px] rounded-lg" />;
  }
  
  return (
    <div 
      ref={floorPlanRef}
      className="relative bg-gray-100 p-4 rounded-lg border border-gray-300 h-[400px]"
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
        const shapeClass = table.shape === "circle" ? "rounded-full" : "rounded-md";
        
        return (
          <div
            key={table.id}
            data-table-id={table.id}
            className={`draggable-table cursor-move ${textColor} ${shapeClass} flex items-center justify-center absolute transition-colors shadow-md`}
            style={{
              top: `${table.y}px`,
              left: `${table.x}px`,
              width: `${table.width}px`,
              height: `${table.height}px`,
              opacity: draggedTable === table.id ? 0.8 : 1,
              zIndex: draggedTable === table.id ? 100 : 10,
              boxShadow: selectedTable?.id === table.id ? '0 0 0 3px #FFB300' : '0 2px 4px rgba(0,0,0,0.2)',
              background: bgColor,
              border: '1px solid rgba(0,0,0,0.1)',
              touchAction: 'none' // Disable browser handling of touch events
            }}
            onClick={(e) => {
              // Only register click if not drag
              if (e.detail === 1) { // Single click, not double click
                onTableClick(table);
              }
            }}
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onTableDragStart(table.id);
            }}
            onTouchStart={(e) => {
              e.preventDefault();
              onTableDragStart(table.id);
            }}
          >
            <span className="font-bold">{table.name}</span>
          </div>
        );
      })}
    </div>
  );
}
