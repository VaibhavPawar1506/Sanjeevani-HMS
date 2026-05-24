import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, View, Switch } from 'react-native';
import { ShieldAlert, FileText, Check, X } from 'lucide-react-native';
import ScreenShell from '../../components/ScreenShell';
import AppCard from '../../components/ui/AppCard';
import { theme } from '../../theme/theme';
import { consentAPI } from '../../services/api/consent';
import { unwrapApiData } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const PURPOSES = ['DATA_ANALYSIS', 'MARKETING', 'RESEARCH', 'THIRD_PARTY_SHARING'];

const ConsentScreen = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [consents, setConsents] = useState([]);
  const [processing, setProcessing] = useState(null);

  useEffect(() => {
    fetchConsents();
  }, []);

  const fetchConsents = async () => {
    setLoading(true);
    try {
      const res = await consentAPI.getMyConsents();
      setConsents(unwrapApiData(res) || []);
    } catch (err) {
      Alert.alert('Error', 'Unable to fetch consent records.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (purpose, isCurrentlyActive) => {
    const patientId = user?.patientId;
    if (!patientId) {
      Alert.alert('Error', 'Patient ID missing from session.');
      return;
    }
    
    setProcessing(purpose);
    try {
      if (isCurrentlyActive) {
        await consentAPI.revokeConsent(patientId, purpose);
      } else {
        await consentAPI.grantConsent(patientId, purpose, '1.0');
      }
      await fetchConsents(); // Refresh list after toggle
    } catch (err) {
      Alert.alert('Error', 'Failed to update consent preference.');
    } finally {
      setProcessing(null);
    }
  };

  const isConsentActive = (purpose) => {
    // Filter to find the most recent record for this purpose
    const matching = consents.filter(c => c.purpose === purpose);
    if (matching.length === 0) return false;
    // Sort descending by grantedAt, take the latest
    const latest = matching.sort((a, b) => new Date(b.grantedAt) - new Date(a.grantedAt))[0];
    // Active = has been granted and NOT revoked
    return latest.revokedAt === null || latest.revokedAt === undefined;
  };

  const formatPurpose = (purpose) => {
    return purpose.split('_').map(w => w.charAt(0) + w.slice(1).toLowerCase()).join(' ');
  };

  const renderPurpose = ({ item: purpose }) => {
    const active = isConsentActive(purpose);
    const isProcessing = processing === purpose;

    return (
      <AppCard style={styles.consentCard}>
        <View style={styles.consentHeader}>
          <View style={styles.purposeBox}>
            <ShieldAlert color={active ? theme.colors.success : theme.colors.textMuted} size={20} />
            <Text style={styles.purposeName}>{formatPurpose(purpose)}</Text>
          </View>
          {isProcessing ? (
            <ActivityIndicator size="small" color={theme.colors.primary} />
          ) : (
            <Switch
              value={active}
              onValueChange={() => handleToggle(purpose, active)}
              trackColor={{ false: '#E2E8F0', true: theme.colors.success + '80' }}
              thumbColor={active ? theme.colors.success : '#94A3B8'}
            />
          )}
        </View>
        <Text style={styles.descriptionText}>
          {active 
            ? `You have granted permission for ${formatPurpose(purpose).toLowerCase()}.` 
            : `You have opted out of ${formatPurpose(purpose).toLowerCase()}.`}
        </Text>
      </AppCard>
    );
  };

  return (
    <ScreenShell title="Data Consent" subtitle="Manage how your medical data is used.">
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      ) : (
        <FlatList
          data={PURPOSES}
          keyExtractor={(item) => item}
          renderItem={renderPurpose}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </ScreenShell>
  );
};

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { paddingBottom: 20, gap: 12 },
  consentCard: { padding: 16, gap: 12 },
  consentHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  purposeBox: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  purposeName: { fontSize: 16, fontWeight: '700', color: theme.colors.textPrimary },
  descriptionText: { fontSize: 13, color: theme.colors.textSecondary, lineHeight: 18 }
});

export default ConsentScreen;
