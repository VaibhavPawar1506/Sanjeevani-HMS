import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View, RefreshControl, Image, Linking, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Bell, Building2, CalendarDays, ChevronRight, Clock3, HeartPulse,
  Pill, ShieldPlus, Siren, Stethoscope, TestTubeDiagonal, UserRound, FileText,
  MapPin, Users, Video, Smile
} from 'lucide-react-native';
import * as Location from '../../services/location';
import { useAuth } from '../../context/AuthContext';
import { theme } from '../../theme/theme';
import AppCard from '../../components/ui/AppCard';
import AppButton from '../../components/ui/AppButton';
import { appointmentAPI } from '../../services/api/appointment';
import { doctorAPI } from '../../services/api/doctor';
import { queueAPI } from '../../services/api/queue';
import { logApiError, unwrapApiData } from '../../services/api';
import { sosAPI } from '../../services/api/sos';
import { connectRealtime } from '../../services/realtime';
import { storage } from '../../services/storage';

const quickActions = [
  { key: 'TopDoctors', label: 'Book Doctor', icon: Stethoscope, tint: '#EEF2FF', color: '#6366F1' },
  { key: 'Pharmacy', label: 'Medicines', icon: Pill, tint: '#ECFDF5', color: '#10B981' },
  { key: 'Telemedicine', label: 'Video Consult', icon: Video, tint: '#E0F2FE', color: '#0284C7' },
  { key: 'LabTests', label: 'Lab Tests', icon: TestTubeDiagonal, tint: '#FFFBEB', color: '#F59E0B' },
  { key: 'Bills', label: 'My Bills', icon: FileText, tint: '#FDF2F2', color: '#EF4444' },
  { key: 'Wellness', label: 'Wellness', icon: Smile, tint: '#FFF1D6', color: '#D97706' },
];

const hospitalFeatures = [
  { icon: Siren, title: '24/7 Emergency', desc: 'Immediate trauma care', tint: '#FEE2E2', color: '#EF4444' },
  { icon: ShieldPlus, title: 'Secure Facility', desc: 'Patient data protection', tint: '#ECFDF5', color: '#10B981' },
  { icon: Building2, title: 'Modern Labs', desc: 'Advanced diagnostics', tint: '#FFFBEB', color: '#F59E0B' },
  { icon: HeartPulse, title: 'Expert Care', desc: 'World-class specialists', tint: '#EEF2FF', color: '#6366F1' },
];

const hospitalTeam = [
  { id: 1, name: 'Dr. Sarah Johnson', role: 'Chief Medical Officer', dept: 'Cardiology' },
  { id: 2, name: 'Dr. Michael Chen', role: 'Head of Surgery', dept: 'Orthopedics' },
  { id: 3, name: 'James Wilson', role: 'Director of Nursing', dept: 'Nursing' },
  { id: 4, name: 'Dr. Emily Brown', role: 'Lead Pediatrician', dept: 'Pediatrics' },
];

