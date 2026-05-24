import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { notificationAPI } from '@/api/notification'
import toast from 'react-hot-toast'
import { useEffect, useRef } from 'react'
import { useAuthStore } from '@/store/authStore'
import { connectRealtime } from '@/api/realtime'

export const useNotifications = () => {
  const queryClient = useQueryClient()
  const { user } = useAuthStore()
  const notifiedIds = useRef(new Set())

  const { data: notifications = [], isLoading, error } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const res = await notificationAPI.getUnread()
      return res?.data || []
    },
    enabled: !!user,
    refetchInterval: 60000,
  })

  const markAsReadMutation = useMutation({
    mutationFn: (id) => notificationAPI.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
    },
  })

  // Show a toast once for newly discovered unread notifications.
  useEffect(() => {
    notifications.forEach((notif) => {
      if (!notifiedIds.current.has(notif.id)) {
        notifiedIds.current.add(notif.id)
        toast.success(notif.title + ': ' + notif.message, {
          duration: 6000,
          position: 'top-right',
        })
      }
    })
  }, [notifications])

  useEffect(() => {
    if (!user?.id) return undefined

    const token = localStorage.getItem('token')
    return connectRealtime({
      token,
      userId: user.id,
      onMessage: (message, destination) => {
        queryClient.invalidateQueries({ queryKey: ['notifications'] })
        if (destination?.includes('/appointments/')) {
          queryClient.invalidateQueries({ queryKey: ['appointments'] })
        }
        if (destination?.includes('/lab-reports/')) {
          queryClient.invalidateQueries({ queryKey: ['labTests'] })
        }
        if (message?.title && message?.message) {
          toast.success(`${message.title}: ${message.message}`, {
            duration: 6000,
            position: 'top-right',
          })
        }
      },
    })
  }, [queryClient, user?.id])

  return {
    notifications,
    unreadCount: notifications.length,
    isLoading,
    error,
    isMarkingAsRead: markAsReadMutation.isPending,
    markAsRead: markAsReadMutation.mutate,
  }
}
