import axiosInstance from './axios';

export const queueAPI = {
  createSession: (doctorId, departmentId, date, onlineCapacity, walkInCapacity) => 
    axiosInstance.post(`/api/queue/manage/sessions`, null, { 
      params: { doctorId, departmentId, date, onlineCapacity, walkInCapacity } 
    }),
    
  issueToken: ({ sessionId, patientId, appointmentId, type }) => 
    axiosInstance.post(`/api/queue/manage/tokens`, null, {
      params: { sessionId, patientId, appointmentId, type }
    }),
    
  checkIn: (tokenId) => 
    axiosInstance.put(`/api/queue/tokens/${tokenId}/check-in`),
    
  promoteWalkIn: (sessionId, tokenId) => 
    axiosInstance.put(`/api/queue/manage/sessions/${sessionId}/promote/${tokenId}`),
    
  markNoShow: (tokenId) => 
    axiosInstance.put(`/api/queue/manage/tokens/${tokenId}/no-show`),
    
  grantGracePeriod: (tokenId) => 
    axiosInstance.put(`/api/queue/manage/tokens/${tokenId}/grace-period`),
    
  bumpToEndOfQueue: (tokenId) => 
    axiosInstance.put(`/api/queue/manage/tokens/${tokenId}/bump`),
    
  updateDelay: (sessionId, delayMinutes) => 
    axiosInstance.put(`/api/queue/manage/sessions/${sessionId}/delay`, null, {
      params: { delayMinutes }
    }),
    
  getSession: (doctorId, date) => 
    axiosInstance.get(`/api/queue/sessions`, {
      params: { doctorId, date }
    }),
    
  getSessionTokens: (sessionId) => 
    axiosInstance.get(`/api/queue/sessions/${sessionId}/tokens`)
};
