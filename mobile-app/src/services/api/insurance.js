import api from '../api';

export const insuranceAPI = {
  getMyClaims: () => api.get('/insurance/my'),
};
