import api, { unwrapApiData } from './api';
import { appointmentAPI } from './api/appointment';
import { consultationAPI } from './api/consultation';
import { labAPI } from './api/lab';
import { patientAPI } from './api/patient';

const patientService = {
  async getProfile() {
    return unwrapApiData(await patientAPI.getMyProfile(), {});
  },

  async updateProfile(data) {
    return unwrapApiData(await api.put('/patients/me', data), data);
  },

  async createDependent(data) {
    return unwrapApiData(await api.post('/patients/dependent', data), {});
  },

  async getTimeline() {
    const consultations = unwrapApiData(await consultationAPI.getMy(), []);
    return {
      medicalRecords: consultations.map((consultation) => ({
        id: consultation.id,
        diagnosis: consultation.diagnosis || 'Consultation',
        doctorName: consultation.doctorName,
        recordDate: consultation.createdAt,
        symptoms: consultation.symptomsObserved,
        doctorNotes: consultation.doctorObservations,
        healthConditionNotes: consultation.healthConditionNotes,
        followUpRecommendations: consultation.followUpRecommendations,
        followUpDate: consultation.followUpDate,
        followUpNotes: consultation.followUpNotes,
        labRecommendation: consultation.labTestRecommended
          ? `${consultation.labTestType || 'Lab test'}${consultation.labTestPreference ? ` (${consultation.labTestPreference})` : ''}${consultation.labTestReason ? ` - ${consultation.labTestReason}` : ''}`
          : '',
        labTestRecommended: consultation.labTestRecommended,
        labTestType: consultation.labTestType,
        labTestReason: consultation.labTestReason,
        labTestPreference: consultation.labTestPreference,
        admissionRecommendation: consultation.admissionRecommendation,
        severity: consultation.severity,
        prescription: (consultation.prescriptionItems || [])
          .map((item) => `${item.medicineName} ${item.dosage || ''} ${item.duration || ''} ${item.instructions || ''}`.trim())
          .join('\n'),
      }))
    };
  },

  async getAccessRequests() {
    return [];
  },

  async getAuditLogs() {
    return [];
  },

  async createAccessRequest(data) {
    throw new Error('Record-sharing access request APIs are not enabled in the backend yet.');
  },

  async bookAppointment(data) {
    return unwrapApiData(await appointmentAPI.book(data), data);
  },

  async getLabReports() {
    return unwrapApiData(await labAPI.getMyReports(), []);
  },

  async getLabCatalog() {
    return unwrapApiData(await labAPI.getCatalog(), []);
  },

  async requestLabTests(data) {
    return unwrapApiData(await api.post('/lab/request', data), data);
  }
};

export default patientService;
