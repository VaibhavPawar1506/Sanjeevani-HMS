import api from '../api';

export const labAPI = {
  getCatalog: () => api.get('/lab/catalog'),
  getMyReports: () => api.get('/lab/reports/my'),
};
