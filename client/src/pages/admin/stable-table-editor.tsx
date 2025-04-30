import React, { useState, useEffect, useCallback } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { ChevronLeft, Save, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Plus } from "lucide-react";
import { TableWithStatus } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";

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
                <div className="mt-4 border-t pt-4">
                  <h3 className="font-medium mb-3 flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    Add New Table
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <Label htmlFor="tableName">Table Name</Label>
                      <Input 
                        id="tableName" 
                        placeholder="e.g. T1, Table 5"
                        className="mt-1"
                        name="tableName"
                      />
                    </div>
                    <div>
                      <Label htmlFor="capacity">Capacity</Label>
                      <Input 
                        id="capacity" 
                        type="number"
                        placeholder="Number of seats"
                        className="mt-1"
                        min="1"
                        max="12"
                        name="capacity"
                      />
                    </div>
                    <div>
                      <Label htmlFor="shape">Table Shape</Label>
                      <Select defaultValue="rectangle">
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Select shape" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="rectangle">Rectangle</SelectItem>
                          <SelectItem value="circle">Circle</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button 
                      onClick={() => {
                        const nameInput = document.getElementById('tableName') as HTMLInputElement;
                        const capacityInput = document.getElementById('capacity') as HTMLInputElement;
                        const shape = (document.querySelector('[data-value]') as HTMLElement)?.getAttribute('data-value') || 'rectangle';
                        
                        // Basic validation
                        if (!nameInput.value) {
                          toast({ title: "Error", description: "Table name is required", variant: "destructive" });
                          return;
                        }
                        
                        if (!capacityInput.value || parseInt(capacityInput.value) < 1) {
                          toast({ title: "Error", description: "Valid capacity is required", variant: "destructive" });
                          return;
                        }
                        
                        // Create table
                        fetch('/api/tables', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            name: nameInput.value,
                            capacity: parseInt(capacityInput.value),
                            shape: shape,
                            x: 100,
                            y: 100,
                            width: shape === 'circle' ? 60 : 80,
                            height: shape === 'circle' ? 60 : 60,
                            isActive: true
                          })
                        })
                        .then(response => {
                          if (!response.ok) throw new Error('Failed to create table');
                          return response.json();
                        })
                        .then(() => {
                          toast({ title: "Success", description: "Table created successfully" });
                          fetchTables();
                          
                          // Reset form
                          nameInput.value = '';
                          capacityInput.value = '';
                        })
                        .catch(error => {
                          toast({ 
                            title: "Error", 
                            description: "Failed to create table", 
                            variant: "destructive" 
                          });
                        });
                      }}
                      className="w-full bg-green-600 hover:bg-green-700 text-white"
                    >
                      Create Table
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Movement controls when a table is selected */}
            {selectedTable && (
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle>Move Table: {selectedTable.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-start-2">
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={() => moveTableUp(selectedTable.id)}
                      >
                        <ArrowUp className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    <div className="row-start-2 col-start-1">
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={() => moveTableLeft(selectedTable.id)}
                      >
                        <ArrowLeft className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    <div className="row-start-2 col-start-3">
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={() => moveTableRight(selectedTable.id)}
                      >
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    <div className="row-start-3 col-start-2">
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={() => moveTableDown(selectedTable.id)}
                      >
                        <ArrowDown className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  
                  <div className="mt-6 pt-4 border-t">
                    <Button 
                      variant="destructive"
                      className="w-full"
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
                  <div className="relative h-[400px] bg-gray-100 border border-gray-200 rounded-lg overflow-hidden">
                    {/* Floor decorations */}
                    <div className="absolute top-4 right-6 w-32 h-16 bg-gray-200 rounded-md flex items-center justify-center">
                      <span className="text-xs font-mono">BAR AREA</span>
                    </div>
                    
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
                        </div>
                      );
                    })}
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