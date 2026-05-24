import { useMutation, useQueryClient } from '@tanstack/react-query';
import { appointmentAPI } from '../../api/appointment';
import { QUERY_KEYS } from '../../api/queryKeys';
import toast from 'react-hot-toast';

export const useBookAppointment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (appointmentData) => appointmentAPI.book(appointmentData),
    // Optimistic update
    onMutate: async (newAppointment) => {
      // Cancel any outgoing refetches (so they don't overwrite our optimistic update)
      await queryClient.cancelQueries({ queryKey: [QUERY_KEYS.MY_APPOINTMENTS] });

      // Snapshot the previous value
      const previousAppointments = queryClient.getQueryData([QUERY_KEYS.MY_APPOINTMENTS]);

      // Optimistically update to the new value
      queryClient.setQueryData([QUERY_KEYS.MY_APPOINTMENTS], (old) => {
        const optimisticAppointment = {
          ...newAppointment,
          id: 'temp-' + Date.now(),
          status: 'PENDING',
          createdAt: new Date().toISOString()
        };
        return old ? [optimisticAppointment, ...old] : [optimisticAppointment];
      });

      // Return a context object with the snapshotted value
      return { previousAppointments };
    },
    // If the mutation fails, use the context returned from onMutate to roll back
    onError: (err, newAppointment, context) => {
      if (context?.previousAppointments) {
        queryClient.setQueryData([QUERY_KEYS.MY_APPOINTMENTS], context.previousAppointments);
      }
      toast.error('Failed to book appointment');
    },
    // Always refetch after error or success:
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.MY_APPOINTMENTS] });
      toast.success('Appointment booked successfully!');
    },
  });
};
