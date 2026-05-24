import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, MoreVertical, Star, MapPin, Stethoscope, Search, Clock } from 'lucide-react-native';
import { theme } from '../../theme/theme';
import { doctorAPI } from '../../services/api/doctor';
import { unwrapApiData } from '../../services/api';
import { getErrorMessage } from '../../utils/errors';

const MOCK_DOCTORS = [
  { id: 'm1', fullName: 'Dr. Rajesh Sharma', specialization: 'Cardiology', experienceYears: 12, consultationFee: 800 },
  { id: 'm2', fullName: 'Dr. Amit Patel', specialization: 'Cardiology', experienceYears: 8, consultationFee: 700 },
  { id: 'm3', fullName: 'Dr. Priya Sundaram', specialization: 'Cardiology', experienceYears: 15, consultationFee: 1000 },
  { id: 'm4', fullName: 'Dr. Sneha Gupta', specialization: 'Dermatology', experienceYears: 6, consultationFee: 600 },
  { id: 'm5', fullName: 'Dr. Vikram Malhotra', specialization: 'Dermatology', experienceYears: 10, consultationFee: 750 },
  { id: 'm6', fullName: 'Dr. Anil Kulkarni', specialization: 'Orthopedics', experienceYears: 14, consultationFee: 900 },
  { id: 'm7', fullName: 'Dr. Sunita Rao', specialization: 'Orthopedics', experienceYears: 9, consultationFee: 800 },
  { id: 'm8', fullName: 'Dr. Sanjay Verma', specialization: 'Neurology', experienceYears: 11, consultationFee: 950 },
  { id: 'm9', fullName: 'Dr. Meena Iyer', specialization: 'Neurology', experienceYears: 7, consultationFee: 850 },
  { id: 'm10', fullName: 'Dr. Rohan Joshi', specialization: 'Pediatrics', experienceYears: 5, consultationFee: 500 },
  { id: 'm11', fullName: 'Dr. Anjali Desai', specialization: 'Pediatrics', experienceYears: 13, consultationFee: 900 },
  { id: 'm12', fullName: 'Dr. Suresh Kumar', specialization: 'General Medicine', experienceYears: 20, consultationFee: 600 },
  { id: 'm13', fullName: 'Dr. Kavita Singh', specialization: 'General Medicine', experienceYears: 4, consultationFee: 400 },
];

