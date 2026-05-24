import { useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationAPI } from '../services/api/notification';
import { useAuth } from '../context/AuthContext';
import { storage } from '../services/storage';
import { connectRealtime } from '../services/realtime';

export const useNotifications = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const { data: notifications = [], isLoading, error, refetch } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const res = await notificationAPI.getUnread();
      const data = res?.data;
      // Ensure we always return an array
      return Array.isArray(data) ? data : [];
    },
    enabled: !!user,
    refetchInterval: 60000,
  });

  const markAsReadMutation = useMutation({
    mutationFn: (id) => notificationAPI.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  useEffect(() => {
    if (!user?.userId) return undefined;

    let unsubscribe = () => {};
    let mounted = true;

    storage.getToken().then((token) => {
      if (!mounted) return;
      unsubscribe = connectRealtime({
        token,
        userId: user.userId,
        onMessage: (_message, destination) => {
          queryClient.invalidateQueries({ queryKey: ['notifications'] });
          if (destination?.includes('/appointments/')) {
            queryClient.invalidateQueries({ queryKey: ['appointments'] });
          }
          if (destination?.includes('/lab-reports/')) {
            queryClient.invalidateQueries({ queryKey: ['labTests'] });
          }
        },
      });
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [queryClient, user?.userId]);

  return {
    notifications,
    isLoading,
    error,
    refetch,
    markAsRead: markAsReadMutation.mutate,
  };
};
