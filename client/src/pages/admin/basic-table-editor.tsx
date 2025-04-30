import React, { useState, useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronLeft, Save } from "lucide-react";
import { TableWithStatus } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

// Very basic table editor with minimal state management
export default function BasicTableEditor() {
  const { toast } = useToast();
  const [tables, setTables] = useState<TableWithStatus[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTableId, setSelectedTableId] = useState<number | null>(null);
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

  // Basic table selection handler
  const handleSelectTable = (id: number) => {
    setSelectedTableId(id === selectedTableId ? null : id);
  };

  // Handlers for positioning tables
  const handleTableUp = (id: number) => {
    setTables(prev => prev.map(table => 
      table.id === id ? { ...table, y: Math.max(0, table.y - 20) } : table
    ));
    setHasChanges(true);
  };

  const handleTableDown = (id: number) => {
    setTables(prev => prev.map(table => 
      table.id === id ? { ...table, y: table.y + 20 } : table
    ));
    setHasChanges(true);
  };

  const handleTableLeft = (id: number) => {
    setTables(prev => prev.map(table => 
      table.id === id ? { ...table, x: Math.max(0, table.x - 20) } : table
    ));
    setHasChanges(true);
  };

  const handleTableRight = (id: number) => {
    setTables(prev => prev.map(table => 
      table.id === id ? { ...table, x: table.x + 20 } : table
    ));
    setHasChanges(true);
  };

  // Handle saving positions
  const handleSave = async () => {
    try {
      for (const table of tables) {
        await fetch(`/api/tables/${table.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            x: table.x,
            y: table.y
          })
        });
      }
      
      toast({
        title: "Success",
        description: "Table positions saved successfully"
      });
      
      setHasChanges(false);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save table positions",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="py-12 bg-neutral-light min-h-screen">
      <div className="container mx-auto px-4">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="font-heading text-4xl font-bold mb-2">Basic Table Editor</h1>
            <p className="text-lg text-neutral-dark">Use the arrow buttons to position tables</p>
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
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Table Selection */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Select a Table</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-2">
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                  </div>
                ) : (
                  <div className="space-y-2">
                    {tables.map(table => (
                      <Button
                        key={table.id}
                        variant={selectedTableId === table.id ? "default" : "outline"}
                        className="w-full justify-start"
                        onClick={() => handleSelectTable(table.id)}
                      >
                        {table.name} (Seats {table.capacity})
                      </Button>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
          
          {/* Floor Plan */}
          <div className="md:col-span-3">
            <Card>
              <CardHeader>
                <CardTitle>Floor Plan</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <Skeleton className="h-[400px] w-full" />
                ) : (
                  <div className="relative bg-gray-100 border border-gray-300 rounded-lg w-full h-[400px]">
                    {/* Tables */}
                    {tables.map(table => {
                      const isSelected = table.id === selectedTableId;
                      return (
                        <div 
                          key={table.id}
                          className={cn(
                            "absolute flex items-center justify-center",
                            table.shape === "circle" ? "rounded-full" : "rounded-md",
                            "bg-green-500 text-white",
                            isSelected && "ring-2 ring-amber-500"
                          )}
                          style={{
                            left: `${table.x}px`,
                            top: `${table.y}px`,
                            width: `${table.width || 60}px`,
                            height: `${table.height || 60}px`
                          }}
                          onClick={() => handleSelectTable(table.id)}
                        >
                          {table.name}
                        </div>
                      );
                    })}
                    
                    {/* Controls overlay for selected table */}
                    {selectedTableId && (
                      <div className="absolute top-4 right-4 bg-white p-4 rounded-lg shadow-lg">
                        <p className="font-bold mb-2">
                          Moving Table: {tables.find(t => t.id === selectedTableId)?.name}
                        </p>
                        <div className="grid grid-cols-3 gap-2">
                          <div></div>
                          <Button 
                            variant="secondary" 
                            size="sm"
                            onClick={() => handleTableUp(selectedTableId)}
                          >
                            Up
                          </Button>
                          <div></div>
                          
                          <Button 
                            variant="secondary" 
                            size="sm"
                            onClick={() => handleTableLeft(selectedTableId)}
                          >
                            Left
                          </Button>
                          <div></div>
                          <Button 
                            variant="secondary" 
                            size="sm"
                            onClick={() => handleTableRight(selectedTableId)}
                          >
                            Right
                          </Button>
                          
                          <div></div>
                          <Button 
                            variant="secondary" 
                            size="sm"
                            onClick={() => handleTableDown(selectedTableId)}
                          >
                            Down
                          </Button>
                          <div></div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
                
                <div className="mt-4 text-sm text-neutral-dark">
                  <p>Select a table from the list, then use the arrow buttons to position it.</p>
                  {hasChanges && (
                    <p className="text-amber-600 font-semibold mt-2">
                      You have unsaved changes. Click "Save Positions" to save.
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