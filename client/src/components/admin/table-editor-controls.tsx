import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { TableWithStatus } from "@/lib/types";
import { TABLE_SIZES, TABLE_ZONES } from "@/lib/constants";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, Edit, Circle, Square } from "lucide-react";

// Form schema for new table
const tableFormSchema = z.object({
  name: z.string().min(1, "Table name is required"),
  capacity: z.number().min(1, "Capacity must be at least 1"),
  shape: z.enum(["circle", "rectangle"]),
  zone: z.string().default(TABLE_ZONES[0]),
});

type TableFormValues = z.infer<typeof tableFormSchema>;

interface TableEditorControlsProps {
  addTable: (tableData: {
    name: string;
    capacity: number;
    shape: string;
    width: number;
    height: number;
    zone: string;
  }) => Promise<void>;
  selectedTable: TableWithStatus | null;
  deleteTable: (id: number) => Promise<void>;
  updateTable: {
    mutateAsync: (data: { id: number; data: any }) => Promise<any>;
    isPending: boolean;
  };
  isLoading: boolean;
}

export default function TableEditorControls({
  addTable,
  selectedTable,
  deleteTable,
  updateTable,
  isLoading
}: TableEditorControlsProps) {
  const [isEditing, setIsEditing] = useState(false);
  
  // Set up form for new table
  const form = useForm<TableFormValues>({
    resolver: zodResolver(tableFormSchema),
    defaultValues: {
      name: "",
      capacity: 2,
      shape: "circle",
      zone: TABLE_ZONES[0],
    },
  });
  
  // Set up form for editing table
  const editForm = useForm<TableFormValues>({
    resolver: zodResolver(tableFormSchema),
    defaultValues: {
      name: selectedTable?.name || "",
      capacity: selectedTable?.capacity || 2,
      shape: selectedTable?.shape as "circle" | "rectangle" || "circle",
      zone: selectedTable?.zone || TABLE_ZONES[0],
    },
  });
  
  // Reset edit form when selected table changes
  if (selectedTable && !isEditing) {
    editForm.reset({
      name: selectedTable.name,
      capacity: selectedTable.capacity,
      shape: selectedTable.shape as "circle" | "rectangle",
      zone: selectedTable.zone || TABLE_ZONES[0],
    });
  }
  
  // Handle adding a new table
  const onSubmit = async (values: TableFormValues) => {
    const { name, capacity, shape, zone } = values;
    
    // Get dimensions based on capacity and shape
    const tableSizeKey = Math.min(6, Math.max(2, capacity)) as keyof typeof TABLE_SIZES;
    const dimensions = TABLE_SIZES[tableSizeKey];
    
    await addTable({
      name,
      capacity,
      shape,
      width: dimensions.width,
      height: dimensions.height,
      zone,
    });
    
    form.reset();
  };
  
  // Handle updating a table
  const onEditSubmit = async (values: TableFormValues) => {
    if (!selectedTable) return;
    
    try {
      const { name, capacity, shape, zone } = values;
      
      // Get dimensions based on capacity and shape
      const tableSizeKey = Math.min(6, Math.max(2, capacity)) as keyof typeof TABLE_SIZES;
      const dimensions = TABLE_SIZES[tableSizeKey];
      
      await updateTable.mutateAsync({
        id: selectedTable.id,
        data: {
          name,
          capacity,
          shape,
          width: dimensions.width,
          height: dimensions.height,
          zone,
        }
      });
      
      setIsEditing(false);
    } catch (error) {
      console.error("Failed to update table:", error);
    }
  };
  
  return (
    <div className="space-y-6">
      {/* Add New Table */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading flex items-center">
            <Plus className="h-5 w-5 mr-2" />
            Add New Table
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Table Name</FormLabel>
                    <FormControl>
                      <Input placeholder="T10" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="capacity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Capacity</FormLabel>
                      <Select
                        onValueChange={(value) => field.onChange(parseInt(value))}
                        defaultValue={field.value.toString()}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select capacity" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                            <SelectItem key={num} value={num.toString()}>
                              {num} {num === 1 ? "Person" : "People"}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="shape"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Shape</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select shape" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="circle" className="flex items-center">
                            <div className="flex items-center">
                              <Circle className="h-4 w-4 mr-2" />
                              Circle
                            </div>
                          </SelectItem>
                          <SelectItem value="rectangle" className="flex items-center">
                            <div className="flex items-center">
                              <Square className="h-4 w-4 mr-2" />
                              Rectangle
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <FormField
                control={form.control}
                name="zone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Zone</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select zone" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {TABLE_ZONES.map((zone) => (
                          <SelectItem key={zone} value={zone}>
                            {zone}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <Button 
                type="submit" 
                className="w-full bg-primary hover:bg-secondary"
                disabled={isLoading}
              >
                Add Table
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      
      {/* Selected Table */}
      <Card className={selectedTable ? "" : "opacity-50"}>
        <CardHeader>
          <CardTitle className="font-heading flex items-center">
            <Edit className="h-5 w-5 mr-2" />
            Selected Table
          </CardTitle>
        </CardHeader>
        
        {!selectedTable ? (
          <CardContent className="text-center py-6">
            <p className="text-neutral-dark">No table selected</p>
            <p className="text-sm text-neutral-dark mt-2">
              Click on a table in the floor plan to select it
            </p>
          </CardContent>
        ) : isEditing ? (
          // Edit form
          <CardContent>
            <Form {...editForm}>
              <form onSubmit={editForm.handleSubmit(onEditSubmit)} className="space-y-4">
                <FormField
                  control={editForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Table Name</FormLabel>
                      <FormControl>
                        <Input placeholder="T10" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={editForm.control}
                    name="capacity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Capacity</FormLabel>
                        <Select
                          onValueChange={(value) => field.onChange(parseInt(value))}
                          defaultValue={field.value.toString()}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select capacity" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                              <SelectItem key={num} value={num.toString()}>
                                {num} {num === 1 ? "Person" : "People"}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={editForm.control}
                    name="shape"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Shape</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select shape" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="circle" className="flex items-center">
                              <div className="flex items-center">
                                <Circle className="h-4 w-4 mr-2" />
                                Circle
                              </div>
                            </SelectItem>
                            <SelectItem value="rectangle" className="flex items-center">
                              <div className="flex items-center">
                                <Square className="h-4 w-4 mr-2" />
                                Rectangle
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <FormField
                  control={editForm.control}
                  name="zone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Zone</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select zone" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {TABLE_ZONES.map((zone) => (
                            <SelectItem key={zone} value={zone}>
                              {zone}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="flex gap-2">
                  <Button 
                    type="button" 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => setIsEditing(false)}
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    className="flex-1 bg-primary hover:bg-secondary"
                    disabled={updateTable.isPending}
                  >
                    Save Changes
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        ) : (
          // Display table details
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <div className="text-neutral-dark font-medium">ID:</div>
                <div>{selectedTable.id}</div>
                
                <div className="text-neutral-dark font-medium">Name:</div>
                <div>{selectedTable.name}</div>
                
                <div className="text-neutral-dark font-medium">Capacity:</div>
                <div>{selectedTable.capacity} people</div>
                
                <div className="text-neutral-dark font-medium">Shape:</div>
                <div className="capitalize flex items-center">
                  {selectedTable.shape === "circle" ? (
                    <Circle className="h-4 w-4 mr-2" />
                  ) : (
                    <Square className="h-4 w-4 mr-2" />
                  )}
                  {selectedTable.shape}
                </div>
                
                <div className="text-neutral-dark font-medium">Position:</div>
                <div>x: {selectedTable.x}, y: {selectedTable.y}</div>
                
                <div className="text-neutral-dark font-medium">Size:</div>
                <div>{selectedTable.width}×{selectedTable.height}</div>
                
                <div className="text-neutral-dark font-medium">Zone:</div>
                <div>{selectedTable.zone || TABLE_ZONES[0]}</div>
              </div>
              
              <div className="flex gap-2 pt-2">
                <Button 
                  className="flex-1 bg-primary hover:bg-secondary"
                  onClick={() => setIsEditing(true)}
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Table
                </Button>
                <Button 
                  variant="destructive" 
                  className="flex-1"
                  onClick={() => deleteTable(selectedTable.id)}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </Button>
              </div>
            </div>
          </CardContent>
        )}
      </Card>
      
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-amber-800">
        <h3 className="font-bold mb-2">Tip:</h3>
        <ul className="list-disc list-inside space-y-1">
          <li>Drag tables to position them on the floor plan</li>
          <li>Click on a table to select and edit it</li>
          <li>Changes to position are saved when you click "Save Layout"</li>
        </ul>
      </div>
    </div>
  );
}
