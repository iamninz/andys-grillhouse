import { useState, useEffect, useRef } from "react";
import { TableWithStatus } from "@/lib/types";

export const useEditor = (
  tables: TableWithStatus[],
  setUnsavedChanges: (value: boolean) => void
) => {
  // State for editor tables (copy of tables that can be modified)
  const [editorTables, setEditorTables] = useState<TableWithStatus[]>([]);
  
  // State for selected table
  const [selectedTable, setSelectedTable] = useState<TableWithStatus | null>(null);
  
  // State for dragged table
  const [draggedTable, setDraggedTable] = useState<number | null>(null);
  
  // Reference to track dragging state without re-renders
  const dragRef = useRef({ isDragging: false });
  
  // Update editor tables when tables change
  useEffect(() => {
    if (!tables || tables.length === 0) return;
    
    // Make sure tables have all necessary properties with valid defaults
    const tablesWithDefaults = tables.map(table => ({
      ...table,
      shape: table.shape || "circle",
      x: typeof table.x === 'number' ? table.x : 100,
      y: typeof table.y === 'number' ? table.y : 100,
      width: typeof table.width === 'number' ? table.width : 60,
      height: typeof table.height === 'number' ? table.height : 60
    }));
    setEditorTables(tablesWithDefaults);
  }, [tables]);
  
  // Handle table click in the editor
  const handleTableClick = (table: TableWithStatus) => {
    // If we're dragging, don't trigger selection
    if (dragRef.current.isDragging) {
      return;
    }
    
    // Create a deep copy to prevent state reference issues
    const tableClone = JSON.parse(JSON.stringify(table));
    
    if (selectedTable?.id === tableClone.id) {
      setSelectedTable(null);
    } else {
      setSelectedTable(tableClone);
    }
  };
  
  // Handle start dragging a table
  const handleDragStart = (id: number) => {
    dragRef.current.isDragging = true;
    setDraggedTable(id);
  };
  
  // Handle end dragging a table
  const handleDragEnd = () => {
    // Set a short timeout to prevent click event from firing immediately after drag
    setTimeout(() => {
      dragRef.current.isDragging = false;
    }, 50);
    setDraggedTable(null);
  };
  
  // Handle dropping a table at a new position
  const handleTableDrop = (id: number, x: number, y: number) => {
    updateTablePosition(id, x, y);
    setUnsavedChanges(true);
  };
  
  // Update table position in the editor
  const updateTablePosition = (id: number, x: number, y: number) => {
    // Make sure x and y are valid numbers
    const safeX = isNaN(x) ? 0 : Math.max(0, Math.round(x));
    const safeY = isNaN(y) ? 0 : Math.max(0, Math.round(y));
    
    setEditorTables(prevTables =>
      prevTables.map(table =>
        table.id === id
          ? { ...table, x: safeX, y: safeY }
          : table
      )
    );
    
    // Update selected table if it's the one being dragged
    if (selectedTable?.id === id) {
      setSelectedTable(prev => {
        if (!prev) return null;
        // Create a new object to break reference
        return { ...prev, x: safeX, y: safeY };
      });
    }
  };
  
  return {
    editorTables,
    setEditorTables,
    selectedTable,
    setSelectedTable,
    draggedTable,
    setDraggedTable,
    handleDragStart,
    handleDragEnd,
    handleTableDrop,
    handleTableClick,
    updateTablePosition
  };
};
