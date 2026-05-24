import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import { ShieldCheck, FileText, AlertCircle, CheckCircle, Clock } from 'lucide-react-native';
import ScreenShell from '../../components/ScreenShell';
import AppCard from '../../components/ui/AppCard';
import { theme } from '../../theme/theme';
import { insuranceAPI } from '../../services/api/insurance';
import { unwrapApiData } from '../../services/api';
import { formatRupees } from '../../utils/currency';

const InsuranceScreen = () => {
  const [loading, setLoading] = useState(false);
  const [claims, setClaims] = useState([]);

  useEffect(() => {
    fetchClaims();
  }, []);

  const fetchClaims = async () => {
    setLoading(true);
    try {
      const res = await insuranceAPI.getMyClaims();
      setClaims(unwrapApiData(res) || []);
    } catch (err) {
      Alert.alert('Error', 'Unable to fetch insurance claims.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'APPROVED': return <CheckCircle color={theme.colors.success} size={18} />;
      case 'REJECTED': return <AlertCircle color={theme.colors.error} size={18} />;
      default: return <Clock color={theme.colors.warning} size={18} />;
    }
  };

  const renderClaim = ({ item }) => (
    <AppCard style={styles.claimCard}>
      <View style={styles.claimHeader}>
        <View style={styles.providerBox}>
          <ShieldCheck color={theme.colors.primary} size={20} />
          <Text style={styles.providerName}>{item.insuranceProvider}</Text>
        </View>
        <View style={styles.statusPill}>
          {getStatusIcon(item.status)}
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
      
      <View style={styles.claimDetails}>
        <Text style={styles.detailText}>Policy: {item.policyNumber}</Text>
        <Text style={styles.detailText}>Type: {item.claimType}</Text>
        <Text style={styles.detailText}>Date: {new Date(item.submittedAt).toLocaleDateString()}</Text>
      </View>

      <View style={styles.amountBox}>
        <View>
          <Text style={styles.amountLabel}>Requested</Text>
          <Text style={styles.amountValue}>{formatRupees(item.requestedAmount || 0)}</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={styles.amountLabel}>Approved</Text>
          <Text style={[styles.amountValue, { color: theme.colors.success }]}>
            {formatRupees(item.approvedAmount || 0)}
          </Text>
        </View>
      </View>

      {item.status === 'REJECTED' && (
        <View style={styles.rejectionBox}>
          <Text style={styles.rejectionText}>Reason: {item.rejectionReason}</Text>
        </View>
      )}
    </AppCard>
  );

  return (
    <ScreenShell title="Insurance Wallet" subtitle="Manage your policies and claims.">
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      ) : claims.length === 0 ? (
        <View style={styles.emptyBox}>
          <FileText color={theme.colors.textMuted} size={48} />
          <Text style={styles.emptyText}>No insurance claims found.</Text>
        </View>
      ) : (
        <FlatList
          data={claims}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderClaim}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </ScreenShell>
  );
};

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyBox: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, paddingVertical: 100 },
  emptyText: { fontSize: 16, color: theme.colors.textSecondary },
  list: { paddingBottom: 20, gap: 12 },
  claimCard: { padding: 16, gap: 12 },
  claimHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  providerBox: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  providerName: { fontSize: 16, fontWeight: '700', color: theme.colors.textPrimary },
  statusPill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, backgroundColor: '#F8FAFC', borderRadius: 8 },
  statusText: { fontSize: 12, fontWeight: '600', color: theme.colors.textSecondary },
  claimDetails: { gap: 4, paddingVertical: 8, borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#E2E8F0' },
  detailText: { fontSize: 13, color: theme.colors.textSecondary },
  amountBox: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 4 },
  amountLabel: { fontSize: 11, color: theme.colors.textMuted, textTransform: 'uppercase' },
  amountValue: { fontSize: 16, fontWeight: '700', color: theme.colors.textPrimary },
  rejectionBox: { backgroundColor: '#FEF2F2', padding: 10, borderRadius: 8, marginTop: 4 },
  rejectionText: { fontSize: 12, color: theme.colors.error }
});

export default InsuranceScreen;
