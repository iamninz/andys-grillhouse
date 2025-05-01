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
    
    const isReserved = reservations.some(
      reservation => 
        reservation.tableId === table.id && 
        reservation.date === date && 
        reservation.time === time &&
        (reservation.status === 'pending' || 
         reservation.status === 'confirmed' || 
         reservation.status === 'seated')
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