const PatientHomeScreen = ({ navigation }) => {
  const { user, activePatient } = useAuth();
  const [upcomingAppointments, setUpcomingAppointments] = useState([]);
  const [topDoctors, setTopDoctors] = useState([]);
  const [activeToken, setActiveToken] = useState(null);
  const [currentServing, setCurrentServing] = useState(null);
  const [peopleAhead, setPeopleAhead] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadErrors, setLoadErrors] = useState({});
  const [activeEmergency, setActiveEmergency] = useState(null);
  const [sosLoading, setSosLoading] = useState(false);

  const fetchData = async (isRefreshing = false) => {
    // Check for active SOS alert
    try {
      const activeSosRes = await sosAPI.getActive();
      const activeSos = unwrapApiData(activeSosRes);
      setActiveEmergency(activeSos);
    } catch (err) {
      setActiveEmergency(null);
    }
    if (isRefreshing) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    const nextErrors = {};
    const pId = activePatient?.id || user?.patientId;
    try {
      const promises = [
        appointmentAPI.getMy(),
        doctorAPI.getAll(0, 3)
      ];
      if (pId) {
        promises.push(queueAPI.getActiveToken(pId));
      }
      
      const results = await Promise.allSettled(promises);

      // 1. Appointments
      if (results[0].status === 'fulfilled') {
        const allAppts = unwrapApiData(results[0].value, []);
        const upcoming = allAppts.filter(a => new Date(a.appointmentDateTime) > new Date() && a.status !== 'CANCELLED');
        setUpcomingAppointments(upcoming.sort((a, b) => new Date(a.appointmentDateTime) - new Date(b.appointmentDateTime)));
      } else {
        nextErrors.appointments = true;
        logApiError('Patient home appointments failed', results[0].reason);
      }

      // 2. Doctors
      if (results[1].status === 'fulfilled') {
        setTopDoctors(unwrapApiData(results[1].value, {})?.content || []);
      } else {
        nextErrors.doctors = true;
        logApiError('Patient home doctors failed', results[1].reason);
      }

      // 3. Queue Token
      if (pId && results[2] && results[2].status === 'fulfilled') {
        const tokens = unwrapApiData(results[2].value, []);
        const token = tokens.length > 0 ? tokens[0] : null;
        setActiveToken(token);
        
        if (!token) {
          setCurrentServing(null);
          setPeopleAhead(0);
        } else if (token.queueSession?.id) {
          try {
            const sessionTokensRes = await queueAPI.getSessionTokens(token.queueSession.id);
            const sessionTokens = unwrapApiData(sessionTokensRes, []);
            // Find current serving
            const serving = sessionTokens.find(t => t.status === 'IN_PROGRESS');
            setCurrentServing(serving ? serving.tokenNumber : null);
            // Count people ahead (waiting tokens with lower token number)
            const ahead = sessionTokens.filter(t => t.status === 'WAITING' && t.tokenNumber < token.tokenNumber).length;
            setPeopleAhead(ahead);
          } catch (e) {
            console.warn('Failed to fetch session tokens', e);
          }
        }
      } else if (pId && results[2]) {
        logApiError('Patient home queue token failed', results[2].reason);
      }
    } catch (err) {
      logApiError('Patient home failed', err);
    } finally {
      setLoadErrors(nextErrors);
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activePatient, user]);

  // Subscribe to real-time SOS & Ambulance tracking updates
  useEffect(() => {
    if (!user?.userId) return undefined;
    let unsubscribe = () => {};
    let mounted = true;

    storage.getToken().then((token) => {
      if (!mounted) return;
      unsubscribe = connectRealtime({
        token,
        userId: user.userId,
        onMessage: (message, destination) => {
          if (destination === '/topic/emergency') {
            const pId = activePatient?.id || user?.patientId;
            // If the message is an SOS event update
            if (message.status && message.latitude && message.longitude) {
              if (message.patientId === pId || (message.patientCode && activePatient?.patientCode === message.patientCode)) {
                if (message.status === 'RESOLVED' || message.status === 'FALSE_ALARM') {
                  Alert.alert('Emergency Resolved', 'Your emergency event has been marked as resolved by our clinical team.');
                  setActiveEmergency(null);
                } else {
                  setActiveEmergency(message);
                }
              }
            }
            // If the message is an Ambulance update and matches our active assigned ambulance
            else if (message.vehicleNumber && message.status) {
              setActiveEmergency(prev => {
                if (prev && prev.dispatchedAmbulance && prev.dispatchedAmbulance.id === message.id) {
                  return {
                    ...prev,
                    dispatchedAmbulance: message
                  };
                }
                return prev;
              });
            }
          }
        }
      });
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [user, activePatient]);

  const handleTriggerSos = async () => {
    setSosLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required to dispatch an ambulance accurately.');
        setSosLoading(false);
        return;
      }
      
      const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      
      const response = await sosAPI.trigger({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude
      });
      
      const activeSos = unwrapApiData(response);
      setActiveEmergency(activeSos);
      Alert.alert('SOS Triggered', 'Emergency panic signal broadcast successfully. Clinical dispatch team is locating you.');
    } catch (err) {
      logApiError('SOS Trigger failed', err);
      Alert.alert('Emergency Action Failed', 'Could not broadcast panic signal. Please call direct emergency helpline: +91-102');
    } finally {
      setSosLoading(false);
    }
  };

  const handleTrackAmbulancePress = () => {
    if (activeEmergency) {
      Alert.alert('Tracking Active Emergency', 'You are already tracking your dispatched emergency vehicle.');
    } else {
      Alert.alert('Track Ambulance', 'No active emergency. In case of emergency, please press the SOS button to request an ambulance.');
    }
  };

  const openMapLocation = (latitude, longitude, label = 'Location') => {
    const scheme = Platform.select({
      ios: 'maps:0,0?q=',
      android: 'geo:0,0?q='
    });
    const latLng = `${latitude},${longitude}`;
    const url = Platform.select({
      ios: `${scheme}${label}@${latLng}`,
      android: `${scheme}${latLng}(${label})`
    });

    Linking.openURL(url).catch(() => {
      // Fallback to Google Maps web if native app fails
      const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${latLng}`;
      Linking.openURL(googleMapsUrl).catch(() => {
        Alert.alert('Error', 'Unable to open maps application');
      });
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => fetchData(true)} colors={[theme.colors.primary]} />
        }
      >
        {/* Header Hero Section */}
        <View style={styles.hero}>
          <View style={styles.heroOverlayPattern} />
          <View style={styles.heroHeader}>
            <View style={styles.heroCopy}>
              <Text style={styles.greeting}>Welcome back,</Text>
              <Text style={styles.username}>
                {activePatient?.fullName || user?.fullName || 'Patient'}
              </Text>
              <Text style={styles.heroText}>Your complete healthcare companion, connected securely with our hospital systems.</Text>
            </View>
            <View style={styles.avatarContainer}>
              <UserRound color={theme.colors.primary} size={28} />
            </View>
          </View>
        </View>

        {/* Emergency Section */}
        {activeEmergency ? (
          <AppCard style={[styles.emergencyCard, { backgroundColor: '#FDF2F2', borderColor: '#EF4444', borderWidth: 2 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={[styles.emergencyIconWrap, { backgroundColor: '#EF4444' }]}>
                <Siren color="#fff" size={24} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.emergencyTitle, { color: '#DC2626' }]}>ACTIVE EMERGENCY ALERT</Text>
                <Text style={[styles.emergencyDesc, { color: '#EF4444', fontWeight: '700' }]}>
                  {activeEmergency.dispatchedAmbulance 
                    ? `Ambulance Dispatched! Vehicle: ${activeEmergency.dispatchedAmbulance.vehicleNumber}` 
                    : 'Dispatching Emergency Response Vehicle...'}
                </Text>
              </View>
            </View>

            <View style={styles.emergencyDetailsBox}>
              <Text style={styles.emergencyDetailsText}>
                <Text style={{ fontWeight: '800' }}>Patient Profile: </Text>
                {activeEmergency.allergies ? `Allergies: ${activeEmergency.allergies}` : 'No known allergies'},{' '}
                {activeEmergency.existingDiseases ? `Vitals: ${activeEmergency.existingDiseases}` : 'Normal baseline'}
              </Text>
              <Text style={styles.emergencyDetailsText}>
                <Text style={{ fontWeight: '800' }}>Notified Contacts: </Text>
                {activeEmergency.emergencyContact || 'Jane Doe (+91-9999999999)'}
              </Text>
            </View>

            {/* Dynamic Map Telemetry */}
            <View style={styles.mapContainer}>
              <Pressable 
                onPress={() => {
                  if (activeEmergency.dispatchedAmbulance) {
                    // Open map centered between ambulance and patient location
                    const centerLat = (activeEmergency.dispatchedAmbulance.currentLatitude + activeEmergency.latitude) / 2;
                    const centerLng = (activeEmergency.dispatchedAmbulance.currentLongitude + activeEmergency.longitude) / 2;
                    openMapLocation(centerLat, centerLng, 'Emergency Location');
                  } else {
                    // Open map at patient location
                    openMapLocation(activeEmergency.latitude, activeEmergency.longitude, 'Your Location');
                  }
                }}
                style={({ pressed }) => [
                  styles.simulatedMap, 
                  { height: 200, borderWidth: 1, borderColor: '#EF4444', opacity: pressed ? 0.7 : 1 }
                ]}
              >
                <Image 
                  source={{
                    uri: activeEmergency.dispatchedAmbulance 
                      ? `https://static-maps.yandex.ru/1.x/?ll=${(activeEmergency.dispatchedAmbulance.currentLongitude + activeEmergency.longitude)/2},${(activeEmergency.dispatchedAmbulance.currentLatitude + activeEmergency.latitude)/2}&z=14&size=450,200&l=map&pt=${activeEmergency.dispatchedAmbulance.currentLongitude},${activeEmergency.dispatchedAmbulance.currentLatitude},pm2rdm~${activeEmergency.longitude},${activeEmergency.latitude},pm2gnm&lang=en_US`
                      : `https://static-maps.yandex.ru/1.x/?ll=${activeEmergency.longitude},${activeEmergency.latitude}&z=15&size=450,200&l=map&pt=${activeEmergency.longitude},${activeEmergency.latitude},pm2gnm&lang=en_US`
                  }} 
                  style={{ width: '100%', height: '100%' }}
                  resizeMode="cover"
                />
                
                {/* Flashing Pulse overlay if tracking */}
                <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }]}>
                  {!activeEmergency.dispatchedAmbulance && (
                    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                      <MapPin color={theme.colors.danger} size={32} />
                      <View style={styles.mapPinPulse} />
                    </View>
                  )}
                </View>
                
                <Text style={[styles.mapLabel, { borderColor: '#EF4444', borderWidth: 1 }]}>
                  {activeEmergency.dispatchedAmbulance 
                    ? `Ambulance (Live GPS: ${activeEmergency.dispatchedAmbulance.currentLatitude.toFixed(4)}, ${activeEmergency.dispatchedAmbulance.currentLongitude.toFixed(4)})`
                    : 'Awaiting Vehicle Link...'}
                </Text>
                
                {/* Tap to open indicator */}
                <View style={styles.tapToOpenIndicator}>
                  <MapPin color="#FFF" size={12} />
                  <Text style={styles.tapToOpenText}>Tap to open in Maps</Text>
                </View>
              </Pressable>
            </View>

            {activeEmergency.dispatchedAmbulance && (
              <View style={styles.driverContactCard}>
                <View style={styles.driverAvatar}>
                  <Users color={theme.colors.primary} size={20} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.driverName}>Driver: {activeEmergency.dispatchedAmbulance.driverName}</Text>
                  <Text style={styles.driverPhone}>Phone: {activeEmergency.dispatchedAmbulance.driverPhone}</Text>
                </View>
                <Pressable 
                  style={styles.callDriverButton} 
                  onPress={() => Alert.alert('Calling Emergency Driver', `Initiating call to ${activeEmergency.dispatchedAmbulance.driverPhone}`)}
                >
                  <Text style={styles.callDriverText}>CALL</Text>
                </Pressable>
              </View>
            )}

            <View style={{ marginTop: 4 }}>
              <Text style={{ fontSize: 11, color: '#DC2626', textAlign: 'center', fontWeight: '800' }}>
                * LEAVE SCREEN OPEN FOR REAL-TIME POSITION COORDINATE BROADCASTS *
              </Text>
            </View>
          </AppCard>
        ) : (
          <AppCard style={styles.emergencyCard}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={styles.emergencyIconWrap}>
                <Siren color="#fff" size={24} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.emergencyTitle}>Emergency Services</Text>
                <Text style={styles.emergencyDesc}>Need help? Call ambulance or use SOS.</Text>
              </View>
            </View>
            <View style={styles.emergencyActions}>
              <AppButton 
                title={sosLoading ? "Broadcasting..." : "SOS"} 
                onPress={() => Alert.alert(
                  'CONFIRM SOS EMERGENCY', 
                  'This will alert our emergency medical response team and dispatch an ambulance to your Pune location. Are you sure?', 
                  [
                    { text: 'Cancel', style: 'cancel' }, 
                    { text: 'TRIGGER SOS', style: 'destructive', onPress: handleTriggerSos }
                  ]
                )}
                disabled={sosLoading}
                style={styles.sosButton}
              />
              <AppButton 
                title="Track Ambulance" 
                variant="secondary"
                onPress={handleTrackAmbulancePress}
                style={{ flex: 1 }}
              />
            </View>
          </AppCard>
        )}

        {/* 1. Quick Services Title */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Quick Services</Text>
        </View>

        {/* Quick Actions Grid */}
        <View style={styles.actionGrid}>
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Pressable key={action.key} style={styles.actionCard} onPress={() => navigation.navigate(action.key)}>
                <View style={[styles.actionIcon, { backgroundColor: action.tint }]}>
                  <Icon color={action.color} size={24} />
                </View>
                <Text style={styles.actionLabel}>{action.label}</Text>
              </Pressable>
            );
          })}
        </View>

        {/* 2. Upcoming Appointments and Queue */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Appointments & Queue</Text>
          <Pressable onPress={() => navigation.navigate('PatientRoot', { screen: 'Appointments' })}>
            <Text style={styles.linkText}>See all</Text>
          </Pressable>
        </View>

        {/* Live Queue Active Activity / Widget */}
        {activeToken ? (
          <View style={styles.queueWidgetContainerInline}>
            <View style={styles.queueWidgetHeader}>
              <HeartPulse color={theme.colors.danger} size={18} />
              <Text style={styles.queueWidgetTitle}>LIVE QUEUE STATUS</Text>
              <View style={[
                styles.queueStatusBadge,
                activeToken.status === 'IN_PROGRESS' ? styles.statusServingBadge : styles.statusWaitingBadge
              ]}>
                <Text style={[
                  styles.queueStatusText,
                  activeToken.status === 'IN_PROGRESS' ? styles.statusServingText : styles.statusWaitingText
                ]}>
                  {activeToken.status === 'IN_PROGRESS' ? 'NOW SERVING' : 'WAITING'}
                </Text>
              </View>
            </View>

            <AppCard style={styles.queueCard}>
              <View style={styles.queueCardRow}>
                <View style={styles.queueMain}>
                  <Text style={styles.queueDoctorLabel}>Consulting Doctor</Text>
                  <Text style={styles.queueDoctorName}>Dr. {activeToken.queueSession?.doctor?.fullName || 'Physician'}</Text>
                  <Text style={styles.queueDepartment}>{activeToken.queueSession?.department?.name || 'General Clinic'}</Text>
                </View>
                <View style={styles.queueTokenCircle}>
                  <Text style={styles.queueTokenLabel}>TOKEN</Text>
                  <Text style={styles.queueTokenNumber}>#{activeToken.tokenNumber}</Text>
                </View>
              </View>

              <View style={styles.queueDivider} />

              <View style={styles.queueCardRow}>
                <View style={styles.queueMetaCol}>
                  <Clock3 color={theme.colors.textSecondary} size={14} />
                  <View>
                    <Text style={styles.queueMetaVal}>{activeToken.estimatedWaitMinutes || '10'} mins</Text>
                    <Text style={styles.queueMetaLbl}>Est. Wait Time</Text>
                  </View>
                </View>
                <View style={styles.queueMetaCol}>
                  <Building2 color={theme.colors.textSecondary} size={14} />
                  <View>
                    <Text style={styles.queueMetaVal}>{activeToken.type || 'ONLINE'}</Text>
                    <Text style={styles.queueMetaLbl}>Booking Type</Text>
                  </View>
                </View>
              </View>

              <View style={styles.queueDivider} />

              <View style={styles.queueCardRow}>
                <View style={styles.queueMetaCol}>
                  <Users color={theme.colors.textSecondary} size={14} />
                  <View>
                    <Text style={styles.queueMetaVal}>{currentServing ? `#${currentServing}` : 'N/A'}</Text>
                    <Text style={styles.queueMetaLbl}>Now Serving</Text>
                  </View>
                </View>
                <View style={styles.queueMetaCol}>
                  <UserRound color={theme.colors.textSecondary} size={14} />
                  <View>
                    <Text style={styles.queueMetaVal}>{peopleAhead}</Text>
                    <Text style={styles.queueMetaLbl}>Patients Ahead</Text>
                  </View>
                </View>
              </View>
            </AppCard>
          </View>
        ) : null}

        {/* Upcoming Consultations */}
        {loading ? (
          <ActivityIndicator size="small" color={theme.colors.primary} style={{ marginVertical: 20 }} />
        ) : upcomingAppointments.length > 0 ? (
          upcomingAppointments.slice(0, 2).map(appt => {
            const date = new Date(appt.appointmentDateTime);
            return (
              <AppCard key={appt.id} style={styles.apptCard}>
                <View style={styles.apptHeader}>
                  <View style={styles.apptDateBadge}>
                    <CalendarDays color={theme.colors.primary} size={18} />
                    <Text style={styles.apptDateText}>
                      {date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </Text>
                  </View>
                  <View style={styles.apptTimeBadge}>
                    <Clock3 color={theme.colors.textSecondary} size={14} />
                    <Text style={styles.apptTimeText}>
                      {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                  </View>
                </View>
                <View style={styles.apptDivider} />
                <View style={styles.apptBody}>
                  <View style={styles.apptInfo}>
                    <Text style={styles.apptDoctor}>Dr. {appt.doctorName}</Text>
                    <Text style={styles.apptReason}>{appt.reason || 'General Medical Consultation'}</Text>
                  </View>
                  <View style={styles.statusBadge}>
                    <Text style={styles.statusText}>{appt.status}</Text>
                  </View>
                </View>
              </AppCard>
            );
          })
        ) : !activeToken ? (
          <AppCard style={styles.emptyCard}>
            <CalendarDays color={theme.colors.textMuted} size={36} />
            <Text style={styles.emptyText}>
              {loadErrors.appointments ? 'Unable to load scheduled appointments' : 'No upcoming consultations booked.'}
            </Text>
            <Pressable style={styles.bookButton} onPress={() => navigation.navigate('TopDoctors')}>
              <Text style={styles.bookButtonText}>Book Appointment</Text>
            </Pressable>
          </AppCard>
        ) : null}

        {/* 3. Hospital Location on the Map */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Hospital Location</Text>
        </View>
        <AppCard style={styles.mapCard}>
          <View style={styles.mapContainer}>
            {/* Simulated Map Background */}
            <View style={styles.simulatedMap}>
              <Image 
                source={{ uri: 'https://static-maps.yandex.ru/1.x/?ll=72.8258,18.9750&z=14&size=450,200&l=map&lang=en_US' }} 
                style={{ width: '100%', height: '100%' }}
                resizeMode="cover"
              />
              <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
                <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                  <MapPin color={theme.colors.danger} size={32} />
                  <View style={styles.mapPinPulse} />
                </View>
              </View>
              <Text style={styles.mapLabel}>Sanjeevani Hospital</Text>
            </View>
            <View style={styles.mapInfoInline}>
              <Text style={styles.mapTitle}>Main Campus</Text>
              <Text style={styles.mapAddress}>123 Health Science Drive</Text>
              <Text style={styles.mapSubText}>Open 24/7</Text>
            </View>
          </View>
        </AppCard>

        {/* 4. Features of the Hospital */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Why Choose Us</Text>
        </View>
        <View style={styles.featuresGrid}>
          {hospitalFeatures.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <View key={index} style={styles.featureItem}>
                <View style={[styles.featureIconContainer, { backgroundColor: feature.tint }]}>
                  <Icon color={feature.color} size={20} />
                </View>
                <View style={styles.featureContent}>
                  <Text style={styles.featureTitle}>{feature.title}</Text>
                  <Text style={styles.featureDesc}>{feature.desc}</Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* 5. Top Doctors Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Top Doctors</Text>
          <Pressable onPress={() => navigation.navigate('TopDoctors')}>
            <Text style={styles.linkText}>See all</Text>
          </Pressable>
        </View>

        {loading ? (
          <ActivityIndicator size="small" color={theme.colors.primary} style={{ marginVertical: 20 }} />
        ) : loadErrors.doctors ? (
          <AppCard style={styles.emptyCard}>
            <Stethoscope color={theme.colors.textMuted} size={36} />
            <Text style={styles.emptyText}>Unable to fetch doctor profiles right now.</Text>
          </AppCard>
        ) : (
          <View style={styles.doctorsList}>
            {topDoctors.map(doctor => (
              <Pressable key={doctor.id} style={styles.doctorCard} onPress={() => navigation.navigate('DoctorDetail', { doctor })}>
                <View style={styles.doctorIconContainer}>
                  <Stethoscope color={theme.colors.primary} size={22} />
                </View>
                <View style={styles.doctorInfo}>
                  <Text style={styles.doctorName}>{doctor.fullName}</Text>
                  <Text style={styles.doctorMeta}>{doctor.specialization || 'General Practitioner'}</Text>
                  <View style={styles.priceRow}>
                    <Text style={styles.priceLabel}>Fee:</Text>
                    <Text style={styles.priceValue}>Rs. {doctor.consultationFee}</Text>
                  </View>
                </View>
                <View style={styles.chevronShell}>
                  <ChevronRight color={theme.colors.textMuted} size={18} />
                </View>
              </Pressable>
            ))}
          </View>
        )}

        {/* 6. Team of the hospitals */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Our Leadership Team</Text>
        </View>
        <View style={styles.teamGrid}>
          {hospitalTeam.map(member => (
            <View key={member.id} style={styles.teamCard}>
              <View style={styles.teamAvatar}>
                <Users color={theme.colors.primary} size={24} />
              </View>
              <Text style={member.name.length > 15 ? styles.teamNameSmall : styles.teamName}>{member.name}</Text>
              <Text style={styles.teamRole}>{member.role}</Text>
              <Text style={styles.teamDept}>{member.dept}</Text>
            </View>
          ))}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background
  },
  scrollContent: {
    padding: theme.spacing.lg,
    paddingBottom: 140,
    gap: theme.spacing.md
  },
  hero: {
    backgroundColor: '#ffffff',
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.card
  },
  heroOverlayPattern: {
    position: 'absolute',
    right: -20,
    top: -20,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(99, 102, 241, 0.05)'
  },
  heroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md
  },
  heroCopy: {
    flex: 1
  },
  greeting: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8
  },
  username: {
    marginTop: 4,
    color: theme.colors.textPrimary,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -0.5
  },
  heroText: {
    marginTop: 8,
    color: theme.colors.textSecondary,
    lineHeight: 20,
    fontSize: 14
  },
  avatarContainer: {
    width: 60,
    height: 60,
    borderRadius: 22,
    backgroundColor: theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.12)'
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: theme.spacing.sm,
    marginBottom: 4
  },
  sectionTitle: {
    color: theme.colors.textPrimary,
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: -0.2
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12
  },
  actionCard: {
    width: '48%',
    backgroundColor: '#ffffff',
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingVertical: 16,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 10,
    ...theme.shadows.soft
  },
  actionIcon: {
    width: 50,
    height: 50,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 }
  },
  actionLabel: {
    color: theme.colors.textPrimary,
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'center'
  },
  apptCard: {
    padding: theme.spacing.md,
    gap: 12,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.primary
  },
  apptHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  apptDateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: theme.colors.primaryLight,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8
  },
  apptDateText: {
    color: theme.colors.primary,
    fontWeight: '800',
    fontSize: 12
  },
  apptTimeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4
  },
  apptTimeText: {
    color: theme.colors.textSecondary,
    fontSize: 13,
    fontWeight: '600'
  },
  apptDivider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginVertical: 2
  },
  apptBody: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  apptInfo: {
    flex: 1,
    gap: 4
  },
  apptDoctor: {
    fontSize: 15,
    fontWeight: '800',
    color: theme.colors.textPrimary
  },
  apptReason: {
    color: theme.colors.textSecondary,
    fontSize: 13
  },
  statusBadge: {
    backgroundColor: 'rgba(99, 102, 241, 0.08)',
    borderRadius: theme.radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4
  },
  statusText: {
    color: theme.colors.primary,
    fontSize: 11,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 0.5
  },
  emptyCard: {
    alignItems: 'center',
    padding: 24,
    gap: 12
  },
  emptyText: {
    color: theme.colors.textSecondary,
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 20
  },
  bookButton: {
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 11,
    marginTop: 4,
    ...theme.shadows.soft
  },
  bookButtonText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 13
  },
  doctorsList: {
    gap: 12
  },
  doctorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    padding: 14,
    ...theme.shadows.soft
  },
  doctorIconContainer: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.08)'
  },
  doctorInfo: {
    flex: 1,
    gap: 4
  },
  doctorName: {
    color: theme.colors.textPrimary,
    fontSize: 15,
    fontWeight: '800'
  },
  doctorMeta: {
    color: theme.colors.primary,
    fontSize: 12,
    fontWeight: '700'
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4
  },
  priceLabel: {
    color: theme.colors.textSecondary,
    fontSize: 12
  },
  priceValue: {
    color: theme.colors.textPrimary,
    fontSize: 12,
    fontWeight: '700'
  },
  chevronShell: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center'
  },
  linkText: {
    color: theme.colors.primary,
    fontSize: 13,
    fontWeight: '800'
  },
  queueWidgetContainer: {
    paddingHorizontal: 20,
    marginTop: 8,
    marginBottom: 16
  },
  queueWidgetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10
  },
  queueWidgetTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: theme.colors.textSecondary,
    letterSpacing: 0.5,
    flex: 1
  },
  queueStatusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: theme.radius.pill
  },
  statusServingBadge: {
    backgroundColor: '#ECFDF5'
  },
  statusWaitingBadge: {
    backgroundColor: '#EFF8FF'
  },
  queueStatusText: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.5
  },
  statusServingText: {
    color: theme.colors.success
  },
  statusWaitingText: {
    color: theme.colors.info
  },
  queueCard: {
    padding: 16,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.soft
  },
  queueCardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  queueMain: {
    flex: 1,
    gap: 4
  },
  queueDoctorLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: theme.colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5
  },
  queueDoctorName: {
    fontSize: 17,
    fontWeight: '800',
    color: theme.colors.textPrimary
  },
  queueDepartment: {
    fontSize: 12,
    color: theme.colors.primary,
    fontWeight: '700'
  },
  queueTokenCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.08)'
  },
  queueTokenLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: theme.colors.textSecondary
  },
  queueTokenNumber: {
    fontSize: 20,
    fontWeight: '900',
    color: theme.colors.primaryDark
  },
  queueDivider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginVertical: 14
  },
  queueMetaCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1
  },
  queueMetaVal: {
    fontSize: 15,
    fontWeight: '800',
    color: theme.colors.textPrimary
  },
  queueMetaLbl: {
    fontSize: 11,
    color: theme.colors.textSecondary
  },
  queueNoticeBox: {
    marginTop: 14,
    padding: 12,
    borderRadius: theme.radius.sm,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  queueNoticeText: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    lineHeight: 18,
    textAlign: 'center',
    fontWeight: '600'
  },
  queueWidgetContainerInline: {
    marginTop: 8,
    marginBottom: 16
  },
  mapCard: {
    padding: theme.spacing.md,
    gap: 16
  },
  mapPlaceholder: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  mapIconBg: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: theme.colors.primaryLight,
    alignItems: 'center', 
    justifyContent: 'center'
  },
  mapInfo: {
    flex: 1,
    gap: 2
  },
  mapTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: theme.colors.textPrimary
  },
  mapAddress: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    lineHeight: 18
  },
  mapSubText: {
    fontSize: 11,
    color: theme.colors.primary,
    fontWeight: '700'
  },
  directionButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.sm,
    paddingVertical: 10,
    alignItems: 'center'
  },
  directionButtonText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700'
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12
  },
  featureItem: {
    width: '48%',
    backgroundColor: '#ffffff',
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 12,
    flexDirection: 'row',
    gap: 10,
    ...theme.shadows.soft
  },
  featureIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center'
  },
  featureContent: {
    flex: 1,
    gap: 2
  },
  featureTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: theme.colors.textPrimary
  },
  featureDesc: {
    fontSize: 11,
    color: theme.colors.textSecondary
  },
  teamGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12
  },
  teamCard: {
    width: '48%',
    backgroundColor: '#ffffff', 
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 16,
    alignItems: 'center',
    gap: 4,
    ...theme.shadows.soft
  },
  teamAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4
  },
  teamName: {
    fontSize: 13,
    fontWeight: '800',
    color: theme.colors.textPrimary,
    textAlign: 'center'
  },
  teamNameSmall: {
    fontSize: 11,
    fontWeight: '800', 
    color: theme.colors.textPrimary,
    textAlign: 'center'
  },
  teamRole: {
    fontSize: 11,
    color: theme.colors.primary,
    fontWeight: '700',
    textAlign: 'center'
  },
  teamDept: {
    fontSize: 10,
    color: theme.colors.textSecondary,
    textAlign: 'center'
  },
  mapContainer: {
    gap: 12
  },
  simulatedMap: {
    height: 180,
    backgroundColor: '#E2E8F0',
    borderRadius: theme.radius.md,
    position: 'relative',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center'
  },
  mapGridLineH: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: '#CBD5E1',
    top: '50%'
  },
  mapGridLineV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: '#CBD5E1',
    left: '50%'
  },
  mapPinContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative'
  },
  mapPinPulse: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    zIndex: -1
  },
  mapLabel: {
    position: 'absolute',
    bottom: 12,
    backgroundColor: '#ffffff',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: theme.radius.sm,
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    ...theme.shadows.soft
  },
  tapToOpenIndicator: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: theme.radius.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4
  },
  tapToOpenText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '700'
  },
  mapInfoInline: {
    gap: 2
  },
  emergencyCard: {
    backgroundColor: '#FFF1F1',
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: '#FEE2E2'
  },
  emergencyIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center'
  },
  emergencyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#991B1B'
  },
  emergencyDesc: {
    fontSize: 12,
    color: '#B91C1C',
    lineHeight: 16
  },
  emergencyActions: {
    flexDirection: 'row',
    gap: 10
  },
  sosButton: {
    flex: 1,
    backgroundColor: '#EF4444'
  },
  emergencyDetailsBox: {
    backgroundColor: 'rgba(239, 68, 68, 0.04)',
    borderRadius: theme.radius.sm,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.12)',
    gap: 4
  },
  emergencyDetailsText: {
    fontSize: 12,
    color: '#7F1D1D',
    lineHeight: 16
  },
  driverContactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#ffffff',
    borderRadius: theme.radius.sm,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginTop: 4
  },
  driverAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center'
  },
  driverName: {
    fontSize: 13,
    fontWeight: '800',
    color: theme.colors.textPrimary
  },
  driverPhone: {
    fontSize: 12,
    color: theme.colors.textSecondary
  },
  callDriverButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.sm,
    paddingVertical: 6,
    paddingHorizontal: 12
  },
  callDriverText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '800'
  }
});

export default PatientHomeScreen;
