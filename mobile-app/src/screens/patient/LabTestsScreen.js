import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronDown, ChevronLeft, FlaskConical, Calendar, FileText, CheckCircle2 } from 'lucide-react-native';
import patientService from '../../services/patientService';
import { useAuth } from '../../context/AuthContext';
import { theme } from '../../theme/theme';
import { getErrorMessage } from '../../utils/errors';

const DEFAULT_LABS = [
  {
    labName: 'Sanjeevani Central Laboratory',
    location: 'Main Hospital - Ground Floor',
    tests: [
      'Complete Blood Count (CBC)',
      'Lipid Profile',
      'Liver Function Test (LFT)',
      'Kidney Function Test (KFT)',
      'Thyroid Panel',
      'Blood Sugar (Fasting/Random)',
      'Urine Routine',
      'Vitamin D',
      'Vitamin B12',
      'HbA1c'
    ]
  }
];

const LabTestsScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [labs, setLabs] = useState(DEFAULT_LABS);
  const [selectedLab, setSelectedLab] = useState(DEFAULT_LABS[0]);
  const [labMenuOpen, setLabMenuOpen] = useState(false);
  const [selectedTests, setSelectedTests] = useState([]);
  const [recommendedTests, setRecommendedTests] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [reports, setReports] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [reportsData, catalogData, timelineData] = await Promise.all([
        patientService.getLabReports(),
        patientService.getLabCatalog(),
        patientService.getTimeline()
      ]);
      const availableLabs = catalogData?.length ? catalogData : DEFAULT_LABS;
      setLabs(availableLabs);
      setSelectedLab(current => availableLabs.find(lab => lab.labName === current?.labName) || availableLabs[0]);
      setReports(reportsData || []);
      setRecommendedTests(extractRecommendedTests(timelineData?.medicalRecords || []));
    } catch (error) {
      console.warn('Failed to load lab data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRequestTests = async () => {
    if (selectedTests.length === 0) {
      Alert.alert('Select tests', 'Please select at least one lab test.');
      return;
    }

    setSubmitting(true);
    try {
      await patientService.requestLabTests({
        labName: selectedLab?.labName,
        testNames: selectedTests
      });
      Alert.alert(
        'Lab request created',
        `Your request has been sent to ${selectedLab?.labName || 'the lab'}. You can track report updates here.`,
        [{ text: 'OK', onPress: () => { setSelectedTests([]); loadData(); } }]
      );
    } catch (error) {
      Alert.alert('Request failed', getErrorMessage(error, 'Unable to request lab tests right now.'));
    } finally {
      setSubmitting(false);
    }
  };

  const toggleTest = (test) => {
    setSelectedTests(current => 
      current.includes(test) 
        ? current.filter(t => t !== test) 
        : [...current, test]
    );
  };

  const selectLab = (lab) => {
    setSelectedLab(lab);
    setSelectedTests(current => current.filter(test => lab.tests.includes(test)));
    setLabMenuOpen(false);
  };

  const importRecommendations = () => {
    if (recommendedTests.length === 0) {
      Alert.alert('No recommendations', 'No doctor-recommended lab tests were found in your consultations.');
      return;
    }

    const matchingLab = labs.find(lab => recommendedTests.every(test => lab.tests.includes(test)))
      || labs.find(lab => recommendedTests.some(test => lab.tests.includes(test)))
      || selectedLab;
    const testsForLab = recommendedTests.filter(test => matchingLab.tests.includes(test));
    setSelectedLab(matchingLab);
    setSelectedTests(current => Array.from(new Set([...current, ...testsForLab])));
  };

  const requestedTests = reports.filter(r => r.status === 'REQUESTED');
  const scheduledTests = reports.filter(r => r.status === 'SCHEDULED' || r.status === 'SAMPLE_COLLECTED' || r.status === 'IN_PROGRESS');
  const completedTests = reports.filter(r => r.status === 'COMPLETED');

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Pressable style={styles.iconButton} onPress={() => navigation.goBack()}>
          <ChevronLeft color={theme.colors.textPrimary} size={24} />
        </Pressable>
        <Text style={styles.headerTitle}>Lab Tests</Text>
        <View style={styles.iconButtonPlaceholder} />
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContent} 
        showsVerticalScrollIndicator={false}
        onRefresh={loadData}
        refreshing={refreshing}
      >
        {/* Patient Info Card */}
        <View style={styles.patientCard}>
          <View style={styles.patientInfo}>
            <Text style={styles.patientName}>{user?.fullName || 'Patient'}</Text>
            <Text style={styles.patientId}>ID: {user?.patientCode || 'N/A'}</Text>
          </View>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Active</Text>
          </View>
        </View>

        <View style={styles.heroCard}>
          <View style={styles.heroIcon}>
            <FlaskConical color="#fff" size={22} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroTitle}>Lab Test Flow</Text>
            <Text style={styles.heroText}>Doctor recommends tests → Lab completes them → You access reports here.</Text>
          </View>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginVertical: 20 }} />
        ) : (
          <>
            {/* Recommended Tests */}
            <Text style={styles.sectionTitle}>Recommended by Doctor</Text>
            {requestedTests.length > 0 ? requestedTests.map((test) => (
              <View key={test.id} style={styles.testItem}>
                <View style={styles.testIconBox}>
                  <FlaskConical color={theme.colors.primary} size={20} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.testNameText}>{test.testName}</Text>
                  <Text style={styles.testMeta}>Requested on {new Date(test.createdAt).toLocaleDateString()}</Text>
                  <Text style={styles.testMeta}>{test.doctorId ? `By Dr. ${test.doctorName}` : 'Self-requested'}</Text>
                  {test.labName && <Text style={styles.testMeta}>{test.labName}</Text>}
                </View>
                <View style={styles.statusBadgePending}>
                  <Text style={styles.statusBadgeTextPending}>REQUESTED</Text>
                </View>
              </View>
            )) : <Text style={styles.helperText}>No pending recommendations.</Text>}

            {/* Scheduled & In Progress */}
            <Text style={styles.sectionTitle}>Appointments & Processing</Text>
            {scheduledTests.length > 0 ? scheduledTests.map((test) => (
              <View key={test.id} style={styles.testItem}>
                <View style={[styles.testIconBox, { backgroundColor: '#FEF08A' }]}>
                  <Calendar color="#CA8A04" size={20} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.testNameText}>{test.testName}</Text>
                  {test.scheduledDate && (
                    <Text style={styles.testMeta}>Scheduled: {new Date(test.scheduledDate).toLocaleString()}</Text>
                  )}
                  <Text style={styles.testMeta}>Status: {test.status.replaceAll('_', ' ')}</Text>
                  {test.labName && <Text style={styles.testMeta}>{test.labName}</Text>}
                </View>
                <View style={styles.statusBadgeScheduled}>
                  <Text style={styles.statusBadgeTextScheduled}>{test.status}</Text>
                </View>
              </View>
            )) : <Text style={styles.helperText}>No active tests in process.</Text>}

            {/* Completed Reports */}
            <Text style={styles.sectionTitle}>Lab Reports</Text>
            {completedTests.length > 0 ? completedTests.map((test) => (
              <Pressable key={test.id} style={styles.testItem} onPress={() => Alert.alert('View Report', `Result: ${test.resultSummary || 'Normal'}\nFile: ${test.fileUrl || 'Attached'}`)}>
                <View style={[styles.testIconBox, { backgroundColor: '#DCFCE7' }]}>
                  <FileText color="#15803D" size={20} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.testNameText}>{test.testName}</Text>
                  <Text style={styles.testMeta}>Completed: {new Date(test.completedAt).toLocaleDateString()}</Text>
                  {test.labName && <Text style={styles.testMeta}>{test.labName}</Text>}
                  <Text style={styles.testMeta}>Click to view details</Text>
                </View>
                <View style={styles.statusBadgeCompleted}>
                  <Text style={styles.statusBadgeTextCompleted}>COMPLETED</Text>
                </View>
              </Pressable>
            )) : <Text style={styles.helperText}>No completed reports yet.</Text>}
          </>
        )}

        {/* Self Request Section */}
        <View style={{ height: 1, backgroundColor: '#E2E8F0', marginVertical: 20 }} />
        
        <Text style={styles.sectionTitle}>Request New Test</Text>
        <View style={styles.card}>
          <Text style={styles.label}>Hospital Lab</Text>
          <Pressable style={styles.dropdownButton} onPress={() => setLabMenuOpen(open => !open)}>
            <View style={{ flex: 1 }}>
              <Text style={styles.dropdownTitle}>{selectedLab?.labName || 'Select lab'}</Text>
              <Text style={styles.dropdownSubtitle}>{selectedLab?.location || 'Hospital laboratory'}</Text>
            </View>
            <ChevronDown color={theme.colors.textSecondary} size={18} />
          </Pressable>
          {labMenuOpen && (
            <View style={styles.dropdownMenu}>
              {labs.map((lab) => (
                <Pressable key={lab.labName} style={styles.dropdownItem} onPress={() => selectLab(lab)}>
                  <Text style={styles.dropdownTitle}>{lab.labName}</Text>
                  <Text style={styles.dropdownSubtitle}>{lab.location}</Text>
                </Pressable>
              ))}
            </View>
          )}

          {recommendedTests.length > 0 && (
            <Pressable style={styles.importButton} onPress={importRecommendations}>
              <Text style={styles.importButtonText}>Import from latest consultation</Text>
            </Pressable>
          )}

          <Text style={[styles.label, { marginTop: 14 }]}>Lab Tests</Text>
          <View style={styles.testList}>
            {(selectedLab?.tests || []).map((test) => {
              const isSelected = selectedTests.includes(test);
              return (
                <Pressable 
                  key={test} 
                  style={[styles.testSelectItem, isSelected && styles.testSelectItemActive]} 
                  onPress={() => toggleTest(test)}
                >
                  <Text style={[styles.testSelectText, isSelected && styles.testSelectTextActive]}>{test}</Text>
                  {isSelected && <CheckCircle2 color={theme.colors.primary} size={16} />}
                </Pressable>
              );
            })}
          </View>
          <Text style={styles.helperText}>{selectedTests.length} selected. You can select multiple tests before submitting.</Text>

          <Pressable
            style={[styles.submitButton, (submitting || selectedTests.length === 0) && styles.submitButtonDisabled]}
            disabled={submitting || selectedTests.length === 0}
            onPress={handleRequestTests}
          >
            <Text style={styles.submitButtonText}>{submitting ? 'Submitting...' : 'Submit Request'}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const normalizeTestName = (value) => {
  if (!value) return '';
  const cleaned = value
    .replace(/\([^)]*\)/g, '')
    .split('-')[0]
    .trim()
    .toLowerCase();

  const aliases = {
    cbc: 'Complete Blood Count (CBC)',
    'complete blood count': 'Complete Blood Count (CBC)',
    thyroid: 'Thyroid Panel',
    'thyroid panel': 'Thyroid Panel',
    lipid: 'Lipid Profile',
    'lipid profile': 'Lipid Profile',
    lft: 'Liver Function Test (LFT)',
    'liver function test': 'Liver Function Test (LFT)',
    kft: 'Kidney Function Test (KFT)',
    'kidney function test': 'Kidney Function Test (KFT)',
    hba1c: 'HbA1c',
    'blood sugar': 'Blood Sugar (Fasting/Random)',
    'urine routine': 'Urine Routine',
    'vitamin d': 'Vitamin D',
    'vitamin b12': 'Vitamin B12'
  };

  return aliases[cleaned] || value.split('-')[0].trim();
};

