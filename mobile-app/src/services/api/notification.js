import api from '../api';

export const notificationAPI = {
  getUnread: () => api.get('/notifications'),
  markAsRead: (id) => api.post(`/notifications/${id}/read`),
};
