import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, MoreVertical, Star, MapPin, Stethoscope, Clock, QrCode } from 'lucide-react-native';
import { theme } from '../../theme/theme';
import patientService from '../../services/patientService';
import { doctorAPI } from '../../services/api/doctor';
import { unwrapApiData } from '../../services/api';
import { getErrorMessage } from '../../utils/errors';

const generateDates = () => {
  const dates = [];
  const today = new Date();
  for (let index = 0; index < 6; index += 1) {
    const nextDate = new Date(today);
    nextDate.setDate(today.getDate() + index + 1);
    dates.push(nextDate);
  }
  return dates;
};

const TIME_SLOTS = [
  '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
  '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'
];

const getCrowdLevel = (time, docId, date) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const selected = new Date(date || today);
  selected.setHours(0, 0, 0, 0);
  
  const diffDays = Math.round((selected - today) / (1000 * 60 * 60 * 24));
  
  // Base deterministic value based on time and doctor
  const val = (time.charCodeAt(1) + (docId || 0) + selected.getDate()) % 4;
  
  // BookMyShow Style: Crowd decreases as the date goes further in the future
  if (diffDays >= 3) {
    // 3 or more days later: All slots are empty/green
    return { bg: '#E8F5E9', text: '#2E7D32', label: 'Low' };
  } else if (diffDays === 2) {
    // 2 days later: Mostly green, very few yellow
    if (val === 3) return { bg: '#FFFDE7', text: '#FBC02D', label: 'Medium' };
    return { bg: '#E8F5E9', text: '#2E7D32', label: 'Low' };
  } else if (diffDays === 1) {
    // 1 day later (Tomorrow): Mixed green and yellow
    if (val >= 2) return { bg: '#FFFDE7', text: '#FBC02D', label: 'Medium' };
    return { bg: '#E8F5E9', text: '#2E7D32', label: 'Low' };
  } else {
    // Today: Highly crowded (includes orange and red)
    if (val === 0) return { bg: '#E8F5E9', text: '#2E7D32', label: 'Low' };
    if (val === 1) return { bg: '#FFFDE7', text: '#FBC02D', label: 'Medium' };
    if (val === 2) return { bg: '#FFF3E0', text: '#F57C00', label: 'High' };
    return { bg: '#FFEBEE', text: '#C62828', label: 'Full' };
  }
};

