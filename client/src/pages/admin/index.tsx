import { useState } from "react";
import { format } from "date-fns";
import AdminTabs from "@/components/admin/admin-tabs";
import ReservationsTable from "@/components/admin/reservations-table";
import { useReservations } from "@/hooks/use-reservations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChevronLeft, ChevronRight, LogOut } from "lucide-react";
import ReservationDetails from "@/components/admin/reservation-details";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";

export default function Admin() {
  // Get today's date in YYYY-MM-DD format
  const today = new Date().toISOString().split('T')[0];
  
  // State for date filter and active tab
  const [selectedDate, setSelectedDate] = useState<string>(today);
  const [activeTab, setActiveTab] = useState<string>("reservations");
  
  // Auth hooks for logout functionality
  const { logoutMutation } = useAuth();
  const [_, setLocation] = useLocation();
  
  // Use null for all reservations or a specific date
  const [showAllReservations, setShowAllReservations] = useState(false);
  console.log("Selected date:", selectedDate, "Show all:", showAllReservations);
  
  const {
    reservations,
    isLoading,
    selectedReservation,
    setSelectedReservation,
    updateReservation,
    deleteReservation
  } = useReservations(showAllReservations ? null : selectedDate);
  
  // Handle date navigation
  const handleDateChange = (direction: 'prev' | 'next' | 'today') => {
    if (direction === 'today') {
      setSelectedDate(today);
      return;
    }
    
    const currentDate = new Date(selectedDate);
    const newDate = new Date(currentDate);
    
    if (direction === 'prev') {
      newDate.setDate(currentDate.getDate() - 1);
    } else {
      newDate.setDate(currentDate.getDate() + 1);
    }
    
    setSelectedDate(newDate.toISOString().split('T')[0]);
  };
  
  // Format date for display
  const formatDisplayDate = (dateString: string) => {
    const date = new Date(dateString);
    return format(date, 'MMMM d, yyyy');
  };
  
  // Handle logout
  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
      setLocation('/auth');
    } catch (error) {
      console.error('Failed to logout:', error);
    }
  };

  return (
    <div className="py-12 bg-neutral-light min-h-screen">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="font-heading text-4xl font-bold mb-2">Admin Dashboard</h1>
            <p className="text-lg text-gray-700">Manage reservations, tables, and restaurant layout</p>
          </div>
          <Button 
            variant="outline" 
            className="flex items-center gap-2 border-[#7d0910] text-[#7d0910] hover:bg-[#7d0910]/10"
            onClick={handleLogout}
            disabled={logoutMutation.isPending}
          >
            <LogOut className="h-4 w-4" />
            {logoutMutation.isPending ? "Logging out..." : "Logout"}
          </Button>
        </div>
        
        <div className="bg-white rounded-xl shadow-xl p-6 md:p-8">
          {/* Admin Tabs */}
          <AdminTabs activeTab={activeTab} setActiveTab={setActiveTab} />
          
          {/* Reservations Tab Content */}
          {activeTab === "reservations" && (
            <div>
              {/* Date Selector */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center">
                  <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => handleDateChange('prev')}
                    aria-label="Previous day"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </Button>
                  <span className="font-heading font-bold px-4 text-[#7d0910]">
                    {showAllReservations ? "All Dates" : formatDisplayDate(selectedDate)}
                  </span>
                  <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => handleDateChange('next')}
                    aria-label="Next day"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </Button>
                  {/* Removed duplicate Today button */}
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant={!showAllReservations ? "default" : "outline"}
                    size="sm"
                    onClick={() => {
                      setShowAllReservations(false);
                      setSelectedDate(today);
                    }}
                    className="mr-2"
                  >
                    Today
                  </Button>
                  <Button
                    variant={showAllReservations ? "default" : "outline"}
                    size="sm"
                    onClick={() => setShowAllReservations(true)}
                    className="mr-2"
                  >
                    All Reservations
                  </Button>
                  <Input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => {
                      setSelectedDate(e.target.value);
                      setShowAllReservations(false);
                    }}
                    className="w-auto"
                    disabled={showAllReservations}
                  />
                </div>
              </div>
              
              {/* Reservations Table and Details */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <ReservationsTable 
                    reservations={reservations}
                    isLoading={isLoading}
                    selectedReservation={selectedReservation}
                    setSelectedReservation={setSelectedReservation}
                    deleteReservation={deleteReservation}
                  />
                </div>
                <div className="lg:col-span-1">
                  <ReservationDetails
                    reservation={selectedReservation}
                    updateReservation={updateReservation}
                  />
                </div>
              </div>
            </div>
          )}
          
          {/* Table Editor Tab Content */}
          {activeTab === "table-editor" && (
            <div className="text-center py-12">
              <h3 className="font-heading text-2xl font-bold mb-4">Table Editor</h3>
              <p className="text-lg mb-6">Create and manage your restaurant's table layout</p>
              <div className="flex items-center justify-center gap-4 flex-wrap">
                <Link href="/admin/table-editor">
                  <Button className="bg-primary hover:bg-secondary text-white">
                    Open Table Editor
                  </Button>
                </Link>
                <Link href="/admin/stable-table-editor">
                  <Button className="bg-green-600 hover:bg-green-700 text-white">
                    Open Stable Table Editor (Recommended)
                  </Button>
                </Link>
              </div>
              <div className="flex items-center justify-center gap-4 flex-wrap mt-4">
                <Link href="/admin/improved-table-editor">
                  <Button className="bg-secondary hover:bg-primary text-white">
                    Open Improved Table Editor
                  </Button>
                </Link>
                <Link href="/admin/basic-table-editor">
                  <Button variant="outline">
                    Open Simple Table Editor
                  </Button>
                </Link>
              </div>
              <p className="text-sm text-muted-foreground mt-4">
                The "Stable Table Editor" is the most reliable version with the best layout and positioning controls
              </p>
            </div>
          )}
          
          {/* Settings Tab Content */}
          {activeTab === "settings" && (
            <div className="text-center py-12">
              <h3 className="font-heading text-2xl font-bold mb-4">Settings</h3>
              <p className="text-lg mb-6">This feature is coming soon!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
