import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View, Modal, TextInput, Linking } from 'react-native';
import { Video, MessageSquare, Stethoscope, Clock, ShieldCheck, X, Sparkles } from 'lucide-react-native';
import ScreenShell from '../../components/ScreenShell';
import AppCard from '../../components/ui/AppCard';
import AppButton from '../../components/ui/AppButton';
import { theme } from '../../theme/theme';
import { appointmentAPI } from '../../services/api/appointment';
import { telemedicineAPI } from '../../services/api/telemedicine';
import { doctorAPI } from '../../services/api/doctor';
import { unwrapApiData } from '../../services/api';
import { getErrorMessage } from '../../utils/errors';

const TelemedicineScreen = ({ navigation }) => {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // AI Triage State
  const [triageModalOpen, setTriageModalOpen] = useState(false);
  const [symptomsInput, setSymptomsInput] = useState('');
  const [triageRecommendation, setTriageRecommendation] = useState('');
  const [triageLoading, setTriageLoading] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const apptsRes = await appointmentAPI.getMy();
      const rawAppts = unwrapApiData(apptsRes, []);
      // Filter for confirmed video consultations
      const videoAppts = rawAppts.filter(
        (appt) => appt.status === 'CONFIRMED' && appt.isVideo === true
      );
      setAppointments(videoAppts);

      const docsRes = await doctorAPI.getAll(0, 5);
      const rawDocs = unwrapApiData(docsRes)?.content || [];
      setDoctors(rawDocs);
    } catch (err) {
      console.warn('Unable to load telemedicine screen data:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleJoinCall = async (appointmentId) => {
    try {
      const res = await appointmentAPI.joinVideo(appointmentId);
      const updatedAppt = unwrapApiData(res);
      if (updatedAppt && updatedAppt.videoMeetingLink) {
        // Open Jitsi Meet URL securely in standard browser
        Linking.openURL(updatedAppt.videoMeetingLink);
      } else {
        Alert.alert('Link Not Found', 'Video conference room has not been generated yet. Please wait for the doctor.');
      }
    } catch (err) {
      Alert.alert('Failed to Join', getErrorMessage(err, 'Unable to enter video room.'));
    }
  };

  const handleAnalyzeSymptoms = async () => {
    if (!symptomsInput.trim()) {
      Alert.alert('Input Needed', 'Please describe your symptoms briefly.');
      return;
    }
    setTriageLoading(true);
    setTriageRecommendation('');
    try {
      const res = await telemedicineAPI.analyzeSymptoms(symptomsInput);
      const data = unwrapApiData(res);
      setTriageRecommendation(data.recommendation || 'No recommendation received.');
    } catch (err) {
      setTriageRecommendation(getErrorMessage(err, 'Unable to connect to AI Triage. Please consult a doctor.'));
    } finally {
      setTriageLoading(false);
    }
  };

  return (
    <ScreenShell 
      title="Telemedicine" 
      subtitle="Consult with top doctors from the comfort of your home."
      refreshing={refreshing}
      onRefresh={onRefresh}
    >
      {loading ? (
        <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: 20 }} />
      ) : (
        <>
          {/* Quick Actions */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Quick Services</Text>
            <View style={styles.grid}>
              <Pressable style={styles.serviceCard} onPress={() => navigation.navigate('PatientRoot', { screen: 'Appointments' })}>
                <View style={[styles.iconWrap, { backgroundColor: '#EEF2FF' }]}>
                  <Video color="#6366F1" size={24} />
                </View>
                <Text style={styles.serviceLabel}>Video Consult</Text>
                <Text style={styles.serviceSub}>Face-to-face call</Text>
              </Pressable>

              <Pressable style={styles.serviceCard} onPress={() => Alert.alert('Secure Chat', 'Chat service is active during scheduled consultations.')}>
                <View style={[styles.iconWrap, { backgroundColor: '#ECFDF5' }]}>
                  <MessageSquare color="#10B981" size={24} />
                </View>
                <Text style={styles.serviceLabel}>Chat with Doctor</Text>
                <Text style={styles.serviceSub}>Secure messaging</Text>
              </Pressable>
            </View>
          </View>

          {/* AI Symptom Checker Banner */}
          <AppCard style={styles.aiBanner}>
            <View style={styles.aiIconWrap}>
              <Sparkles color="#fff" size={24} />
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={styles.aiTitle}>AI Symptom Checker</Text>
              <Text style={styles.aiDesc}>Identify possible causes and get guidance on next steps instantly.</Text>
              <Pressable onPress={() => { setTriageModalOpen(true); setSymptomsInput(''); setTriageRecommendation(''); }}>
                <Text style={styles.aiLink}>Try Now →</Text>
              </Pressable>
            </View>
          </AppCard>

          {/* Upcoming Consultations */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Upcoming Video Consultations</Text>
            {appointments.length > 0 ? (
              appointments.map((item) => (
                <AppCard key={item.id} style={styles.consultCard}>
                  <View style={styles.consultInfo}>
                    <Text style={styles.docName}>Dr. {item.doctorName}</Text>
                    <Text style={styles.docSub}>{item.specialization}</Text>
                    <View style={styles.timeRow}>
                      <Clock size={14} color={theme.colors.textSecondary} />
                      <Text style={styles.timeText}>
                        {new Date(item.appointmentDateTime).toLocaleDateString()} at {new Date(item.appointmentDateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </Text>
                    </View>
                  </View>
                  <AppButton 
                    title="Join Call" 
                    onPress={() => handleJoinCall(item.id)}
                    style={styles.joinButton}
                  />
                </AppCard>
              ))
            ) : (
              <AppCard style={{ padding: 16, alignItems: 'center' }}>
                <Text style={styles.emptyText}>No upcoming consultations. Book a call to get started.</Text>
              </AppCard>
            )}
          </View>

          {/* Available Doctors */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Available Telemedicine Specialists</Text>
            {doctors.length > 0 ? doctors.map((doc) => (
              <AppCard key={doc.id} style={styles.docCard}>
                <View style={styles.docAvatarPlaceholder}>
                  <Stethoscope color={theme.colors.primary} size={20} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.docListName}>Dr. {doc.user?.fullName}</Text>
                  <Text style={styles.docListSub}>{doc.specialization}</Text>
                  <Text style={styles.docRating}>⭐ {doc.rating || '4.9'} ({doc.consultationsCount || '150+'} Consults)</Text>
                </View>
                <AppButton 
                  title="Book Call" 
                  variant="secondary"
                  onPress={() => navigation.navigate('TopDoctors')}
                  style={styles.bookButton}
                />
              </AppCard>
            )) : (
              <Text style={styles.emptyText}>No specialists loaded.</Text>
            )}
          </View>

          {/* Trust Badge */}
          <View style={styles.trustBanner}>
            <ShieldCheck color="#10B981" size={16} />
            <Text style={styles.trustText}>100% Secure & Confidential Consultations</Text>
          </View>
        </>
      )}

      {/* AI Triage Modal */}
      <Modal
        visible={triageModalOpen}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setTriageModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Sparkles color={theme.colors.primary} size={20} />
                <Text style={styles.modalTitle}>AI Symptom Triage</Text>
              </View>
              <Pressable onPress={() => setTriageModalOpen(false)} style={styles.closeButton}>
                <X color={theme.colors.textSecondary} size={20} />
              </Pressable>
            </View>

            <Text style={styles.modalSub}>Describe what you are feeling (e.g. severity, duration, and specific symptoms) to analyze urgency.</Text>

            <TextInput
              style={styles.textInput}
              placeholder="e.g. I have a dry cough, low fever, and mild headache for the last two days..."
              multiline={true}
              numberOfLines={4}
              value={symptomsInput}
              onChangeText={setSymptomsInput}
            />

            <AppButton
              title={triageLoading ? "Analyzing..." : "Analyze Symptoms"}
              onPress={handleAnalyzeSymptoms}
              disabled={triageLoading}
              style={{ marginTop: 10 }}
            />

            {triageLoading && (
              <ActivityIndicator size="small" color={theme.colors.primary} style={{ marginTop: 15 }} />
            )}

            {triageRecommendation ? (
              <View style={styles.recommendationCard}>
                <Text style={styles.recommendationTitle}>Clinical Triage Output:</Text>
                <Text style={styles.recommendationText}>{triageRecommendation}</Text>
              </View>
            ) : null}
          </View>
        </View>
      </Modal>
    </ScreenShell>
  );
};

const styles = StyleSheet.create({
  section: { gap: 12, marginBottom: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: theme.colors.textPrimary },
  grid: { flexDirection: 'row', gap: 12 },
  serviceCard: { flex: 1, backgroundColor: '#fff', borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius.md, padding: 16, gap: 8 },
  iconWrap: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  serviceLabel: { fontSize: 14, fontWeight: '700', color: theme.colors.textPrimary },
  serviceSub: { fontSize: 11, color: theme.colors.textSecondary },
  aiBanner: { backgroundColor: theme.colors.primaryLight, flexDirection: 'row', padding: 16, gap: 14, alignItems: 'center', borderRadius: theme.radius.md, borderWidth: 1, borderColor: 'rgba(99, 102, 241, 0.12)', marginBottom: 16 },
  aiIconWrap: { width: 44, height: 44, borderRadius: 12, backgroundColor: theme.colors.primary, justifyContent: 'center', alignItems: 'center' },
  aiTitle: { fontSize: 16, fontWeight: '800', color: theme.colors.textPrimary },
  aiDesc: { fontSize: 12, color: theme.colors.textSecondary, lineHeight: 16 },
  aiLink: { fontSize: 13, fontWeight: '700', color: theme.colors.primary, marginTop: 4 },
  consultCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14 },
  consultInfo: { gap: 4 },
  docName: { fontSize: 15, fontWeight: '700', color: theme.colors.textPrimary },
  docSub: { fontSize: 12, color: theme.colors.textSecondary },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  timeText: { fontSize: 12, color: theme.colors.textSecondary },
  joinButton: { paddingHorizontal: 16, paddingVertical: 8, height: 'auto' },
  emptyText: { color: theme.colors.textSecondary, fontSize: 13, textAlign: 'center' },
  docCard: { flexDirection: 'row', alignItems: 'center', padding: 12, gap: 12, marginBottom: 8 },
  docAvatarPlaceholder: { width: 40, height: 40, borderRadius: 20, backgroundColor: theme.colors.primaryLight, justifyContent: 'center', alignItems: 'center' },
  docListName: { fontSize: 14, fontWeight: '700', color: theme.colors.textPrimary },
  docListSub: { fontSize: 11, color: theme.colors.textSecondary },
  docRating: { fontSize: 11, color: theme.colors.textSecondary, marginTop: 2 },
  bookButton: { paddingHorizontal: 12, paddingVertical: 6, height: 'auto' },
  trustBanner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10 },
  trustText: { fontSize: 11, color: theme.colors.textSecondary, fontWeight: '600' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 16 },
  modalContent: { backgroundColor: '#fff', borderRadius: theme.radius.md, width: '100%', padding: 20, gap: 12 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modalTitle: { fontSize: 18, fontWeight: '800', color: theme.colors.textPrimary },
  closeButton: { padding: 4 },
  modalSub: { fontSize: 12, color: theme.colors.textSecondary, lineHeight: 16 },
  textInput: { borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius.sm, padding: 12, minHeight: 80, fontSize: 14, textAlignVertical: 'top' },
  recommendationCard: { backgroundColor: '#F8FAFC', borderLeftWidth: 4, borderLeftColor: theme.colors.primary, borderRadius: theme.radius.sm, padding: 12, marginTop: 10, gap: 4 },
  recommendationTitle: { fontSize: 13, fontWeight: '700', color: theme.colors.textPrimary },
  recommendationText: { fontSize: 13, color: theme.colors.textSecondary, lineHeight: 18 }
});

export default TelemedicineScreen;
