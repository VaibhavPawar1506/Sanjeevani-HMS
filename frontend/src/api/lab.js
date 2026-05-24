import api from '@/api'

export const labAPI = {
  getCatalog: () => api.get('/lab/catalog'),
  requestTest: (data) => api.post('/lab/request', data),
  scheduleTest: (id, scheduledDate) => api.put(`/lab/${id}/schedule`, null, { params: { scheduledDate } }),
  collectSample: (id) => api.put(`/lab/${id}/collect`),
  uploadReport: (id, resultSummary, fileUrl) =>
    api.put(`/lab/${id}/upload-report`, null, { params: { resultSummary, fileUrl } }),
  getMyReports: () => api.get('/lab/reports/my'),
  getPatientReports: (patientIdentifier) => api.get(`/lab/reports/patient/${encodeURIComponent(patientIdentifier)}`),
  getDoctorReports: () => api.get('/lab/reports/doctor'),
  getPending: () => api.get('/lab/pending'),
}
