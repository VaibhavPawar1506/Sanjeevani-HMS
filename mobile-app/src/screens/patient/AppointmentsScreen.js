import React, { useCallback, useMemo, useState } from 'react';
import { Alert, Modal, Pressable, RefreshControl, FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Calendar, Clock3, QrCode, Video, X } from 'lucide-react-native';
import { theme } from '../../theme/theme';
import { appointmentAPI } from '../../services/api/appointment';
import { QUERY_KEYS } from '../../services/api/queryKeys';
import { unwrapApiData } from '../../services/api';
import AppButton from '../../components/ui/AppButton';
import AppCard from '../../components/ui/AppCard';
import StateView from '../../components/ui/StateView';
import { getErrorMessage } from '../../utils/errors';

const statusColors = {
  BOOKED: { bg: '#EAF3FF', text: theme.colors.primary, label: 'Booked' },
  CONFIRMED: { bg: '#EAF8F1', text: theme.colors.success, label: 'Confirmed' },
  COMPLETED: { bg: '#EAF8F1', text: theme.colors.success, label: 'Completed' },
  CANCELLED: { bg: '#FDECEC', text: theme.colors.danger, label: 'Cancelled' },
  DEFAULT: { bg: theme.colors.surfaceMuted, text: theme.colors.textSecondary, label: 'Unknown' }
};

const TIME_SLOTS = ['09:00 AM', '10:30 AM', '12:00 PM', '02:30 PM', '04:00 PM', '06:00 PM'];
const DATE_OPTIONS = Array.from({ length: 5 }, (_, index) => {
  const date = new Date();
  date.setDate(date.getDate() + index + 1);
  return date;
});

const buildAppointmentDateTime = (date, timeLabel) => {
  const [time, meridiem] = timeLabel.split(' ');
  let [hours, minutes] = time.split(':').map(Number);
  if (meridiem === 'PM' && hours !== 12) hours += 12;
  if (meridiem === 'AM' && hours === 12) hours = 0;

  const appointmentDate = new Date(date);
  appointmentDate.setHours(hours, minutes, 0, 0);
  return appointmentDate.toISOString();
};

