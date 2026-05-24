import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import ScreenShell from '../../components/ScreenShell';
import patientService from '../../services/patientService';
import { theme } from '../../theme/theme';

const RecordsScreen = () => {
  const [records, setRecords] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const loadRecords = async () => {
      try {
        const [timeline, patientProfile] = await Promise.all([
          patientService.getTimeline(),
          patientService.getProfile()
        ]);
        setProfile(patientProfile);
        setRecords(timeline.medicalRecords || []);
      } catch (error) {
        setErrorMessage(error.response?.data?.message || 'Unable to load records right now.');
      } finally {
        setLoading(false);
      }
    };

    loadRecords();
  }, []);

  return (
    <ScreenShell title="Health Records" subtitle="Review diagnosis history, prescriptions, and latest vitals.">
      {loading ? (
        <View style={styles.card}>
          <ActivityIndicator color={theme.colors.primary} />
          <Text style={styles.text}>Loading records...</Text>
        </View>
      ) : errorMessage ? (
        <View style={styles.card}>
          <Text style={styles.text}>{errorMessage}</Text>
        </View>
      ) : records.length > 0 ? records.map((record) => (
        <View key={record.id} style={styles.card}>
          <Text style={styles.title}>{record.diagnosis}</Text>
          <Text style={styles.meta}>Dr. {record.doctorName} - {record.recordDate}</Text>
          <Text style={styles.text}>Symptoms: {record.symptoms || 'Not captured'}</Text>
          <Text style={styles.text}>Doctor notes: {record.doctorNotes || record.healthConditionNotes || 'No notes shared'}</Text>
          <Text style={styles.text}>Prescription: {record.prescription || 'No medicines prescribed'}</Text>
          <Text style={styles.text}>Lab recommendation: {record.labRecommendation || 'No lab tests recommended'}</Text>
          <Text style={styles.text}>Follow-up: {record.followUpDate || 'No date set'}{record.followUpNotes ? ` - ${record.followUpNotes}` : ''}</Text>
          <Text style={styles.text}>Care plan: {record.admissionRecommendation || 'OPD'} / {record.severity || 'Not graded'}</Text>
        </View>
      )) : (
        <View style={styles.card}>
          <Text style={styles.text}>No medical records found for {profile?.fullName || 'your account'}.</Text>
        </View>
      )}
    </ScreenShell>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    gap: 8
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.primary
  },
  meta: {
    color: theme.colors.textSecondary,
    fontSize: 13
  },
  text: {
    color: theme.colors.textPrimary,
    lineHeight: 20
  }
});

export default RecordsScreen;
