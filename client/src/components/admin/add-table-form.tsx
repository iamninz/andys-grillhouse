import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus } from "lucide-react";
import { 
  Select, 
  SelectTrigger, 
  SelectValue, 
  SelectContent, 
  SelectItem 
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { TABLE_ZONES } from "@/lib/constants";

interface AddTableFormProps {
  onTableAdded: () => void;
}

export default function AddTableForm({ onTableAdded }: AddTableFormProps) {
  const { toast } = useToast();
  const [tableName, setTableName] = useState("");
  const [capacity, setCapacity] = useState("2");
  const [shape, setShape] = useState("rectangle-short");
  const [zone, setZone] = useState(TABLE_ZONES[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!tableName.trim()) {
      toast({
        title: "Error",
        description: "Table name is required",
        variant: "destructive"
      });
      return;
    }
    
    try {
      setIsSubmitting(true);
      
      // Determine dimensions based on shape
      let width = 80;
      let height = 60;
      
      if (shape === 'circle') {
        width = 60;
        height = 60;
      } else if (shape === 'rectangle-short') {
        width = 80;
        height = 50;
      } else if (shape === 'rectangle-long') {
        width = 120;
        height = 50;
      } else if (shape === 'rectangle-long-vertical') {
        width = 50;
        height = 120;
      }
      
      const response = await fetch('/api/tables', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: tableName,
          capacity: parseInt(capacity),
          // For storage, we'll store the simplified shape name to keep compatibility
          shape: shape.startsWith('rectangle') ? 'rectangle' : shape,
          x: 100,
          y: 100,
          width,
          height,
          zone,
          isActive: true
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to create table');
      }
      
      toast({
        title: "Success",
        description: `Table ${tableName} created successfully`
      });
      
      // Reset form
      setTableName("");
      setCapacity("2");
      setShape("rectangle-short");
      setZone(TABLE_ZONES[0]);
      
      // Notify parent
      onTableAdded();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create table",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <form onSubmit={handleSubmit}>
      <div className="space-y-4">
        <div>
          <label className="block mb-2 font-medium">Table Name</label>
          <Input
            value={tableName}
            onChange={(e) => setTableName(e.target.value)}
            placeholder="T10"
          />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block mb-2 font-medium">Capacity</label>
            <Select value={capacity} onValueChange={setCapacity}>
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
            <label className="block mb-2 font-medium">Shape</label>
            <Select value={shape} onValueChange={setShape}>
              <SelectTrigger>
                <SelectValue placeholder="Select shape" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="circle">
                  ⚪ Circle
                </SelectItem>
                <SelectItem value="rectangle-short">
                  ▭ Rectangle (Short)
                </SelectItem>
                <SelectItem value="rectangle-long">
                  ▭▭ Rectangle (Long)
                </SelectItem>
                <SelectItem value="rectangle-long-vertical">
                  ▯ Rectangle (Vertical)
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        
        <div>
          <label className="block mb-2 font-medium">Zone</label>
          <Select value={zone} onValueChange={setZone}>
            <SelectTrigger>
              <SelectValue placeholder="Select zone" />
            </SelectTrigger>
            <SelectContent>
              {TABLE_ZONES.map((z) => (
                <SelectItem key={z} value={z}>
                  {z}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <Button 
          type="submit" 
          className="w-full bg-primary hover:bg-secondary mt-2"
          disabled={isSubmitting}
        >
          Add Table
        </Button>
      </div>
    </form>
  );
}