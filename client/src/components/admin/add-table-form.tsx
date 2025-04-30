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

interface AddTableFormProps {
  onTableAdded: () => void;
}

export default function AddTableForm({ onTableAdded }: AddTableFormProps) {
  const { toast } = useToast();
  const [tableName, setTableName] = useState("");
  const [capacity, setCapacity] = useState("2");
  const [shape, setShape] = useState("rectangle");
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
      
      const response = await fetch('/api/tables', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: tableName,
          capacity: parseInt(capacity),
          shape,
          x: 100,
          y: 100,
          width: shape === 'circle' ? 60 : 80,
          height: shape === 'circle' ? 60 : 60,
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
      setShape("rectangle");
      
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
    <Card className="bg-[#f8f5f1]">
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit}>
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <Plus className="h-6 w-6" />
            Add New Table
          </h2>
          
          <div className="space-y-4">
            <div>
              <label className="block mb-2 font-medium">Table Name</label>
              <Input
                value={tableName}
                onChange={(e) => setTableName(e.target.value)}
                placeholder="T10"
                className="bg-[#f2ece3]"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block mb-2 font-medium">Capacity</label>
                <Select value={capacity} onValueChange={setCapacity}>
                  <SelectTrigger className="bg-[#f2ece3]">
                    <SelectValue placeholder="Select capacity" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 Person</SelectItem>
                    <SelectItem value="2">2 People</SelectItem>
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
                  <SelectTrigger className="bg-[#f2ece3]">
                    <SelectValue placeholder="Select shape" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="circle">
                      ⚪ Circle
                    </SelectItem>
                    <SelectItem value="rectangle">
                      ▭ Rectangle
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <Button 
              type="submit" 
              className="w-full bg-[#8b4513] hover:bg-[#703a14] mt-2"
              disabled={isSubmitting}
            >
              Add Table
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}