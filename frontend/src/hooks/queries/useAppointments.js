import { useQuery } from '@tanstack/react-query';
import { appointmentAPI } from '../../api/appointment';
import { QUERY_KEYS } from '../../api/queryKeys';

export const useMyAppointments = () => {
  return useQuery({
    queryKey: [QUERY_KEYS.MY_APPOINTMENTS],
    queryFn: async () => {
      const { data } = await appointmentAPI.getMy();
      return data;
    },
  });
};
