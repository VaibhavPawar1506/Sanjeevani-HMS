import api from '../api';

export const billingAPI = {
  pay: (id, data) => api.put(`/bills/${id}/pay`, data),
  getMy: () => api.get('/bills/my'),
  initiatePayment: (id, idempotencyKey) => 
    api.post(`/bills/${id}/initiate-payment${idempotencyKey ? `?idempotencyKey=${idempotencyKey}` : ''}`),
};
