import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { House, FileText, Bell, UserRound, Calendar } from 'lucide-react-native';
import { useAuth } from '../context/AuthContext';
import OnboardingScreen from '../screens/auth/OnboardingScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import VerifyOtpScreen from '../screens/auth/VerifyOtpScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import ResetPasswordScreen from '../screens/auth/ResetPasswordScreen';
import PatientHomeScreen from '../screens/patient/PatientHomeScreen';
import AppointmentsScreen from '../screens/patient/AppointmentsScreen';
import TopDoctorsScreen from '../screens/patient/TopDoctorsScreen';
import DoctorDetailScreen from '../screens/patient/DoctorDetailScreen';
import LabTestsScreen from '../screens/patient/LabTestsScreen';
import PharmacyScreen from '../screens/patient/PharmacyScreen';
import PharmacyDetailScreen from '../screens/patient/PharmacyDetailScreen';
import ReportsScreen from '../screens/patient/ReportsScreen';
import NotificationScreen from '../screens/patient/NotificationScreen';
import ProfileScreen from '../screens/patient/ProfileScreen';
import BillsScreen from '../screens/patient/BillsScreen';
import RecordsScreen from '../screens/patient/RecordsScreen';
import CartScreen from '../screens/patient/CartScreen';
import TelemedicineScreen from '../screens/patient/TelemedicineScreen';
import WellnessScreen from '../screens/patient/WellnessScreen';
import InsuranceScreen from '../screens/patient/InsuranceScreen';
import ConsentScreen from '../screens/patient/ConsentScreen';
import { theme } from '../theme/theme';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const screenOptions = {
  headerStyle: { backgroundColor: theme.colors.surface },
  headerTintColor: theme.colors.primary,
  headerTitleStyle: { fontWeight: '700' },
  headerShadowVisible: false,
};

const iconMap = {
  Home: House,
  Appointments: Calendar,
  Reports: FileText,
  Notification: Bell,
  Profile: UserRound
};

const PatientTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarActiveTintColor: theme.colors.primary,
      tabBarInactiveTintColor: theme.colors.textSecondary,
      tabBarStyle: {
        height: 76,
        paddingBottom: 14,
        paddingTop: 12,
        backgroundColor: theme.colors.surface,
        borderTopWidth: 0,
        elevation: 10,
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: -6 },
        shadowOpacity: 0.08,
        shadowRadius: 16,
      },
      tabBarLabelStyle: {
        fontSize: 11,
        fontWeight: '700',
      },
      tabBarIcon: ({ color, focused }) => {
        const Icon = iconMap[route.name];
        return (
          <View style={{
            minWidth: 42,
            minHeight: 32,
            borderRadius: 16,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: focused ? theme.colors.primaryLight : 'transparent'
          }}>
            <Icon color={color} size={22} />
          </View>
        );
      }
    })}
  >
    <Tab.Screen name="Home" component={PatientHomeScreen} />
    <Tab.Screen name="Appointments" component={AppointmentsScreen} />
    <Tab.Screen name="Reports" component={ReportsScreen} />
    <Tab.Screen name="Notification" component={NotificationScreen} />
    <Tab.Screen name="Profile" component={ProfileScreen} />
  </Tab.Navigator>
);

const AppNavigator = () => {
  const { bootstrapping, isAuthenticated, user, hasSeenOnboarding } = useAuth();

  if (bootstrapping) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.background }}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  const isPatientSession = user?.role === 'PATIENT';

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      {isAuthenticated && isPatientSession ? (
        <>
          <Stack.Screen
            name="PatientRoot"
            component={PatientTabs}
            options={{ headerShown: false }}
          />
          <Stack.Screen name="TopDoctors" component={TopDoctorsScreen} options={{ headerShown: false }} />
          <Stack.Screen name="DoctorDetail" component={DoctorDetailScreen} options={{ headerShown: false }} />
          <Stack.Screen name="LabTests" component={LabTestsScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Pharmacy" component={PharmacyScreen} options={{ headerShown: false }} />
          <Stack.Screen name="PharmacyDetail" component={PharmacyDetailScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Bills" component={BillsScreen} options={{ headerShown: false }} />
          <Stack.Screen name="MedicalRecords" component={RecordsScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Cart" component={CartScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Telemedicine" component={TelemedicineScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Wellness" component={WellnessScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Insurance" component={InsuranceScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Consent" component={ConsentScreen} options={{ headerShown: false }} />
        </>
      ) : isAuthenticated ? (
        <Stack.Screen
          name="UnsupportedRole"
          component={LoginScreen}
          options={{ headerShown: false }}
        />
      ) : !hasSeenOnboarding ? (
        <Stack.Screen name="Onboarding" component={OnboardingScreen} options={{ headerShown: false }} />
      ) : (
        <>
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Register" component={RegisterScreen} options={{ headerShown: false }} />
          <Stack.Screen name="VerifyOtp" component={VerifyOtpScreen} options={{ headerShown: false }} />
          <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} options={{ headerShown: false }} />
          <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} options={{ headerShown: false }} />
        </>
      )}
    </Stack.Navigator>
  );
};

export default AppNavigator;
