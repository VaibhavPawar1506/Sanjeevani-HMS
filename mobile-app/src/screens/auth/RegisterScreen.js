import React, { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Mail, Lock, User, Phone, EyeOff, Eye, Square, CheckSquare, ChevronDown } from 'lucide-react-native';
import authService from '../../services/authService';
import { theme } from '../../theme/theme';
import AuthScreenLayout from '../../components/ui/AuthScreenLayout';
import AppButton from '../../components/ui/AppButton';
import AppInput from '../../components/ui/AppInput';
import { getErrorMessage } from '../../utils/errors';
import { getRegisterErrors, normalizeEmail, normalizePhone } from '../../utils/validation';

const fieldValue = (value) => (typeof value === 'string' ? value : '');

const RegisterScreen = ({ navigation }) => {
  const [form, setForm] = useState({
    username: '',
    email: '',
    countryCode: '+91',
    mobileNumber: '',
    password: ''
  });
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showCountryPicker, setShowCountryPicker] = useState(false);

  const COUNTRY_CODES = [
    { code: '+91', label: 'India' },
    { code: '+1', label: 'United States/Canada' },
    { code: '+44', label: 'United Kingdom' },
    { code: '+61', label: 'Australia' },
    { code: '+81', label: 'Japan' },
    { code: '+49', label: 'Germany' },
    { code: '+33', label: 'France' },
    { code: '+86', label: 'China' },
  ];

  const canSubmit = useMemo(
    () => Boolean(fieldValue(form.username).trim() && fieldValue(form.email).trim() && fieldValue(form.mobileNumber).trim() && form.password && agreeTerms && !loading),
    [agreeTerms, form.email, form.mobileNumber, form.password, form.username, loading]
  );

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleRegister = async () => {
    const nextErrors = getRegisterErrors(form, agreeTerms);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setLoading(true);
    try {
      const response = await authService.requestPatientRegistrationOtp({
        username: fieldValue(form.username).trim(),
        email: normalizeEmail(form.email),
        mobileNumber: form.countryCode + normalizePhone(form.mobileNumber),
        password: form.password
      });

      if (!response?.challengeId) {
        throw new Error('Registration service did not return the OTP challenge.');
      }

      navigation.navigate('VerifyOtp', {
        challengeId: response.challengeId,
        email: response.email || normalizeEmail(form.email),
        phone: response.phone,
        deliveryChannel: response.deliveryChannel
      });
    } catch (error) {
      const message = getErrorMessage(error, 'Unable to start registration right now.');
      if (message.toLowerCase().includes('account already exists')) {
        Alert.alert('Account exists', 'This email is already registered. Please sign in instead.', [
          { text: 'Go to Sign In', onPress: () => navigation.navigate('Login') }
        ]);
      } else {
        Alert.alert('Registration failed', message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthScreenLayout
      title="Create your patient account"
      subtitle="We'll keep the same backend registration flow and help you complete it with clearer guidance and validation."
      footerText="Already have an account?"
      footerActionLabel="Sign in"
      onFooterAction={() => navigation.navigate('Login')}
    >
      <AppInput
        label="Full name"
        value={form.username}
        onChangeText={(text) => updateField('username', text)}
        placeholder="Enter your full name"
        autoComplete="name"
        icon={<User color={theme.colors.textSecondary} size={18} />}
        error={errors.username}
      />

      <AppInput
        label="Email"
        value={form.email}
        onChangeText={(text) => updateField('email', text)}
        placeholder="name@example.com"
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
        icon={<Mail color={theme.colors.textSecondary} size={18} />}
        error={errors.email}
      />

      <AppInput
        label="Mobile number"
        value={form.mobileNumber}
        onChangeText={(text) => updateField('mobileNumber', text)}
        placeholder="Enter your mobile number"
        keyboardType="phone-pad"
        autoComplete="tel"
        icon={
          <Pressable 
            style={styles.countryCodePicker}
            onPress={() => setShowCountryPicker(true)}
          >
            <Text style={styles.countryCodeText}>{form.countryCode}</Text>
            <ChevronDown color={theme.colors.textSecondary} size={16} />
          </Pressable>
        }
        hint="Use the phone number linked to your patient records."
        error={errors.mobileNumber}
      />

      <AppInput
        label="Password"
        value={form.password}
        onChangeText={(text) => updateField('password', text)}
        placeholder="Create a strong password"
        secureTextEntry={!showPassword}
        icon={<Lock color={theme.colors.textSecondary} size={18} />}
        rightElement={(
          <Pressable onPress={() => setShowPassword((current) => !current)} style={styles.iconButton}>
            {showPassword ? <Eye color={theme.colors.textSecondary} size={18} /> : <EyeOff color={theme.colors.textSecondary} size={18} />}
          </Pressable>
        )}
        hint="At least 8 characters."
        error={errors.password}
      />

      <Pressable style={[styles.termsRow, errors.agreeTerms && styles.termsRowError]} onPress={() => {
        setAgreeTerms((current) => !current);
        setErrors((current) => ({ ...current, agreeTerms: undefined }));
      }}>
        {agreeTerms ? (
          <CheckSquare color={theme.colors.primary} size={20} />
        ) : (
          <Square color={theme.colors.textSecondary} size={20} />
        )}
        <Text style={styles.termsText}>
          I agree to the <Text style={styles.inlineLink}>Terms of Service</Text> and <Text style={styles.inlineLink}>Privacy Policy</Text>.
        </Text>
      </Pressable>
      {errors.agreeTerms ? <Text style={styles.errorText}>{errors.agreeTerms}</Text> : null}

      <AppButton title="Send Verification Code" onPress={handleRegister} loading={loading} disabled={!canSubmit} />

      {showCountryPicker && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Country Code</Text>
            {COUNTRY_CODES.map((item) => (
              <Pressable
                key={item.code}
                style={styles.countryOption}
                onPress={() => {
                  updateField('countryCode', item.code);
                  setShowCountryPicker(false);
                }}
              >
                <Text style={styles.countryOptionCode}>{item.code}</Text>
                <Text style={styles.countryOptionLabel}>{item.label}</Text>
              </Pressable>
            ))}
            <AppButton 
              title="Cancel" 
              variant="secondary" 
              onPress={() => setShowCountryPicker(false)} 
              style={styles.cancelButton}
            />
          </View>
        </View>
      )}
    </AuthScreenLayout>
  );
};

const styles = StyleSheet.create({
  iconButton: {
    padding: 6
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 14
  },
  termsRowError: {
    borderColor: theme.colors.danger
  },
  termsText: {
    flex: 1,
    color: theme.colors.textSecondary,
    lineHeight: 20,
    fontSize: 13
  },
  inlineLink: {
    color: theme.colors.primary,
    fontWeight: '700'
  },
  errorText: {
    marginTop: -4,
    color: theme.colors.danger,
    fontSize: 12,
    fontWeight: '600'
  },
  countryCodePicker: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingRight: 8,
    borderRightWidth: 1,
    borderRightColor: theme.colors.border,
    marginRight: 4,
    height: 30
  },
  countryCodeText: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.colors.textPrimary
  },
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000
  },
  modalContent: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    padding: 20,
    width: '85%',
    maxWidth: 400
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginBottom: 16
  },
  countryOption: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    alignItems: 'center'
  },
  countryOptionCode: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.primary,
    width: 60
  },
  countryOptionLabel: {
    fontSize: 16,
    color: theme.colors.textPrimary,
    flex: 1
  },
  cancelButton: {
    marginTop: 20
  }
});

export default RegisterScreen;
