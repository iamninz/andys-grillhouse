import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Table, Reservation } from '@shared/schema';
import { TableWithStatus } from '@/lib/types';

export const useTables = (date?: string, time?: string) => {
  const queryClient = useQueryClient();
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  
  // Fetch all tables
  const { data: tables = [], isLoading: isLoadingTables } = useQuery<Table[]>({
    queryKey: ['/api/tables'],
  });
  
  // Fetch reservations for the selected date
  const { data: reservations = [], isLoading: isLoadingReservations } = useQuery<Reservation[]>({
    queryKey: date ? [`/api/reservations?date=${date}`] : ['/api/reservations'],
    enabled: !!date, // Only run this query if date is provided
  });
  
  // Mark tables as available, reserved, or selected
  const tablesWithStatus: TableWithStatus[] = tables.map(table => {
    // Ensure shape has a default value if it's null
    const tableWithDefaults = {
      ...table,
      shape: table.shape || "circle"
    };
    
    // Helper function to check if a reservation is still active (within 2-hour seating window)
    const isReservationActive = (reservation: any) => {
      if (reservation.status === 'completed' || reservation.status === 'cancelled') {
        return false;
      }
      
      // If reservation is seated, check if it's been more than 2 hours
      if (reservation.status === 'seated') {
        const reservationDateTime = new Date(`${reservation.date}T${reservation.time}`);
        const now = new Date();
        const twoHoursInMs = 2 * 60 * 60 * 1000; // 2 hours in milliseconds
        
        // If more than 2 hours have passed since the reservation time, table is available
        return (now.getTime() - reservationDateTime.getTime()) < twoHoursInMs;
      }
      
      // For pending and confirmed reservations, they're active
      return reservation.status === 'pending' || reservation.status === 'confirmed';
    };

    const isReserved = reservations.some(
      reservation => 
        reservation.tableId === table.id && 
        reservation.date === date && 
        reservation.time === time &&
        isReservationActive(reservation)
    );
    
    const isSelected = selectedTable?.id === table.id;
    
    let status: 'available' | 'reserved' | 'selected' = 'available';
    
    if (isSelected) {
      status = 'selected';
    } else if (isReserved) {
      status = 'reserved';
    }
    
    return {
      ...tableWithDefaults,
      status
    };
  });
  
  // Create a new table
  const createTable = useMutation({
    mutationFn: async (newTable: Omit<Table, 'id'>) => {
      const response = await apiRequest('POST', '/api/tables', newTable);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tables'] });
    },
  });
  
  // Update a table
  const updateTable = useMutation({
    mutationFn: async ({
      id,
      data
    }: {
      id: number;
      data: Partial<Omit<Table, 'id'>>;
    }) => {
      const response = await apiRequest('PUT', `/api/tables/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tables'] });
    },
  });
  
  // Delete a table
  const deleteTable = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest('DELETE', `/api/tables/${id}`);
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tables'] });
    },
  });
  
  return {
    tables: tablesWithStatus,
    isLoading: isLoadingTables || isLoadingReservations,
    selectedTable,
    setSelectedTable,
    createTable,
    updateTable,
    deleteTable
  };
};
