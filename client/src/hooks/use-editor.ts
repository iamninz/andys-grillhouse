import { useState, useEffect } from "react";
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
  
  // Update editor tables when tables change
  useEffect(() => {
    // Ensure tables have shape property with default value if null
    const tablesWithDefaults = tables.map(table => ({
      ...table,
      shape: table.shape || "circle"
    }));
    setEditorTables(tablesWithDefaults);
  }, [tables]);
  
  // Handle table click in the editor
  const handleTableClick = (table: TableWithStatus) => {
    // Clone the table object to break reference and prevent re-renders
    const tableClone = {...table};
    
    if (selectedTable?.id === tableClone.id) {
      setSelectedTable(null);
    } else {
      setSelectedTable(tableClone);
    }
  };
  
  // Handle start dragging a table
  const handleDragStart = (id: number) => {
    setDraggedTable(id);
  };
  
  // Handle end dragging a table
  const handleDragEnd = () => {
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
    const safeX = isNaN(x) ? 0 : Math.max(0, x);
    const safeY = isNaN(y) ? 0 : Math.max(0, y);
    
    setEditorTables(prevTables =>
      prevTables.map(table =>
        table.id === id
          ? { ...table, x: safeX, y: safeY }
          : table
      )
    );
    
    // Update selected table if it's the one being dragged
    if (selectedTable?.id === id) {
      setSelectedTable(prev => prev ? { ...prev, x: safeX, y: safeY } : null);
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
