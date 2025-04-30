import React, { useState, useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import TableEditorControls from "@/components/admin/table-editor-controls";
import ImprovedFloorPlan from "@/components/admin/improved-floor-plan";
import { ChevronLeft, Save } from "lucide-react";
import { TableWithStatus } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";

// Editor with improved controls combining preferred layout with reliable positioning
export default function ImprovedTableEditor() {
  const { toast } = useToast();
  const [tables, setTables] = useState<TableWithStatus[]>([]);
  const [selectedTable, setSelectedTable] = useState<TableWithStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasChanges, setHasChanges] = useState(false);
  
  // Load tables
  useEffect(() => {
    const fetchTables = async () => {
      try {
        setIsLoading(true);
        const response = await fetch('/api/tables');
        if (!response.ok) {
          throw new Error('Failed to fetch tables');
        }
        const data = await response.json();
        setTables(data);
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to load tables. Please try again.",
          variant: "destructive"
        });
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchTables();
  }, [toast]);
  
  // Handle table selection without creating infinite renders
  const handleTableSelect = (table: TableWithStatus) => {
    // Check if we're selecting or deselecting the same table
    if (selectedTable?.id === table.id) {
      setSelectedTable(null);
    } else {
      // Find the table in our tables array to avoid reference issues
      const tableToSelect = tables.find(t => t.id === table.id);
      if (tableToSelect) {
        setSelectedTable(tableToSelect);
      }
    }
  };
  
  // Handle table movement in different directions
  const handleTableMove = (id: number, direction: 'up' | 'down' | 'left' | 'right') => {
    setTables(prev => prev.map(table => {
      if (table.id !== id) return table;
      
      // Clone to avoid state reference issues
      const updatedTable = { ...table };
      
      // Update position based on direction
      const MOVE_AMOUNT = 20; // pixels to move
      
      switch (direction) {
        case 'up':
          updatedTable.y = Math.max(0, updatedTable.y - MOVE_AMOUNT);
          break;
        case 'down':
          updatedTable.y = updatedTable.y + MOVE_AMOUNT;
          break;
        case 'left':
          updatedTable.x = Math.max(0, updatedTable.x - MOVE_AMOUNT);
          break;
        case 'right':
          updatedTable.x = updatedTable.x + MOVE_AMOUNT;
          break;
      }
      
      return updatedTable;
    }));
    
    // If the moved table is the selected table, update selection
    // Need to use a callback to ensure we have the latest tables state
    setSelectedTable(prevSelected => {
      if (prevSelected?.id !== id) return prevSelected;
      
      // Find the table in the updated tables array
      const updatedTable = tables.find(t => t.id === id);
      if (!updatedTable) return prevSelected;
      
      // Create a new object to avoid reference issues
      return { 
        ...updatedTable,
        // Apply the movement that we just did above
        ...(direction === 'up' ? { y: Math.max(0, updatedTable.y - 20) } : {}),
        ...(direction === 'down' ? { y: updatedTable.y + 20 } : {}),
        ...(direction === 'left' ? { x: Math.max(0, updatedTable.x - 20) } : {}),
        ...(direction === 'right' ? { x: updatedTable.x + 20 } : {})
      };
    });
    
    setHasChanges(true);
  };
  
  // Handle saving table positions
  const handleSave = async () => {
    try {
      for (const table of tables) {
        const response = await fetch(`/api/tables/${table.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            x: table.x,
            y: table.y
          })
        });
        
        if (!response.ok) {
          throw new Error(`Failed to update table ${table.id}`);
        }
      }
      
      toast({
        title: "Success",
        description: "Table layout saved successfully."
      });
      
      setHasChanges(false);
    } catch (error) {
      toast({
        title: "Save Failed",
        description: "There was a problem saving the table layout.",
        variant: "destructive"
      });
    }
  };
  
  // Handle creating a new table
  const handleAddTable = async (tableData: {
    name: string;
    capacity: number;
    shape: string;
    width: number;
    height: number;
  }) => {
    try {
      // Find a good default position
      const defaultX = 100;
      const defaultY = 100;
      
      const response = await fetch('/api/tables', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...tableData,
          x: defaultX,
          y: defaultY,
          isActive: true
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to create table');
      }
      
      // Refresh tables
      const tablesResponse = await fetch('/api/tables');
      if (tablesResponse.ok) {
        const data = await tablesResponse.json();
        setTables(data);
      }
      
      toast({
        title: "Table Added",
        description: `Table ${tableData.name} has been added successfully.`,
      });
      
      setHasChanges(false);
    } catch (error) {
      toast({
        title: "Add Failed",
        description: "There was a problem adding the new table.",
        variant: "destructive"
      });
    }
  };
  
  // Handle deleting a table
  const handleDeleteTable = async (id: number) => {
    if (!confirm("Are you sure you want to delete this table? Any existing reservations for this table will be affected.")) {
      return;
    }
    
    try {
      const response = await fetch(`/api/tables/${id}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete table');
      }
      
      // Update tables list
      setTables(prev => prev.filter(table => table.id !== id));
      
      toast({
        title: "Table Deleted",
        description: "The table has been deleted successfully.",
      });
      
      setSelectedTable(null);
    } catch (error) {
      toast({
        title: "Delete Failed",
        description: "There was a problem deleting the table.",
        variant: "destructive"
      });
    }
  };
  
  const updateTableMutation = {
    mutateAsync: async ({ id, data }: { id: number, data: any }) => {
      const response = await fetch(`/api/tables/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
      });
      
      if (!response.ok) {
        throw new Error('Failed to update table');
      }
      
      // Refresh tables after update
      const updatedTable = await response.json();
      
      // Update local state
      setTables(prev => prev.map(table => 
        table.id === id ? { ...table, ...data } : table
      ));
      
      // If updated table is selected, update selection
      if (selectedTable?.id === id) {
        setSelectedTable(prev => prev ? { ...prev, ...data } : null);
      }
      
      return updatedTable;
    },
    isPending: false
  };

  return (
    <div className="py-12 bg-neutral-light min-h-screen">
      <div className="container mx-auto px-4">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="font-heading text-4xl font-bold mb-2">Improved Table Editor</h1>
            <p className="text-lg text-neutral-dark">Create and manage your restaurant's table layout</p>
          </div>
          <div className="flex gap-4">
            <Link href="/admin">
              <Button variant="outline" className="flex items-center gap-2">
                <ChevronLeft className="h-4 w-4" />
                Back to Dashboard
              </Button>
            </Link>
            <Button 
              onClick={handleSave}
              disabled={!hasChanges}
              className="bg-primary hover:bg-secondary text-white flex items-center gap-2"
            >
              <Save className="h-4 w-4" />
              Save Layout
            </Button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Table Controls */}
          <div>
            <TableEditorControls 
              addTable={handleAddTable}
              selectedTable={selectedTable}
              deleteTable={handleDeleteTable}
              updateTable={updateTableMutation}
              isLoading={isLoading}
            />
          </div>
          
          {/* Floor Plan Editor */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="font-heading">Floor Plan Editor</CardTitle>
              </CardHeader>
              <CardContent>
                <ImprovedFloorPlan 
                  tables={tables}
                  selectedTable={selectedTable}
                  onTableClick={handleTableSelect}
                  onTableMove={handleTableMove}
                  isLoading={isLoading}
                />
                
                <div className="mt-4 text-sm text-neutral-dark">
                  <p>Click on a table to select it, then use the arrow buttons to reposition it.</p>
                  {hasChanges && (
                    <p className="text-amber-600 font-semibold mt-2">
                      You have unsaved changes. Click "Save Layout" to save your changes.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}