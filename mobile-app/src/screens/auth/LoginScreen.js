import React, { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View, Platform } from 'react-native';
import { Mail, Lock, EyeOff, Eye, Apple } from 'lucide-react-native';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import * as AppleAuthentication from 'expo-apple-authentication';
import Svg, { Path } from 'react-native-svg';
import { useAuth } from '../../context/AuthContext';
import { theme } from '../../theme/theme';
import AuthScreenLayout from '../../components/ui/AuthScreenLayout';
import AppButton from '../../components/ui/AppButton';
import AppInput from '../../components/ui/AppInput';
import { getErrorMessage } from '../../utils/errors';
import { getLoginErrors, normalizeEmail } from '../../utils/validation';

GoogleSignin.configure({
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || '581702931498-placeholder.apps.googleusercontent.com',
  offlineAccess: true,
});

const GoogleIcon = ({ size = 20 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <Path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <Path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      fill="#FBBC05"
    />
    <Path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="#EA4335"
    />
  </Svg>
);

const LoginScreen = ({ navigation }) => {
  const { login, socialLogin } = useAuth();
  const [form, setForm] = useState(
    __DEV__
      ? { email: 'patient@test.com', password: 'patient123' }
      : { email: '', password: '' }
  );
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const canSubmit = useMemo(
    () => Boolean(form.email.trim() && form.password.trim() && !loading),
    [form.email, form.password, loading]
  );

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleLogin = async () => {
    const nextErrors = getLoginErrors(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setLoading(true);
    try {
      const processedEmail = form.email.includes('@') ? normalizeEmail(form.email) : form.email.trim();
      await login({ email: processedEmail, password: form.password });
    } catch (error) {
      Alert.alert('Sign in failed', getErrorMessage(error, 'Please check your credentials and try again.'));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();
      const email = userInfo.user.email;
      const fullName = userInfo.user.name;
      const providerId = userInfo.user.id;
      
      await socialLogin({
        email,
        fullName,
        provider: 'GOOGLE',
        providerId,
      });
    } catch (error) {
      console.warn("Google Sign-In failed or not configured natively. Falling back to simulated login.", error);
      Alert.alert(
        'Simulated Google Sign-In',
        'Google Play services or development credentials are not active on this device. Would you like to proceed with a simulated Google login for testing?',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Proceed as Google User', 
            onPress: async () => {
              setLoading(true);
              try {
                await socialLogin({
                  email: 'google-patient@test.com',
                  fullName: 'Google User',
                  provider: 'GOOGLE',
                  providerId: 'google_123456789',
                });
              } catch (err) {
                Alert.alert('Simulated Login Failed', getErrorMessage(err));
              } finally {
                setLoading(false);
              }
            }
          }
        ]
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAppleSignIn = async () => {
    setLoading(true);
    try {
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });
      
      const fullName = credential.fullName 
        ? `${credential.fullName.givenName || ''} ${credential.fullName.familyName || ''}`.trim() 
        : 'Apple User';
        
      await socialLogin({
        email: credential.email || 'apple-user@privaterelay.appleid.com',
        fullName,
        provider: 'APPLE',
        providerId: credential.user,
      });
    } catch (error) {
      console.warn("Apple Sign-In failed or not configured natively. Falling back to simulated login.", error);
      Alert.alert(
        'Simulated Apple Sign-In',
        'Apple Sign-In is not supported or active on this device. Would you like to proceed with a simulated Apple login for testing?',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Proceed as Apple User', 
            onPress: async () => {
              setLoading(true);
              try {
                await socialLogin({
                  email: 'apple-patient@test.com',
                  fullName: 'Apple User',
                  provider: 'APPLE',
                  providerId: 'apple_987654321',
                });
              } catch (err) {
                Alert.alert('Simulated Login Failed', getErrorMessage(err));
              } finally {
                setLoading(false);
              }
            }
          }
        ]
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthScreenLayout
      title="Welcome back"
      subtitle="Sign in to manage appointments, records, bills, and pharmacy orders with the same secure patient account."
      footerText="Don't have an account?"
      footerActionLabel="Create one"
      onFooterAction={() => navigation.navigate('Register')}
    >
      <AppInput
        label="Mobile Number or Email"
        value={form.email}
        onChangeText={(text) => updateField('email', text)}
        placeholder="Email or Mobile number"
        autoCapitalize="none"
        keyboardType="email-address"
        icon={<Mail color={theme.colors.textSecondary} size={18} />}
        error={errors.email}
      />

      <AppInput
        label="Password"
        value={form.password}
        onChangeText={(text) => updateField('password', text)}
        placeholder="Enter your password"
        secureTextEntry={!showPassword}
        autoComplete="password"
        icon={<Lock color={theme.colors.textSecondary} size={18} />}
        rightElement={(
          <Pressable onPress={() => setShowPassword((current) => !current)} style={styles.inlineAction}>
            {showPassword ? <Eye color={theme.colors.textSecondary} size={18} /> : <EyeOff color={theme.colors.textSecondary} size={18} />}
          </Pressable>
        )}
        error={errors.password}
      />

      <View style={styles.forgotRow}>
        <Text style={styles.supportText}>Use the same patient account registered with the backend.</Text>
        <Pressable accessibilityRole="button" onPress={() => navigation.navigate('ForgotPassword')}>
          <Text style={styles.linkText}>Forgot password?</Text>
        </Pressable>
      </View>

      <AppButton title="Sign In" onPress={handleLogin} loading={loading} disabled={!canSubmit} />

      {/* OR Divider */}
      <View style={styles.dividerRow}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>OR SIGN IN WITH</Text>
        <View style={styles.dividerLine} />
      </View>

      {/* Social Logins */}
      {Platform.OS === 'android' && (
        <AppButton 
          title="Sign in with Google" 
          onPress={handleGoogleSignIn} 
          variant="secondary"
          icon={<GoogleIcon size={20} />}
          style={styles.googleButton}
          textStyle={styles.googleButtonText}
          loading={loading}
        />
      )}

      {Platform.OS === 'ios' && (
        <AppButton 
          title="Sign in with Apple" 
          onPress={handleAppleSignIn} 
          icon={<Apple color="#FFFFFF" size={20} />}
          style={styles.appleButton}
          textStyle={styles.appleButtonText}
          loading={loading}
        />
      )}
    </AuthScreenLayout>
  );
};

const styles = StyleSheet.create({
  inlineAction: {
    padding: 6
  },
  forgotRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    alignItems: 'center'
  },
  supportText: {
    flex: 1,
    color: theme.colors.textSecondary,
    fontSize: 13,
    lineHeight: 18
  },
  linkText: {
    color: theme.colors.primary,
    fontWeight: '700',
    fontSize: 13
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 18,
    gap: 12
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: theme.colors.border
  },
  dividerText: {
    color: theme.colors.textSecondary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1
  },
  googleButton: {
    backgroundColor: '#FFFFFF',
    borderColor: '#D1D5DB',
    borderWidth: 1,
    borderRadius: 12,
    marginTop: 4
  },
  googleButtonText: {
    color: '#374151',
    fontWeight: '700'
  },
  appleButton: {
    backgroundColor: '#000000',
    borderRadius: 12,
    marginTop: 4
  },
  appleButtonText: {
    color: '#FFFFFF',
    fontWeight: '700'
  }
});

export default LoginScreen;
