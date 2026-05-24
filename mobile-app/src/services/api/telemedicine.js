import api from '../api';

export const telemedicineAPI = {
  analyzeSymptoms: (symptoms) => api.post('/telemedicine/triage', { symptoms }),
  createRoom: (appointmentId) => api.post(`/telemedicine/rooms/${appointmentId}`),
  getJoinToken: (roomName, participantName) => 
    api.get(`/telemedicine/rooms/${roomName}/token?participantName=${encodeURIComponent(participantName)}`),
};
