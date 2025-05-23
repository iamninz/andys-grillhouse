import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Reservation, Table } from '@shared/schema';
import { ReservationWithTable } from '@/lib/types';

export const useReservations = (date?: string | null) => {
  const queryClient = useQueryClient();
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
  
  // Fetch all reservations or reservations for a specific date
  const queryKey = date ? [`/api/reservations?date=${date}`] : ['/api/reservations'];
  
  const { data: reservations = [], isLoading, error } = useQuery<Reservation[]>({
    queryKey: queryKey,
  });
  
  // Fetch tables to join with reservations
  const { data: tables = [] } = useQuery<Table[]>({
    queryKey: ['/api/tables'],
  });
  
  // Combine reservations with table information
  const reservationsWithTables: ReservationWithTable[] = reservations.map(reservation => {
    const table = tables.find(t => t.id === reservation.tableId);
    return {
      ...reservation,
      tableName: table ? table.name : undefined
    };
  });
  
  // Create a new reservation
  const createReservation = useMutation({
    mutationFn: async (newReservation: Omit<Reservation, 'id' | 'createdAt' | 'status'>) => {
      const response = await apiRequest('POST', '/api/reservations', newReservation);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/reservations'] });
    },
  });
  
  // Update a reservation
  const updateReservation = useMutation({
    mutationFn: async ({
      id,
      data
    }: {
      id: number;
      data: Partial<Omit<Reservation, 'id' | 'createdAt'>>;
    }) => {
      const response = await apiRequest('PUT', `/api/reservations/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/reservations'] });
    },
  });
  
  // Delete a reservation
  const deleteReservation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest('DELETE', `/api/reservations/${id}`);
      return id;
    },
    onSuccess: () => {
      // Invalidate all reservation queries (including date-filtered ones)
      queryClient.invalidateQueries({ 
        predicate: (query) => query.queryKey[0] === '/api/reservations' || 
                              (typeof query.queryKey[0] === 'string' && query.queryKey[0].startsWith('/api/reservations'))
      });
    },
  });
  
  return {
    reservations: reservationsWithTables,
    isLoading,
    error,
    selectedReservation,
    setSelectedReservation,
    createReservation,
    updateReservation,
    deleteReservation
  };
};
