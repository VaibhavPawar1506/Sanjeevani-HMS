import { useQuery } from '@tanstack/react-query';
import { appointmentAPI } from '../../services/api/appointment';
import { QUERY_KEYS } from '../../services/api/queryKeys';
import { unwrapApiData } from '../../services/api';

export const useMyAppointments = () => {
  return useQuery({
    queryKey: [QUERY_KEYS.MY_APPOINTMENTS],
    queryFn: async () => {
      const response = await appointmentAPI.getMy();
      return unwrapApiData(response, []);
    },
  });
};