const extractRecommendedTests = (records) => {
  const tests = [];
  records
    .filter(record => record.labTestRecommended || record.labTestType)
    .forEach(record => {
      const source = record.labTestType || record.labRecommendation || '';
      source.split(',').forEach(item => {
        const normalized = normalizeTestName(item);
        if (normalized && normalized.toLowerCase() !== 'lab test') {
          tests.push(normalized);
        }
      });
    });

  return Array.from(new Set(tests));
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: theme.colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff'
  },
  iconButton: { padding: 8 },
  iconButtonPlaceholder: { width: 40 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: theme.colors.textPrimary },
  scrollContent: { padding: theme.spacing.lg, paddingBottom: 40 },
  patientCard: {
    backgroundColor: '#fff',
    borderRadius: theme.radius.md,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  patientInfo: { flex: 1 },
  patientName: { fontSize: 16, fontWeight: '800', color: theme.colors.textPrimary },
  patientId: { fontSize: 13, color: theme.colors.textSecondary, marginTop: 2 },
  badge: { backgroundColor: '#DCFCE7', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  badgeText: { color: '#15803D', fontSize: 11, fontWeight: '800' },
  heroCard: {
    backgroundColor: theme.colors.primaryLight,
    borderRadius: theme.radius.lg,
    padding: 18,
    flexDirection: 'row',
    gap: 14,
    alignItems: 'center',
    marginBottom: 20
  },
  heroIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center'
  },
  heroTitle: { fontSize: 18, fontWeight: '800', color: theme.colors.textPrimary },
  heroText: { marginTop: 4, color: theme.colors.textSecondary, lineHeight: 18, fontSize: 12 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: theme.colors.textPrimary, marginTop: 16, marginBottom: 8 },
  testItem: {
    backgroundColor: '#fff',
    borderRadius: theme.radius.md,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  testIconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center'
  },
  testNameText: { fontSize: 14, fontWeight: '800', color: theme.colors.textPrimary },
  testMeta: { fontSize: 11, color: theme.colors.textSecondary, marginTop: 1 },
  statusBadgePending: { backgroundColor: '#EFF6FF', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  statusBadgeTextPending: { color: '#1D4ED8', fontSize: 10, fontWeight: '800' },
  statusBadgeScheduled: { backgroundColor: '#FEF08A', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  statusBadgeTextScheduled: { color: '#CA8A04', fontSize: 10, fontWeight: '800' },
  statusBadgeCompleted: { backgroundColor: '#DCFCE7', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  statusBadgeTextCompleted: { color: '#15803D', fontSize: 10, fontWeight: '800' },
  card: {
    backgroundColor: '#fff',
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border
  },
  label: { fontSize: 14, fontWeight: '800', color: theme.colors.textPrimary, marginBottom: 10 },
  input: {
    minHeight: 100,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: theme.colors.textPrimary,
    backgroundColor: '#fff'
  },
  helperText: { fontSize: 12, color: theme.colors.textSecondary, marginTop: 4 },
  dropdownButton: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F8FAFC'
  },
  dropdownMenu: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    marginTop: 8,
    overflow: 'hidden'
  },
  dropdownItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    backgroundColor: '#fff'
  },
  dropdownTitle: { fontSize: 13, fontWeight: '800', color: theme.colors.textPrimary },
  dropdownSubtitle: { fontSize: 11, color: theme.colors.textSecondary, marginTop: 2 },
  importButton: {
    marginTop: 12,
    borderWidth: 1,
    borderColor: theme.colors.primary,
    borderRadius: theme.radius.sm,
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: '#EFF6FF'
  },
  importButtonText: { color: theme.colors.primary, fontWeight: '800', fontSize: 13 },
  submitButton: {
    marginTop: 16,
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.sm,
    paddingVertical: 14,
    alignItems: 'center'
  },
  submitButtonDisabled: { opacity: 0.55 },
  submitButtonText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  testList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10
  },
  testSelectItem: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4
  },
  testSelectItemActive: {
    backgroundColor: '#EFF6FF',
    borderColor: theme.colors.primary
  },
  testSelectText: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    fontWeight: '600'
  },
  testSelectTextActive: {
    color: theme.colors.primary,
    fontWeight: '700'
  }
});

export default LabTestsScreen;
