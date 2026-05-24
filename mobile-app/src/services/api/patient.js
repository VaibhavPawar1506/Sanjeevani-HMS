import api from '../api';

export const patientAPI = {
  getMyProfile: () => api.get('/patients/me'),
};
