import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CalendarX, Plus, Trash2, Calendar } from "lucide-react";
import { format } from "date-fns";

interface BlockedDate {
  id: number;
  date: string;
  reason?: string;
  createdAt: string;
}

export default function BlockedDates() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [newDate, setNewDate] = useState("");
  const [newReason, setNewReason] = useState("");

  // Get today's date for minimum date validation
  const today = new Date().toISOString().split("T")[0];

  // Fetch blocked dates
  const { data: blockedDates = [], isLoading } = useQuery<BlockedDate[]>({
    queryKey: ["/api/blocked-dates"],
  });

  // Block date mutation
  const blockDateMutation = useMutation({
    mutationFn: async (data: { date: string; reason?: string }) => {
      console.log('Sending block date request:', data);
      const response = await apiRequest("POST", "/api/blocked-dates", data);
      console.log('Block date response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Block date error response:', errorText);
        throw new Error(errorText || 'Failed to block date');
      }
      
      const result = await response.json();
      console.log('Block date success result:', result);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blocked-dates"] });
      setNewDate("");
      setNewReason("");
      toast({
        title: "Date blocked successfully",
        description: "Bookings are now disabled for this date.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to block date",
        description: error.message || "An error occurred",
        variant: "destructive",
      });
    },
  });

  // Unblock date mutation
  const unblockDateMutation = useMutation({
    mutationFn: async (date: string) => {
      await apiRequest("DELETE", `/api/blocked-dates/${date}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blocked-dates"] });
      toast({
        title: "Date unblocked successfully",
        description: "Bookings are now enabled for this date.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to unblock date",
        description: error.message || "An error occurred",
        variant: "destructive",
      });
    },
  });

  const handleBlockDate = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newDate) {
      toast({
        title: "Date required",
        description: "Please select a date to block.",
        variant: "destructive",
      });
      return;
    }

    blockDateMutation.mutate({
      date: newDate,
      reason: newReason || undefined,
    });
  };

  const handleUnblockDate = (date: string) => {
    unblockDateMutation.mutate(date);
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), "EEEE, MMMM d, yyyy");
    } catch {
      return dateString;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <CalendarX className="h-6 w-6 text-[#7d0910]" />
        <div>
          <h2 className="font-heading text-2xl font-bold">Blocked Dates</h2>
          <p className="text-gray-600">Disable bookings for specific dates</p>
        </div>
      </div>

      {/* Add New Blocked Date */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Block New Date
          </CardTitle>
          <CardDescription>
            Prevent customers from making reservations on specific dates (holidays, maintenance, special events, etc.)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleBlockDate} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="date" className="block text-sm font-medium mb-2">
                  Date to Block
                </label>
                <Input
                  id="date"
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  min={today}
                  required
                />
              </div>
              <div>
                <label htmlFor="reason" className="block text-sm font-medium mb-2">
                  Reason (Optional)
                </label>
                <Input
                  id="reason"
                  placeholder="e.g., Christmas Day, Kitchen Maintenance"
                  value={newReason}
                  onChange={(e) => setNewReason(e.target.value)}
                />
              </div>
            </div>
            <Button 
              type="submit" 
              disabled={blockDateMutation.isPending}
              className="bg-[#7d0910] hover:bg-[#bc8379] text-white"
            >
              {blockDateMutation.isPending ? "Blocking..." : "Block Date"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Blocked Dates List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Currently Blocked Dates
          </CardTitle>
          <CardDescription>
            {blockedDates.length} date{blockedDates.length !== 1 ? 's' : ''} currently blocked
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#7d0910]"></div>
              <p className="mt-2 text-gray-600">Loading blocked dates...</p>
            </div>
          ) : blockedDates.length === 0 ? (
            <div className="text-center py-8">
              <CalendarX className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No blocked dates</h3>
              <p className="text-gray-600">All dates are currently available for bookings.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {blockedDates.map((blockedDate) => (
                <div
                  key={blockedDate.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <h4 className="font-medium">{formatDate(blockedDate.date)}</h4>
                      <Badge variant="destructive" className="text-xs">
                        Blocked
                      </Badge>
                    </div>
                    {blockedDate.reason && (
                      <p className="text-sm text-gray-600">{blockedDate.reason}</p>
                    )}
                    <p className="text-xs text-gray-500">
                      Blocked on {format(new Date(blockedDate.createdAt), "MMM d, yyyy 'at' h:mm a")}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleUnblockDate(blockedDate.date)}
                    disabled={unblockDateMutation.isPending}
                    className="flex items-center gap-2 text-red-600 border-red-200 hover:bg-red-50"
                  >
                    <Trash2 className="h-3 w-3" />
                    Unblock
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}