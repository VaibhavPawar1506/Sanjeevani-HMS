import React, { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Phone, KeyRound, ChevronDown } from 'lucide-react-native';
import { theme } from '../../theme/theme';
import AuthScreenLayout from '../../components/ui/AuthScreenLayout';
import AppButton from '../../components/ui/AppButton';
import AppInput from '../../components/ui/AppInput';
import AppCard from '../../components/ui/AppCard';
import { authAPI } from '../../services/api/auth';
import { getErrorMessage } from '../../utils/errors';
import { getPhoneError, normalizePhone } from '../../utils/validation';

const ForgotPasswordScreen = ({ navigation }) => {
  const [countryCode, setCountryCode] = useState('+91');
  const [mobileNumber, setMobileNumber] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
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

  const isValid = useMemo(() => Boolean(mobileNumber.trim() && !loading), [mobileNumber, loading]);

  const handleSubmit = async () => {
    const phoneError = getPhoneError(mobileNumber);
    setError(phoneError);
    if (phoneError) {
      return;
    }

    const fullPhone = countryCode + normalizePhone(mobileNumber);
    setLoading(true);
    try {
      const response = await authAPI.forgotPassword({ phone: fullPhone });
      const challenge = response?.data?.data || response?.data || response;
      
      Alert.alert(
        'Verification code sent',
        `A 6-digit verification code has been sent to your mobile number: ${challenge.phone || fullPhone}.`,
        [
          {
            text: 'OK',
            onPress: () => {
              navigation.navigate('ResetPassword', {
                challengeId: challenge.challengeId,
                phone: challenge.phone || fullPhone,
                deliveryChannel: challenge.deliveryChannel
              });
            }
          }
        ]
      );
    } catch (apiError) {
      Alert.alert(
        'Request failed',
        getErrorMessage(apiError, 'No registered user was found with that mobile number. Please check the number and try again.')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthScreenLayout
      title="Reset with mobile OTP"
      subtitle="Enter the registered mobile number linked to your patient account. We will send a secure 6-digit verification code via SMS."
      footerText="Remembered password?"
      footerActionLabel="Sign in"
      onFooterAction={() => navigation.navigate('Login')}
    >
      <AppCard muted style={styles.infoCard}>
        <KeyRound color={theme.colors.primary} size={22} />
        <View style={styles.infoTextWrap}>
          <Text style={styles.infoTitle}>SMS Password Recovery</Text>
          <Text style={styles.infoText}>For maximum security, you will receive a secure OTP code on your mobile device to configure a new password.</Text>
        </View>
      </AppCard>

      <AppInput
        label="Registered Mobile Number"
        value={mobileNumber}
        onChangeText={(text) => {
          setMobileNumber(text);
          setError('');
        }}
        placeholder="Enter mobile number"
        keyboardType="phone-pad"
        autoComplete="tel"
        icon={
          <Pressable 
            style={styles.countryCodePicker}
            onPress={() => setShowCountryPicker(true)}
          >
            <Text style={styles.countryCodeText}>{countryCode}</Text>
            <ChevronDown color={theme.colors.textSecondary} size={16} />
          </Pressable>
        }
        error={error}
      />

      <AppButton
        title="Send secure OTP code"
        onPress={handleSubmit}
        loading={loading}
        disabled={!isValid}
        style={styles.submitBtn}
      />

      {showCountryPicker && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Country Code</Text>
            {COUNTRY_CODES.map((item) => (
              <Pressable
                key={item.code}
                style={styles.countryOption}
                onPress={() => {
                  setCountryCode(item.code);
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
  infoCard: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
    marginBottom: 10
  },
  infoTextWrap: {
    flex: 1
  },
  infoTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: theme.colors.textPrimary
  },
  infoText: {
    marginTop: 4,
    color: theme.colors.textSecondary,
    lineHeight: 20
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
  submitBtn: {
    marginTop: 10
  },
  modalOverlay: {
    position: 'absolute',
    left: -20,
    right: -20,
    top: -100,
    bottom: -100,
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

export default ForgotPasswordScreen;
