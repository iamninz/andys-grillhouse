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
    
    if (draggedTable !== null) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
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
              border: '1px solid rgba(0,0,0,0.1)'
            }}
            onClick={() => onTableClick(table)}
            onMouseDown={(e) => {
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
