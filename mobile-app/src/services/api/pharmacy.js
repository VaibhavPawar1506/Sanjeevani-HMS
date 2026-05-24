import api from '../api';

export const pharmacyAPI = {
  getAll: (page = 0, size = 50, params = {}) =>
    api.get('/medicines', { params: { page, size, ...params } }),
  getById: (id) => api.get(`/medicines/${id}`),

  createOrder: (orderData) => api.post('/pharmacy/orders', orderData),
  initiatePayment: (orderId) => api.post(`/pharmacy/orders/${orderId}/initiate-payment`),
  verifyPayment: (orderId, paymentData) => api.post(`/pharmacy/orders/${orderId}/verify-payment`, paymentData),
  getMyOrders: () => api.get('/pharmacy/orders/my'),
};