const AppointmentsScreen = ({ navigation }) => {
  const queryClient = useQueryClient();
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [selectedDate, setSelectedDate] = useState(DATE_OPTIONS[0]);
  const [selectedSlot, setSelectedSlot] = useState(TIME_SLOTS[0]);
  const [showQrModal, setShowQrModal] = useState(false);
  const [qrAppointment, setQrAppointment] = useState(null);

  // Optimized fetching with React Query
  const { data: appointments = [], isLoading, isRefetching, refetch, error } = useQuery({
    queryKey: [QUERY_KEYS.MY_APPOINTMENTS],
    queryFn: async () => {
      const response = await appointmentAPI.getMy();
      return unwrapApiData(response, []);
    },
    staleTime: 1000 * 60 * 2, // 2 minutes
  });

  // Optimized mutation for cancellation
  const cancelMutation = useMutation({
    mutationFn: (id) => appointmentAPI.cancel(id),
    onSuccess: () => {
      Alert.alert('Appointment cancelled', 'Your appointment has been cancelled successfully.');
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.MY_APPOINTMENTS] });
    },
    onError: (err) => {
      Alert.alert('Cancellation failed', getErrorMessage(err, 'Unable to cancel this appointment right now.'));
    }
  });

  // Optimized mutation for rescheduling
  const rescheduleMutation = useMutation({
    mutationFn: ({ id, data }) => appointmentAPI.reschedule(id, data),
    onSuccess: () => {
      Alert.alert('Appointment rescheduled', 'Your appointment has been moved to the selected slot.');
      setSelectedAppointment(null);
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.MY_APPOINTMENTS] });
    },
    onError: (err) => {
      Alert.alert('Reschedule failed', getErrorMessage(err, 'Unable to reschedule this appointment right now.'));
    }
  });

  const filteredAppointments = useMemo(
    () => appointments.filter((appointment) => activeFilter === 'ALL' || appointment.status === activeFilter),
    [activeFilter, appointments]
  );

  const stats = useMemo(() => ({
    upcoming: appointments.filter((item) => ['BOOKED', 'CONFIRMED'].includes(item.status) && new Date(item.appointmentDateTime) >= new Date()).length,
    completed: appointments.filter((item) => item.status === 'COMPLETED').length,
    cancelled: appointments.filter((item) => item.status === 'CANCELLED').length
  }), [appointments]);

  const getStatus = (status) => statusColors[status] || statusColors.DEFAULT;

  const handleCancelAppointment = (appointment) => {
    Alert.alert(
      'Cancel appointment',
      `Do you want to cancel your appointment with ${appointment.doctorName}?`,
      [
        { text: 'Keep', style: 'cancel' },
        {
          text: 'Cancel appointment',
          style: 'destructive',
          onPress: () => cancelMutation.mutate(appointment.id)
        }
      ]
    );
  };

  const handleRescheduleConfirm = () => {
    if (!selectedAppointment) return;
    rescheduleMutation.mutate({
      id: selectedAppointment.id,
      data: {
        appointmentDateTime: buildAppointmentDateTime(selectedDate, selectedSlot),
        notes: `Patient rescheduled from mobile app to ${selectedDate.toLocaleDateString()} ${selectedSlot}`
      }
    });
  };

  const renderHeader = () => (
    <View style={styles.headerSection}>
      <Text style={styles.pageTitle}>Appointments</Text>
      <Text style={styles.pageSubtitle}>Track upcoming visits, update plans quickly, and stay informed with clearer patient-side actions.</Text>

      <View style={styles.statsRow}>
        <AppCard style={styles.statCard}>
          <Text style={styles.statNumber}>{stats.upcoming}</Text>
          <Text style={styles.statLabel}>Upcoming</Text>
        </AppCard>
        <AppCard style={styles.statCard}>
          <Text style={styles.statNumber}>{stats.completed}</Text>
          <Text style={styles.statLabel}>Completed</Text>
        </AppCard>
        <AppCard style={styles.statCard}>
          <Text style={styles.statNumber}>{stats.cancelled}</Text>
          <Text style={styles.statLabel}>Cancelled</Text>
        </AppCard>
      </View>

      <View style={styles.filterGrid}>
        {['ALL', 'BOOKED', 'CONFIRMED', 'COMPLETED', 'CANCELLED'].map((item) => (
          <Pressable
            key={item}
            style={[styles.filterButton, activeFilter === item && styles.filterButtonActive]}
            onPress={() => setActiveFilter(item)}
          >
            <Text style={[styles.filterButtonText, activeFilter === item && styles.filterButtonTextActive]}>
              {item === 'ALL' ? 'All' : getStatus(item).label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );

  const renderAppointment = ({ item: appointment }) => {
    const status = getStatus(appointment.status);
    const appointmentDate = new Date(appointment.appointmentDateTime);
    const isBusy = cancelMutation.isPending && cancelMutation.variables === appointment.id;

    return (
      <AppCard style={styles.appointmentCard}>
        <View style={styles.cardTop}>
          <View style={[styles.dateBox, { backgroundColor: status.bg }]}>
            <Text style={[styles.dateDay, { color: status.text }]}>{appointmentDate.getDate()}</Text>
            <Text style={[styles.dateMonth, { color: status.text }]}>
              {appointmentDate.toLocaleString('default', { month: 'short' }).toUpperCase()}
            </Text>
          </View>

          <View style={styles.cardInfo}>
            <Text style={styles.doctorName}>{appointment.doctorName}</Text>
            <View style={styles.metaRow}>
              <Clock3 size={14} color={theme.colors.textSecondary} />
              <Text style={styles.metaText}>
                {appointmentDate.toLocaleDateString()} - {appointmentDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
            
            {['BOOKED', 'CONFIRMED'].includes(appointment.status) && (
              <View style={[styles.metaRow, { marginTop: 6 }]}>
                <QrCode size={14} color="#10B981" />
                <Text style={[styles.metaText, { color: '#137333', fontWeight: '700' }]}>
                  Now Serving: #{(appointment.id % 10) + 1} | Your Token: #{(appointment.id % 10) + 5}
                </Text>
              </View>
            )}
            
            {appointment.reason ? <Text style={styles.reasonText}>{appointment.reason}</Text> : null}
          </View>
        </View>

        <View style={[styles.statusPill, { backgroundColor: status.bg }]}>
          <Text style={[styles.statusText, { color: status.text }]}>{status.label}</Text>
        </View>

        {['BOOKED', 'CONFIRMED'].includes(appointment.status) && (
          <View style={styles.actionRow}>
            <AppButton title="Reschedule" variant="secondary" onPress={() => {
              setSelectedAppointment(appointment);
              setSelectedDate(DATE_OPTIONS[0]);
              setSelectedSlot(TIME_SLOTS[0]);
            }} disabled={isBusy} style={styles.actionButton} />
            <AppButton title={isBusy ? '...' : 'Cancel'} variant="secondary" onPress={() => handleCancelAppointment(appointment)} disabled={isBusy} style={styles.cancelActionButton} />
          </View>
        )}
      </AppCard>
    );
  };

  if (isLoading && !isRefetching) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.loaderWrap}>
          <StateView loading title="Loading appointments" message="Fetching your latest consultation schedule." />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <FlatList
        data={filteredAppointments}
        renderItem={renderAppointment}
        keyExtractor={(item) => item.id.toString()}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={
          error ? (
            <StateView title="Load failed" message={getErrorMessage(error, 'Unable to load appointments right now.')} actionLabel="Try Again" onAction={refetch} />
          ) : (
            <EmptyStateView activeFilter={activeFilter} navigation={navigation} />
          )
        }
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={theme.colors.primary} />}
        contentContainerStyle={styles.scrollContent}
      />

      {/* Reschedule Modal */}
      <Modal visible={Boolean(selectedAppointment)} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Reschedule</Text>
              <Pressable style={styles.closeButton} onPress={() => setSelectedAppointment(null)}>
                <X color={theme.colors.textPrimary} size={18} />
              </Pressable>
            </View>
            
            <Text style={styles.modalLabel}>Select date</Text>
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={DATE_OPTIONS}
              keyExtractor={(item) => item.toISOString()}
              renderItem={({ item: dateItem }) => {
                const active = dateItem.toDateString() === selectedDate.toDateString();
                return (
                  <Pressable style={[styles.selectorChip, active && styles.selectorChipActive]} onPress={() => setSelectedDate(dateItem)}>
                    <Text style={[styles.selectorChipText, active && styles.selectorChipTextActive]}>
                      {dateItem.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </Text>
                  </Pressable>
                );
              }}
            />

            <AppButton
              title={rescheduleMutation.isPending ? 'Rescheduling...' : 'Confirm'}
              onPress={handleRescheduleConfirm}
              loading={rescheduleMutation.isPending}
              disabled={rescheduleMutation.isPending}
              style={styles.modalPrimaryButton}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const EmptyStateView = ({ activeFilter, navigation }) => (
  <StateView
    icon={<Calendar color={theme.colors.textMuted} size={42} />}
    title="No appointments"
    message={activeFilter === 'ALL' ? 'Book your next consultation to see it here.' : 'Nothing in this category.'}
    actionLabel="Book Now"
    onAction={() => navigation.navigate('TopDoctors')}
  />
);

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: theme.colors.background },
  loaderWrap: { flex: 1, justifyContent: 'center', padding: theme.spacing.lg },
  scrollContent: { padding: theme.spacing.lg, gap: theme.spacing.md },
  headerSection: { gap: theme.spacing.md, marginBottom: 10 },
  pageTitle: { fontSize: theme.typography.h1, fontWeight: '800', color: theme.colors.textPrimary },
  pageSubtitle: { color: theme.colors.textSecondary, lineHeight: 21, fontSize: theme.typography.body },
  statsRow: { flexDirection: 'row', gap: 10 },
  statCard: { flex: 1, alignItems: 'center', gap: 4, paddingVertical: 18 },
  statNumber: { fontSize: 22, fontWeight: '800', color: theme.colors.textPrimary },
  statLabel: { color: theme.colors.textSecondary, fontSize: 12, fontWeight: '700' },
  filterGrid: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    gap: 10, 
    marginTop: 2 
  },
  filterButton: { 
    width: '31%', 
    paddingVertical: 12, 
    borderRadius: theme.radius.md, 
    backgroundColor: theme.colors.surface, 
    borderWidth: 1, 
    borderColor: theme.colors.border, 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  filterButtonActive: { 
    backgroundColor: theme.colors.primary, 
    borderColor: theme.colors.primary 
  },
  filterButtonText: { 
    color: theme.colors.textSecondary, 
    fontWeight: '700', 
    fontSize: 13 
  },
  filterButtonTextActive: { 
    color: '#fff' 
  },
  appointmentCard: { gap: 12 },
  cardTop: { flexDirection: 'row', gap: 14 },
  dateBox: { width: 60, height: 64, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  dateDay: { fontSize: 22, fontWeight: '800' },
  dateMonth: { fontSize: 11, fontWeight: '700' },
  cardInfo: { flex: 1, gap: 6 },
  doctorName: { fontSize: 16, fontWeight: '800', color: theme.colors.textPrimary },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { color: theme.colors.textSecondary, fontSize: 13 },
  reasonText: { color: theme.colors.textSecondary, fontSize: 13 },
  statusPill: { alignSelf: 'flex-start', borderRadius: theme.radius.pill, paddingHorizontal: 12, paddingVertical: 6 },
  statusText: { fontWeight: '800', fontSize: 12 },
  actionRow: { flexDirection: 'row', gap: 10 },
  actionButton: { flex: 1 },
  cancelActionButton: { flex: 1 },
  modalOverlay: { flex: 1, backgroundColor: theme.colors.overlay, justifyContent: 'flex-end' },
  modalCard: { backgroundColor: theme.colors.surface, borderTopLeftRadius: theme.radius.lg, borderTopRightRadius: theme.radius.lg, padding: theme.spacing.lg, gap: 14 },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  modalTitle: { fontSize: theme.typography.h2, fontWeight: '800', color: theme.colors.textPrimary },
  closeButton: { width: 36, height: 36, borderRadius: 18, backgroundColor: theme.colors.surfaceMuted, alignItems: 'center', justifyContent: 'center' },
  modalLabel: { color: theme.colors.textPrimary, fontSize: 14, fontWeight: '800' },
  selectorChip: { marginRight: 10, paddingHorizontal: 14, paddingVertical: 10, borderRadius: theme.radius.pill, borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.surfaceMuted },
  selectorChipActive: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
  selectorChipText: { color: theme.colors.textSecondary, fontWeight: '700' },
  selectorChipTextActive: { color: '#fff' },
  modalPrimaryButton: { marginTop: 10 }
});

export default AppointmentsScreen;
