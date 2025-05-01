import React, { useState, useEffect, useCallback } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { ChevronLeft, Save, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, ZoomIn, ZoomOut, Move, Plus } from "lucide-react";
import { TableWithStatus } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import AddTableForm from "@/components/admin/add-table-form";
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import { ZONE_COLORS, TABLE_ZONES } from "@/lib/constants";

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
            name: table.name,
            capacity: table.capacity,
            x: table.x,
            y: table.y,
            zone: table.zone || TABLE_ZONES[0]
          })
        });
        
        if (!response.ok) {
          throw new Error(`Failed to update table ${table.id}`);
        }
      }
      
      toast({
        title: "Success",
        description: "Table changes saved successfully"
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
              disabled={!hasChanges}
              className="bg-primary hover:bg-secondary text-white flex items-center gap-2"
            >
              <Save className="h-4 w-4" />
              Save Changes
            </Button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Table List */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Plus className="h-4 w-4 mr-2" />
                  Add New Table
                </CardTitle>
              </CardHeader>
              <CardContent>
                <AddTableForm onTableAdded={fetchTables} />
              </CardContent>
            </Card>
            
            {/* Edit table panel */}
            {selectedTable && (
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle className="flex items-center text-base">
                    <span className="text-primary font-bold">{selectedTable.name}</span>
                    <span className="ml-2 text-sm text-muted-foreground">
                      (Seats: {selectedTable.capacity})
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="py-2">
                  <div className="space-y-4">
                    <div>
                      <label className="block mb-2 font-medium">Table Name</label>
                      <div className="flex gap-2">
                        <Input 
                          value={selectedTable.name}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                            setTables(prev => prev.map(table => 
                              table.id === selectedTable.id 
                                ? { ...table, name: e.target.value } 
                                : table
                            ));
                            setHasChanges(true);
                          }}
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block mb-2 font-medium">Capacity</label>
                      <Select 
                        value={selectedTable.capacity.toString()} 
                        onValueChange={(val: string) => {
                          setTables(prev => prev.map(table => 
                            table.id === selectedTable.id 
                              ? { ...table, capacity: parseInt(val) } 
                              : table
                          ));
                          setHasChanges(true);
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select capacity" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">1 Person</SelectItem>
                          <SelectItem value="2">2 People</SelectItem>
                          <SelectItem value="3">3 People</SelectItem>
                          <SelectItem value="4">4 People</SelectItem>
                          <SelectItem value="6">6 People</SelectItem>
                          <SelectItem value="8">8 People</SelectItem>
                          <SelectItem value="10">10 People</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="block mb-2 font-medium">Zone</label>
                      <Select 
                        value={selectedTable.zone || TABLE_ZONES[0]} 
                        onValueChange={(val: string) => {
                          setTables(prev => prev.map(table => 
                            table.id === selectedTable.id 
                              ? { ...table, zone: val } 
                              : table
                          ));
                          setHasChanges(true);
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select zone" />
                        </SelectTrigger>
                        <SelectContent>
                          {TABLE_ZONES.map(zone => (
                            <SelectItem key={zone} value={zone}>{zone}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="pt-2 flex justify-between">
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
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedTableId(null)}
                      >
                        Close
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
          
          {/* Floor Plan */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Move className="h-4 w-4 mr-2" />
                  Restaurant Floor Plan
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <Skeleton className="h-[400px] w-full rounded-lg" />
                ) : (
                  <div className="h-[400px] bg-gray-100 border border-gray-200 rounded-lg overflow-hidden relative">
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
                          <div className="absolute right-3 bottom-3 bg-white p-1 rounded-md shadow-md z-10 flex flex-col gap-1">
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="h-7 w-7 p-0" 
                              onClick={() => zoomIn(0.1)}
                            >
                              <ZoomIn className="h-3 w-3" />
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="h-7 w-7 p-0" 
                              onClick={() => zoomOut(0.1)}
                            >
                              <ZoomOut className="h-3 w-3" />
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="h-7 w-7 p-0" 
                              onClick={() => resetTransform()}
                            >
                              <Move className="h-3 w-3" />
                            </Button>
                          </div>
                          
                          <TransformComponent 
                            wrapperStyle={{ width: "100%", height: "100%" }}
                            contentStyle={{ width: "100%", height: "100%" }}
                          >
                            <div className="relative w-full h-full">
                              {/* Zone Labels */}
                              {TABLE_ZONES.map(zone => {
                                // Find tables in this zone
                                const tablesInZone = tables.filter(t => t.zone === zone);
                                if (tablesInZone.length === 0) return null;
                                
                                // Calculate average position for the zone label
                                const avgX = tablesInZone.reduce((sum, t) => sum + t.x, 0) / tablesInZone.length;
                                const avgY = tablesInZone.reduce((sum, t) => sum + t.y, 0) / tablesInZone.length - 30;
                                
                                return (
                                  <div 
                                    key={`zone-${zone}`}
                                    className={cn(
                                      "absolute px-2 py-1 rounded-md bg-white",
                                      "text-xs font-bold shadow-sm pointer-events-none",
                                      ZONE_COLORS[zone as keyof typeof ZONE_COLORS] || "text-gray-700"
                                    )}
                                    style={{
                                      left: `${avgX}px`,
                                      top: `${avgY}px`,
                                      transform: 'translate(-50%, -50%)'
                                    }}
                                  >
                                    {zone}
                                  </div>
                                );
                              })}
                              
                              {/* Tables */}
                              {tables.map(table => {
                                const isSelected = table.id === selectedTableId;
                                const shape = table.shape === 'circle' ? 'rounded-full' : 'rounded';
                                const zone = table.zone || TABLE_ZONES[0];
                                const zoneColor = zone === "Bar" ? "bg-amber-600" 
                                  : zone === "Front Dining Area" ? "bg-emerald-600"
                                  : zone === "Outside" ? "bg-sky-600"
                                  : "bg-green-600";
                                
                                return (
                                  <div
                                    key={table.id}
                                    className={cn(
                                      "absolute flex items-center justify-center",
                                      "transition-all duration-200 cursor-pointer select-none",
                                      shape,
                                      isSelected ? "ring-2 ring-primary" : "",
                                      zoneColor,
                                      "text-white font-medium"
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
                    
                    {/* Movement controls fixed */}
                    {selectedTable && (
                      <div 
                        className="absolute z-50 bg-white p-2 rounded-md border shadow-md top-4 right-4 pointer-events-auto"
                      >
                        <div className="text-xs font-medium mb-1 text-center">
                          Moving: {selectedTable.name}
                        </div>
                        <div className="grid grid-cols-3 gap-1">
                          <div className="col-start-2">
                            <Button 
                              variant="outline" 
                              size="sm"
                              className="w-7 h-7 p-0"
                              onClick={() => moveTableUp(selectedTable.id)}
                            >
                              <ArrowUp className="h-3 w-3" />
                            </Button>
                          </div>
                          
                          <div className="row-start-2 col-start-1">
                            <Button 
                              variant="outline" 
                              size="sm"
                              className="w-7 h-7 p-0"
                              onClick={() => moveTableLeft(selectedTable.id)}
                            >
                              <ArrowLeft className="h-3 w-3" />
                            </Button>
                          </div>
                          
                          <div className="row-start-2 col-start-3">
                            <Button 
                              variant="outline" 
                              size="sm"
                              className="w-7 h-7 p-0"
                              onClick={() => moveTableRight(selectedTable.id)}
                            >
                              <ArrowRight className="h-3 w-3" />
                            </Button>
                          </div>
                          
                          <div className="row-start-3 col-start-2">
                            <Button 
                              variant="outline" 
                              size="sm"
                              className="w-7 h-7 p-0"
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
                    You have unsaved changes. Click "Save Changes" when you're done.
                  </div>
                )}
                
                <div className="mt-3 text-sm text-muted-foreground">
                  <p>Click on a table on the floor plan to select it, then use the arrow buttons to position it.</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}