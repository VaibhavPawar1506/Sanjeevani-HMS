import { useMutation, useQueryClient } from '@tanstack/react-query';
import { appointmentAPI } from '../../services/api/appointment';
import { QUERY_KEYS } from '../../services/api/queryKeys';
import { Alert } from 'react-native';

export const useBookAppointment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (appointmentData) => appointmentAPI.book(appointmentData),
    onMutate: async (newAppointment) => {
      await queryClient.cancelQueries({ queryKey: [QUERY_KEYS.MY_APPOINTMENTS] });
      const previousAppointments = queryClient.getQueryData([QUERY_KEYS.MY_APPOINTMENTS]);

      queryClient.setQueryData([QUERY_KEYS.MY_APPOINTMENTS], (old) => {
        const optimisticAppointment = {
          ...newAppointment,
          id: 'temp-' + Date.now(),
          status: 'PENDING',
          createdAt: new Date().toISOString()
        };
        return old ? [optimisticAppointment, ...old] : [optimisticAppointment];
      });

      return { previousAppointments };
    },
    onError: (err, newAppointment, context) => {
      if (context?.previousAppointments) {
        queryClient.setQueryData([QUERY_KEYS.MY_APPOINTMENTS], context.previousAppointments);
      }
      Alert.alert('Error', 'Failed to book appointment');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.MY_APPOINTMENTS] });
      Alert.alert('Success', 'Appointment booked successfully!');
    },
  });
};
