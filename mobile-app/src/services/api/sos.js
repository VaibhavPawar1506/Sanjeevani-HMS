import api from '../api';

export const sosAPI = {
  trigger: (data) => api.post('/sos/trigger', data),
  getActive: () => api.get('/sos/active'),
};
