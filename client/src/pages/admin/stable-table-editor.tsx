import React, { useState, useEffect, useCallback } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronLeft, Save, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, ZoomIn, ZoomOut, Move } from "lucide-react";
import { TableWithStatus } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import AddTableForm from "@/components/admin/add-table-form";
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";

// Stable editor with minimal state changes to avoid rendering issues
export default function StableTableEditor() {
  const { toast } = useToast();
  const [tables, setTables] = useState<TableWithStatus[]>([]);
  const [selectedTableId, setSelectedTableId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasChanges, setHasChanges] = useState(false);
  
  // Fetch tables data
  const fetchTables = useCallback(async () => {
    try {
      const response = await fetch('/api/tables');
      if (response.ok) {
        const data = await response.json();
        setTables(data);
        return data;
      }
    } catch (error) {
      console.error("Error fetching tables:", error);
      toast({
        title: "Error",
        description: "Failed to load tables",
        variant: "destructive"
      });
    }
    return null;
  }, [toast]);
  
  // Initial load of tables
  useEffect(() => {
    setIsLoading(true);
    fetchTables().finally(() => setIsLoading(false));
  }, [fetchTables]);
  
  // Table selection - just stores the ID
  const handleSelectTable = (id: number) => {
    setSelectedTableId(id === selectedTableId ? null : id);
  };
  
  // Move functions with stable references
  const moveTableUp = (id: number) => {
    setTables(prev => prev.map(table => 
      table.id === id ? { ...table, y: Math.max(0, table.y - 20) } : table
    ));
    setHasChanges(true);
  };
  
  const moveTableDown = (id: number) => {
    setTables(prev => prev.map(table => 
      table.id === id ? { ...table, y: table.y + 20 } : table
    ));
    setHasChanges(true);
  };
  
  const moveTableLeft = (id: number) => {
    setTables(prev => prev.map(table => 
      table.id === id ? { ...table, x: Math.max(0, table.x - 20) } : table
    ));
    setHasChanges(true);
  };
  
  const moveTableRight = (id: number) => {
    setTables(prev => prev.map(table => 
      table.id === id ? { ...table, x: table.x + 20 } : table
    ));
    setHasChanges(true);
  };
  
  // Save changes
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
        description: "Table positions saved successfully"
      });
      
      setHasChanges(false);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save changes",
        variant: "destructive"
      });
    }
  };
  
  // Get current selected table
  const selectedTable = tables.find(table => table.id === selectedTableId) || null;
  
  return (
    <div className="py-12 bg-neutral-light min-h-screen">
      <div className="container mx-auto px-4">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="font-heading text-4xl font-bold mb-2">Stable Table Editor</h1>
            <p className="text-lg text-neutral-dark">A reliable way to position tables</p>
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
              Save Positions
            </Button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Table List */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Tables</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-2">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                ) : (
                  <div className="space-y-3">
                    {tables.map(table => (
                      <div 
                        key={table.id}
                        className={cn(
                          "p-3 rounded-md border cursor-pointer transition-all",
                          selectedTableId === table.id 
                            ? "bg-primary/10 border-primary" 
                            : "hover:bg-secondary/5 border-gray-200"
                        )}
                        onClick={() => handleSelectTable(table.id)}
                      >
                        <h3 className="font-medium flex justify-between items-center">
                          <span>{table.name}</span>
                          <span className="text-sm text-muted-foreground">
                            ({table.capacity} seats)
                          </span>
                        </h3>
                        <div className="mt-1 text-xs text-muted-foreground">
                          Position: X: {table.x}px, Y: {table.y}px
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <div className="mt-6">
                  <AddTableForm onTableAdded={fetchTables} />
                </div>
              </CardContent>
            </Card>
            
            {/* Delete button for selected table */}
            {selectedTable && (
              <Card className="mt-4">
                <CardContent className="py-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">Selected: {selectedTable.name}</h3>
                      <p className="text-xs text-muted-foreground">
                        ({selectedTable.capacity} seats) • X: {selectedTable.x}px, Y: {selectedTable.y}px
                      </p>
                    </div>
                    <Button 
                      variant="destructive"
                      size="sm"
                      onClick={() => {
                        if (!confirm(`Are you sure you want to delete ${selectedTable.name}? This cannot be undone.`)) {
                          return;
                        }
                        
                        fetch(`/api/tables/${selectedTable.id}`, {
                          method: 'DELETE'
                        })
                        .then(response => {
                          if (!response.ok) throw new Error('Failed to delete table');
                          setTables(prev => prev.filter(t => t.id !== selectedTable.id));
                          setSelectedTableId(null);
                          toast({ title: "Success", description: "Table deleted successfully" });
                        })
                        .catch(() => {
                          toast({ 
                            title: "Error", 
                            description: "Failed to delete table", 
                            variant: "destructive" 
                          });
                        });
                      }}
                    >
                      Delete Table
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
          
          {/* Floor Plan */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Floor Plan</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <Skeleton className="h-[400px] w-full rounded-lg" />
                ) : (
                  <div className="h-[400px] bg-gray-100 border border-gray-200 rounded-lg overflow-hidden">
                    <TransformWrapper 
                      initialScale={1}
                      minScale={0.5}
                      maxScale={2.5}
                      centerOnInit
                      limitToBounds={false}
                      wheel={{ step: 0.1 }}
                    >
                      {({ zoomIn, zoomOut, resetTransform }) => (
                        <>
                          {/* Zoom controls */}
                          <div className="absolute left-4 top-4 bg-white p-2 rounded-md shadow-md z-10 flex flex-col gap-2">
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="h-8 w-8 p-0" 
                              onClick={() => zoomIn(0.1)}
                            >
                              <ZoomIn className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="h-8 w-8 p-0" 
                              onClick={() => zoomOut(0.1)}
                            >
                              <ZoomOut className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="h-8 w-8 p-0" 
                              onClick={() => resetTransform()}
                            >
                              <Move className="h-4 w-4" />
                            </Button>
                          </div>
                          
                          <TransformComponent 
                            wrapperStyle={{ width: "100%", height: "100%" }}
                            contentStyle={{ width: "100%", height: "100%" }}
                          >
                            <div className="relative w-full h-full">
                              {/* Tables */}
                              {tables.map(table => {
                                const isSelected = table.id === selectedTableId;
                                const shape = table.shape === 'circle' ? 'rounded-full' : 'rounded';
                                
                                return (
                                  <div
                                    key={table.id}
                                    className={cn(
                                      "absolute flex items-center justify-center",
                                      "transition-all duration-200 cursor-pointer select-none",
                                      shape,
                                      isSelected ? "ring-2 ring-primary" : "",
                                      "bg-green-600 text-white font-medium"
                                    )}
                                    style={{
                                      left: `${table.x}px`,
                                      top: `${table.y}px`,
                                      width: `${table.width || 60}px`,
                                      height: `${table.height || 60}px`,
                                    }}
                                    onClick={() => handleSelectTable(table.id)}
                                  >
                                    {table.name}
                                    {(table.width > 100 || table.height > 100) && 
                                      <span className="text-xs ml-1">({table.capacity})</span>
                                    }
                                  </div>
                                );
                              })}
                            </div>
                          </TransformComponent>
                        </>
                      )}
                    </TransformWrapper>
                    
                    {/* Movement controls directly on the floor plan */}
                    {selectedTable && (
                      <div 
                        className="absolute right-4 top-4 bg-white p-3 rounded-md border shadow-md"
                        style={{ zIndex: 100 }}
                      >
                        <div className="text-xs font-medium mb-2">
                          Moving: {selectedTable.name}
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                          <div className="col-start-2">
                            <Button 
                              variant="outline" 
                              size="sm"
                              className="w-full h-8 p-0"
                              onClick={() => moveTableUp(selectedTable.id)}
                            >
                              <ArrowUp className="h-3 w-3" />
                            </Button>
                          </div>
                          
                          <div className="row-start-2 col-start-1">
                            <Button 
                              variant="outline" 
                              size="sm"
                              className="w-full h-8 p-0"
                              onClick={() => moveTableLeft(selectedTable.id)}
                            >
                              <ArrowLeft className="h-3 w-3" />
                            </Button>
                          </div>
                          
                          <div className="row-start-2 col-start-3">
                            <Button 
                              variant="outline" 
                              size="sm"
                              className="w-full h-8 p-0"
                              onClick={() => moveTableRight(selectedTable.id)}
                            >
                              <ArrowRight className="h-3 w-3" />
                            </Button>
                          </div>
                          
                          <div className="row-start-3 col-start-2">
                            <Button 
                              variant="outline" 
                              size="sm"
                              className="w-full h-8 p-0"
                              onClick={() => moveTableDown(selectedTable.id)}
                            >
                              <ArrowDown className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
                
                {hasChanges && (
                  <div className="mt-3 px-4 py-2 bg-amber-50 text-amber-800 rounded-md text-sm">
                    You have unsaved changes. Click "Save Positions" when you're done.
                  </div>
                )}
                
                <div className="mt-3 text-sm text-muted-foreground">
                  <p>Click on a table from the list to select it, then use the arrow buttons to position it.</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}