const TopDoctorsScreen = ({ navigation }) => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('All');

  useEffect(() => {
    const loadDoctors = async () => {
      try {
        setLoading(true);
        const result = await doctorAPI.getAll(0, 50);
        const backendDoctors = unwrapApiData(result, {})?.content || [];
        if (backendDoctors.length > 0) {
          setDoctors(backendDoctors);
        } else {
          setDoctors(MOCK_DOCTORS);
        }
      } catch (error) {
        setErrorMessage(getErrorMessage(error, 'Unable to load doctors right now.'));
        // Fallback to mock doctors so the screen is not empty
        setDoctors(MOCK_DOCTORS);
      } finally {
        setLoading(false);
      }
    };
    loadDoctors();
  }, []);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Pressable style={styles.iconButton} onPress={() => navigation.goBack()}>
          <ChevronLeft color={theme.colors.textPrimary} size={24} />
        </Pressable>
        <Text style={styles.headerTitle}>Find Doctors</Text>
        <Pressable style={styles.iconButton}>
          <MoreVertical color={theme.colors.textPrimary} size={24} />
        </Pressable>
      </View>

      {/* Search Bar */}
      <View style={styles.searchSection}>
        <View style={styles.searchBar}>
          <Search color={theme.colors.textSecondary} size={20} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name or specialty..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor={theme.colors.textMuted}
          />
        </View>
      </View>

      {/* Specialty Pills */}
      {!loading && !errorMessage && (
        <View style={styles.specialtyContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.specialtyScroll}>
            {['All', ...new Set(doctors.map(d => d.specialization).filter(Boolean))].map((specialty) => (
              <Pressable
                key={specialty}
                style={[
                  styles.specialtyPill,
                  selectedSpecialty === specialty && styles.specialtyPillActive
                ]}
                onPress={() => setSelectedSpecialty(specialty)}
              >
                <Text style={[
                  styles.specialtyText,
                  selectedSpecialty === specialty && styles.specialtyTextActive
                ]}>
                  {specialty}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}
      <ScrollView contentContainerStyle={styles.listContainer} showsVerticalScrollIndicator={false}>
        {loading ? (
          <View style={styles.centerState}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={styles.helperText}>Loading doctors...</Text>
          </View>
        ) : errorMessage ? (
          <View style={styles.centerState}>
            <Text style={styles.helperText}>{errorMessage}</Text>
          </View>
        ) : doctors.length === 0 ? (
          <View style={styles.centerState}>
            <Text style={styles.helperText}>No doctors available at the moment.</Text>
          </View>
        ) : (() => {
            const filtered = doctors.filter(doctor => {
              const matchesSearch = doctor.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                    (doctor.specialization && doctor.specialization.toLowerCase().includes(searchQuery.toLowerCase()));
              const matchesSpecialty = selectedSpecialty === 'All' || doctor.specialization === selectedSpecialty;
              return matchesSearch && matchesSpecialty;
            });
            
            if (filtered.length === 0) {
              return (
                <View style={styles.centerState}>
                  <Text style={styles.helperText}>No doctors match your criteria.</Text>
                </View>
              );
            }
            
            return filtered.map((doctor) => (
              <Pressable
                key={doctor.id}
                style={styles.card}
                onPress={() => navigation.navigate('DoctorDetail', { doctor })}
              >
                <View style={styles.imageContainer}>
                  <Stethoscope color={theme.colors.primary} size={26} />
                </View>
                <View style={styles.infoContainer}>
                  <Text style={styles.name}>{doctor.fullName}</Text>
                  <Text style={styles.specialty}>{doctor.specialization || 'General Medicine'}</Text>

                  <View style={styles.statsRow}>
                    <View style={styles.statBadge}>
                      <Star color={theme.colors.primary} fill={theme.colors.primary} size={14} />
                      <Text style={styles.statTextActive}>{doctor.experienceYears || 0} yrs</Text>
                    </View>
                    <View style={styles.statMeta}>
                      <MapPin color={theme.colors.textSecondary} size={14} />
                      <Text style={styles.statText}>
                        Fee {doctor.consultationFee != null ? `Rs. ${doctor.consultationFee}` : 'Not set'}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.extraInfoRow}>
                    <View style={styles.shiftBadge}>
                      <Text style={styles.shiftText}>
                        Available for Consultation
                      </Text>
                    </View>
                  </View>
                </View>
              </Pressable>
            ));
          })()
        }
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: theme.colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#fff' },
  headerTitle: { fontSize: 18, fontWeight: '700', color: theme.colors.textPrimary },
  iconButton: { padding: 8 },
  searchSection: { paddingHorizontal: 16, paddingVertical: 8, backgroundColor: '#fff' },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F3F4F6', borderRadius: theme.radius.md, paddingHorizontal: 12, height: 44, gap: 8 },
  searchInput: { flex: 1, fontSize: 14, color: theme.colors.textPrimary, height: '100%' },
  specialtyContainer: { backgroundColor: '#fff', paddingBottom: 12 },
  specialtyScroll: { paddingHorizontal: 16, gap: 8 },
  specialtyPill: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#F3F4F6', borderWidth: 1, borderColor: '#E5E7EB' },
  specialtyPillActive: { backgroundColor: theme.colors.primaryLight, borderColor: theme.colors.primary },
  specialtyText: { fontSize: 13, color: theme.colors.textSecondary, fontWeight: '500' },
  specialtyTextActive: { color: theme.colors.primary, fontWeight: '700' },
  listContainer: { padding: 16, paddingBottom: 40, gap: 16 },
  centerState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 48, gap: 12 },
  helperText: { color: theme.colors.textSecondary, textAlign: 'center' },
  card: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: theme.radius.md, padding: 12, borderWidth: 1, borderColor: theme.colors.border, alignItems: 'center' },
  imageContainer: { width: 64, height: 64, borderRadius: theme.radius.sm, backgroundColor: '#EEF6FF', alignItems: 'center', justifyContent: 'center' },
  infoContainer: { flex: 1, marginLeft: 16, justifyContent: 'center' },
  name: { fontSize: 16, fontWeight: '700', color: theme.colors.textPrimary, marginBottom: 4 },
  specialty: { fontSize: 13, color: theme.colors.textSecondary, marginBottom: 8 },
  statsRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  statBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#EEF6FF', paddingHorizontal: 6, paddingVertical: 4, borderRadius: 4, gap: 4 },
  statMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statTextActive: { fontSize: 12, fontWeight: '700', color: theme.colors.primary },
  statText: { fontSize: 12, color: theme.colors.textSecondary },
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
  }
});

export default TopDoctorsScreen;
