import { useState } from "react";
import { Link } from "wouter";
import { useTables } from "@/hooks/use-tables";
import { useEditor } from "@/hooks/use-editor";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ClickableFloorPlan from "@/components/admin/clickable-floor-plan";
import TableEditorControls from "@/components/admin/table-editor-controls";
import { ChevronLeft, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function TableEditor() {
  const { toast } = useToast();
  const [unsavedChanges, setUnsavedChanges] = useState(false);
  
  // Get tables data
  const { 
    tables,
    isLoading,
    createTable,
    updateTable,
    deleteTable
  } = useTables();
  
  // Get editor state
  const {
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
  } = useEditor(tables, setUnsavedChanges);
  
  // Handle saving all table positions
  const handleSave = async () => {
    try {
      // Save all table positions
      for (const table of editorTables) {
        const originalTable = tables.find(t => t.id === table.id);
        
        if (originalTable && 
           (originalTable.x !== table.x || 
            originalTable.y !== table.y)) {
          await updateTable.mutateAsync({
            id: table.id,
            data: {
              x: table.x,
              y: table.y
            }
          });
        }
      }
      
      toast({
        title: "Layout Saved",
        description: "Table layout has been saved successfully.",
      });
      
      setUnsavedChanges(false);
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
      
      await createTable.mutateAsync({
        ...tableData,
        x: defaultX,
        y: defaultY,
        isActive: true
      });
      
      toast({
        title: "Table Added",
        description: `Table ${tableData.name} has been added successfully.`,
      });
      
      setUnsavedChanges(true);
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
      await deleteTable.mutateAsync(id);
      
      toast({
        title: "Table Deleted",
        description: "The table has been deleted successfully.",
      });
      
      setSelectedTable(null);
      setUnsavedChanges(false);
    } catch (error) {
      toast({
        title: "Delete Failed",
        description: "There was a problem deleting the table.",
        variant: "destructive"
      });
    }
  };
  
  return (
    <div className="py-12 bg-neutral-light min-h-screen">
      <div className="container mx-auto px-4">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="font-heading text-4xl font-bold mb-2">Table Editor</h1>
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
              disabled={!unsavedChanges || updateTable.isPending}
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
              updateTable={updateTable}
              isLoading={createTable.isPending}
            />
          </div>
          
          {/* Floor Plan Editor */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="font-heading">Floor Plan Editor</CardTitle>
              </CardHeader>
              <CardContent>
                <ClickableFloorPlan 
                  tables={editorTables}
                  selectedTable={selectedTable}
                  draggedTable={draggedTable}
                  onTableClick={handleTableClick}
                  onTableDragStart={handleDragStart}
                  onTableDragEnd={handleDragEnd}
                  onTableDrop={handleTableDrop}
                  updateTablePosition={updateTablePosition}
                  isLoading={isLoading}
                />
                
                <div className="mt-4 text-sm text-neutral-dark">
                  <p>Click a table to select it, then click "Select Position" to reposition it on the floor plan.</p>
                  {unsavedChanges && (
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
