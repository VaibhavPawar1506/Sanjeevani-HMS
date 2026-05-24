import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MoreVertical, TestTubeDiagonal, X, FlaskConical } from 'lucide-react-native';
import { theme } from '../../theme/theme';
import { labAPI } from '../../services/api/lab';
import { unwrapApiData } from '../../services/api';
import { getErrorMessage } from '../../utils/errors';

const ReportsScreen = () => {
  const [labReports, setLabReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedReport, setSelectedReport] = useState(null);

  const loadReports = async () => {
    try {
      setErrorMessage('');
      const res = await labAPI.getMyReports();
      setLabReports(unwrapApiData(res, []));
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Unable to load reports right now.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { loadReports(); }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadReports();
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.iconButtonPlaceholder} />
        <Text style={styles.headerTitle}>Lab Reports</Text>
        <Pressable style={styles.iconButton}>
          <MoreVertical color={theme.colors.textPrimary} size={24} />
        </Pressable>
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContent} 
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.primary} />}
      >
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Test Results</Text>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color={theme.colors.primary} />
        ) : errorMessage ? (
          <Text style={styles.helperText}>{errorMessage}</Text>
        ) : labReports.length === 0 ? (
          <Text style={styles.helperText}>No lab reports available yet.</Text>
        ) : (
          labReports.map((report) => (
            <View key={report.id} style={styles.labReportRow}>
              <View style={styles.labReportIconContainer}>
                <TestTubeDiagonal color={theme.colors.primary} size={24} />
              </View>
              <View style={styles.reportInfo}>
                <Text style={styles.reportTitle}>{report.testName}</Text>
                <Text style={styles.reportDate}>{new Date(report.requestedDate || report.createdAt).toLocaleDateString()}</Text>
                <Text style={styles.labReportMeta}>Status: {report.status}</Text>
              </View>
              <View style={styles.labReportActions}>
                <Pressable style={styles.viewLabReportButton} onPress={() => setSelectedReport(report)}>
                  <Text style={styles.viewLabReportButtonText}>View</Text>
                </Pressable>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <Modal visible={Boolean(selectedReport)} animationType="slide" transparent onRequestClose={() => setSelectedReport(null)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Lab Report Details</Text>
              <Pressable style={styles.closeButton} onPress={() => setSelectedReport(null)}>
                <X color={theme.colors.textPrimary} size={20} />
              </Pressable>
            </View>

            {selectedReport ? (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.labModalHero}>
                  <View style={styles.labModalHeroIcon}>
                    <FlaskConical color="#fff" size={20} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.labModalHeroTitle}>{selectedReport.testName}</Text>
                    <Text style={styles.labModalHeroSubtitle}>Prescribed by: {selectedReport.doctorName}</Text>
                  </View>
                </View>

                <View style={styles.modalSection}>
                  <Text style={styles.modalLabel}>Status</Text>
                  <Text style={styles.modalValue}>{selectedReport.status}</Text>
                </View>

                <View style={styles.modalSection}>
                  <Text style={styles.modalLabel}>Result Summary</Text>
                  <Text style={styles.modalValue}>{selectedReport.resultSummary || 'Results pending or not uploaded yet.'}</Text>
                </View>

                {selectedReport.fileUrl && (
                  <View style={styles.modalSection}>
                    <Text style={styles.modalLabel}>Attachment</Text>
                    <Pressable onPress={() => Linking.openURL(selectedReport.fileUrl)}>
                      <Text style={[styles.modalValue, { color: theme.colors.primary, textDecorationLine: 'underline' }]}>
                        Download PDF
                      </Text>
                    </Pressable>
                  </View>
                )}
              </ScrollView>
            ) : null}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#fff' },
  headerTitle: { fontSize: 18, fontWeight: '700', color: theme.colors.textPrimary },
  iconButtonPlaceholder: { width: 40 },
  iconButton: { padding: 8 },
  scrollContent: { padding: 24, paddingBottom: 40 },
  sectionHeader: { marginBottom: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: theme.colors.textPrimary },
  helperText: { color: theme.colors.textSecondary, textAlign: 'center', marginTop: 20 },
  labReportRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#D9EAF7', borderRadius: theme.radius.md, padding: 16, marginBottom: 12 },
  labReportIconContainer: { width: 48, height: 48, borderRadius: theme.radius.sm, backgroundColor: '#E0F2FE', justifyContent: 'center', alignItems: 'center' },
  reportInfo: { flex: 1, marginLeft: 16, marginRight: 12 },
  reportTitle: { fontSize: 16, fontWeight: '700', color: theme.colors.textPrimary, marginBottom: 4 },
  reportDate: { fontSize: 13, color: theme.colors.textSecondary },
  labReportMeta: { marginTop: 4, fontSize: 12, color: '#0F766E', fontWeight: '700' },
  labReportActions: { alignItems: 'flex-end' },
  viewLabReportButton: { backgroundColor: '#0F766E', paddingHorizontal: 14, paddingVertical: 10, borderRadius: theme.radius.sm },
  viewLabReportButtonText: { color: '#fff', fontWeight: '700', fontSize: 12 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.5)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, maxHeight: '85%' },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: theme.colors.textPrimary },
  closeButton: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#F8FAFC', alignItems: 'center', justifyContent: 'center' },
  labModalHero: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: theme.radius.md, backgroundColor: '#ECFEFF', marginBottom: 16 },
  labModalHeroIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#0F766E', alignItems: 'center', justifyContent: 'center' },
  labModalHeroTitle: { fontSize: 17, fontWeight: '800', color: theme.colors.textPrimary },
  labModalHeroSubtitle: { marginTop: 4, color: theme.colors.textSecondary },
  modalSection: { marginBottom: 16 },
  modalLabel: { fontSize: 12, fontWeight: '700', color: theme.colors.textSecondary, marginBottom: 6, textTransform: 'uppercase' },
  modalValue: { fontSize: 15, lineHeight: 22, color: theme.colors.textPrimary }
});

export default ReportsScreen;