const DoctorDetailScreen = ({ route, navigation }) => {
  const { doctor: initialDoctor, doctorId } = route.params || {};
  const availableDates = useMemo(() => generateDates(), []);
  const [doctor, setDoctor] = useState(initialDoctor || null);
  const [selectedDate, setSelectedDate] = useState(availableDates[0]);
  const [selectedTime, setSelectedTime] = useState('02:00 PM');
  const [reason, setReason] = useState('');
  const [booking, setBooking] = useState(false);
  const [loadingDoctor, setLoadingDoctor] = useState(!initialDoctor && Boolean(doctorId));

  React.useEffect(() => {
    let active = true;
    const loadDoctor = async () => {
      if (initialDoctor || !doctorId) return;
      try {
        setLoadingDoctor(true);
        const response = await doctorAPI.getById(doctorId);
        if (active) setDoctor(unwrapApiData(response, null));
      } catch (error) {
        Alert.alert('Doctor unavailable', getErrorMessage(error, 'Unable to load this doctor.'));
        navigation.goBack();
      } finally {
        if (active) setLoadingDoctor(false);
      }
    };
    loadDoctor();
    return () => {
      active = false;
    };
  }, [doctorId, initialDoctor, navigation]);

  const buildAppointmentDateTime = () => {
    const [timePart, meridiem] = selectedTime.split(' ');
    let [hours, minutes] = timePart.split(':').map(Number);
    if (meridiem === 'PM' && hours !== 12) hours += 12;
    if (meridiem === 'AM' && hours === 12) hours = 0;

    const appointmentDate = new Date(selectedDate);
    appointmentDate.setHours(hours, minutes, 0, 0);
    return appointmentDate;
  };

  const handleBook = async () => {
    if (!doctor?.id) {
      Alert.alert('Doctor unavailable', 'This doctor record cannot be booked yet.');
      return;
    }

    const appointmentDate = buildAppointmentDateTime();
    
    setBooking(true);
    try {
      await patientService.bookAppointment({
        doctorId: doctor.id,
        appointmentDateTime: appointmentDate.toISOString().slice(0, 19),
        reason: reason.trim()
      });
      Alert.alert(
        'Booking confirmed',
        `Your appointment with Dr. ${doctor.fullName} is scheduled for ${appointmentDate.toLocaleString()}.`,
        [{ text: 'View appointments', onPress: () => navigation.navigate('PatientRoot', { screen: 'Appointments' }) }]
      );
    } catch (error) {
      Alert.alert('Booking failed', getErrorMessage(error, 'Unable to book this appointment right now.'));
    } finally {
      setBooking(false);
    }
  };

  if (loadingDoctor) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={theme.colors.primary} />
          <Text style={{ marginTop: 10, color: theme.colors.textSecondary }}>Loading doctor...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable style={styles.iconButton} onPress={() => navigation.goBack()}>
          <ChevronLeft color={theme.colors.textPrimary} size={24} />
        </Pressable>
        <Text style={styles.headerTitle}>Doctor Detail</Text>
        <Pressable style={styles.iconButton}>
          <MoreVertical color={theme.colors.textPrimary} size={24} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.profileCard}>
          <View style={styles.imageContainer}>
            <Stethoscope color={theme.colors.primary} size={30} />
          </View>
          <View style={styles.infoContainer}>
            <Text style={styles.name}>{doctor?.fullName || 'Doctor'}</Text>
            <Text style={styles.specialty}>{doctor?.specialization || 'General Medicine'}</Text>
            <Text style={styles.metaText}>
              {[doctor?.hospitalName, doctor?.departmentName].filter(Boolean).join(' - ')}
            </Text>

            <View style={styles.statsRow}>
              <View style={styles.statBadge}>
                <Star color={theme.colors.primary} fill={theme.colors.primary} size={14} />
                <Text style={styles.statTextActive}>{doctor?.experienceYears || 0} yrs</Text>
              </View>
              <View style={styles.statMeta}>
                <MapPin color={theme.colors.textSecondary} size={14} />
                <Text style={styles.statText}>
                  {doctor?.consultationFee != null ? `Fee Rs. ${doctor.consultationFee}` : 'Fee not available'}
                </Text>
              </View>
            </View>

            <View style={styles.extraInfoRow}>
              <View style={styles.shiftBadge}>
                <Text style={styles.shiftText}>
                  {doctor?.id % 2 === 0 ? 'Slot: 9 AM - 1 PM' : 'Slot: 2 PM - 5 PM'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.liveQueueCard}>
          <QrCode color={theme.colors.primary} size={20} />
          <View style={styles.liveQueueInfo}>
            <Text style={styles.liveQueueTitle}>Live Queue Tracking</Text>
            <Text style={styles.liveQueueSub}>Now Serving: #{(doctor?.id % 10) + 1} | Next Token: #{(doctor?.id % 10) + 5}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <Text style={styles.aboutText}>
            Choose a preferred date and slot to request a consultation. Available hours are based on the doctor's regular schedule in your hospital.
          </Text>
        </View>

        <View style={styles.dateSelector}>
          {availableDates.map((date) => {
            const isActive = date.toDateString() === selectedDate.toDateString();
            return (
              <Pressable
                key={date.toISOString()}
                style={[styles.dateBox, isActive && styles.dateBoxActive]}
                onPress={() => setSelectedDate(date)}
              >
                <Text style={[styles.dateText, isActive && styles.dateTextActive]}>{date.getDate()}</Text>
                <Text style={[styles.dateSubText, isActive && styles.dateTextActive]}>
                  {date.toLocaleString('default', { month: 'short' })}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.divider} />

        <View style={styles.timeGrid}>
          {TIME_SLOTS.map((time) => {
            const isActive = time === selectedTime;
            const crowd = getCrowdLevel(time, doctor?.id, selectedDate);
            return (
              <Pressable
                key={time}
                style={[
                  styles.timeBox, 
                  { backgroundColor: crowd.bg, borderColor: crowd.bg },
                  isActive && styles.timeBoxActive
                ]}
                onPress={() => setSelectedTime(time)}
              >
                <Text style={[styles.timeText, { color: crowd.text }, isActive && styles.timeTextActive]}>{time}</Text>
                <Text style={[styles.crowdLabel, { color: crowd.text }, isActive && { color: '#fff' }]}>{crowd.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Reason for visit</Text>
          <TextInput
            value={reason}
            onChangeText={setReason}
            placeholder="Describe symptoms or purpose of consultation"
            style={styles.reasonInput}
            multiline
          />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable style={styles.primaryBtn} onPress={handleBook} disabled={booking}>
          {booking ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryBtnText}>Book Appointment</Text>}
        </Pressable>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.textPrimary,
  },
  iconButton: {
    padding: 8,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 40,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 32,
  },
  imageContainer: {
    width: 80,
    height: 80,
    borderRadius: theme.radius.sm,
    backgroundColor: '#EEF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoContainer: {
    flex: 1,
    marginLeft: 20,
    justifyContent: 'center',
  },
  name: {
    fontSize: 20,
    fontWeight: '800',
    color: theme.colors.textPrimary,
    marginBottom: 6,
  },
  specialty: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 6,
  },
  metaText: {
    fontSize: 12,
    color: theme.colors.primary,
    fontWeight: '600',
    marginBottom: 10,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF6FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  statMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statTextActive: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  statText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: theme.colors.textPrimary,
    marginBottom: 12,
  },
  aboutText: {
    color: theme.colors.textSecondary,
    lineHeight: 22,
    fontSize: 14,
  },
  dateSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  dateBox: {
    width: 44,
    height: 54,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dateBoxActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
    ...Platform.select({
      ios: { shadowColor: theme.colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
      android: { elevation: 6 },
    }),
  },
  dateText: {
    fontSize: 16,
    color: theme.colors.textSecondary,
  },
  dateSubText: {
    fontSize: 11,
    color: theme.colors.textSecondary,
    textTransform: 'uppercase',
  },
  dateTextActive: {
    fontWeight: '700',
    color: '#fff',
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginBottom: 32,
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  timeBox: {
    width: '48%',
    height: 54,
    borderWidth: 1,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  crowdLabel: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 2
  },
  timeBoxActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  timeText: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
  timeTextActive: {
    color: '#fff',
    fontWeight: '700',
  },
  footer: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: '#fff',
  },
  reasonInput: {
    minHeight: 100,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    paddingHorizontal: 14,
    paddingVertical: 14,
    color: theme.colors.textPrimary,
    textAlignVertical: 'top',
    backgroundColor: '#fff',
  },
  primaryBtn: {
    width: '100%',
    height: 56,
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.pill,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  extraInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 8
  },
  queueBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E6F4EA',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
    gap: 4
  },
  queueText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#137333'
  },
  shiftBadge: {
    backgroundColor: '#F1F3F4',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4
  },
  shiftText: {
    fontSize: 11,
    fontWeight: '600',
    color: theme.colors.textSecondary
  },
  liveQueueCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF6FF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    gap: 12,
    borderWidth: 1,
    borderColor: '#D0E3FF'
  },
  liveQueueInfo: {
    flex: 1
  },
  liveQueueTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginBottom: 2
  },
  liveQueueSub: {
    fontSize: 12,
    color: theme.colors.primary,
    fontWeight: '600'
  }
});

export default DoctorDetailScreen;
