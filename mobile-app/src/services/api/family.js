import api from '../api';

export const familyAPI = {
  getMyGroups: () => api.get('/family/groups'),
  createGroup: (name) => api.post('/family/groups', null, { params: { name } }),
  getMembers: (groupId) => api.get(`/family/groups/${groupId}/members`),
  addMember: (groupId, { patientCode, relationship, accessLevel, customRelationship }) =>
    api.post(`/family/groups/${groupId}/members`, null, {
      params: { patientCode, relationship, accessLevel, customRelationship },
    }),
};
