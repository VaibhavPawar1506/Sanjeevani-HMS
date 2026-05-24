import api from '../api';

export const wellnessAPI = {
  getPlan: () => api.get('/wellness/plan'),
};
