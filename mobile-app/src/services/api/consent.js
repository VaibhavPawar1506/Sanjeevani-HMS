import api from '../api';

export const consentAPI = {
  getMyConsents: () => api.get('/consent/my'),
  grantConsent: (patientId, purpose, version = '1.0') => 
    api.post(`/consent/${patientId}/grant?purpose=${purpose}&version=${version}`),
  revokeConsent: (patientId, purpose) => 
    api.post(`/consent/${patientId}/revoke?purpose=${purpose}`),
};
