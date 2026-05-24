import React, { useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, View, Pressable } from 'react-native';
import { ShieldCheck, Lock, EyeOff, Eye } from 'lucide-react-native';
import { theme } from '../../theme/theme';
import { useAuth } from '../../context/AuthContext';
import AuthScreenLayout from '../../components/ui/AuthScreenLayout';
import AppButton from '../../components/ui/AppButton';
import AppInput from '../../components/ui/AppInput';
import AppCard from '../../components/ui/AppCard';
import { authAPI } from '../../services/api/auth';
import { getErrorMessage } from '../../utils/errors';
import { getOtpError, getPasswordError } from '../../utils/validation';

const ResetPasswordScreen = ({ route, navigation }) => {
  const challengeId = route.params?.challengeId || '';
  const phone = route.params?.phone || '';

  const { setAuthenticatedSession } = useAuth();

  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const canSubmit = useMemo(() => {
    return Boolean(otp.trim() && password.trim() && confirmPassword.trim() && !loading);
  }, [otp, password, confirmPassword, loading]);

  const updateField = (field, value, setter) => {
    setter(value);
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleReset = async () => {
    const nextErrors = {};
    const otpErr = getOtpError(otp);
    if (otpErr) nextErrors.otp = otpErr;

    const pwdErr = getPasswordError(password);
    if (pwdErr) nextErrors.password = pwdErr;

    if (password !== confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setLoading(true);
    try {
      const response = await authAPI.resetPassword({
        challengeId,
        otp: otp.trim(),
        newPassword: password
      });
      const session = response?.data?.data || response?.data || response;

      await setAuthenticatedSession(session);
      Alert.alert(
        'Success',
        'Your password has been reset successfully and you are now signed in.'
      );
    } catch (resetErr) {
      Alert.alert('Reset failed', getErrorMessage(resetErr, 'Unable to reset your password. Please verify your OTP code.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthScreenLayout
      title="Create new password"
      subtitle={`Enter the 6-digit code sent to ${phone} along with your new password.`}
      footerText="Remembered password?"
      footerActionLabel="Sign in"
      onFooterAction={() => navigation.navigate('Login')}
    >
      <AppCard muted style={styles.infoCard}>
        <ShieldCheck color={theme.colors.success} size={22} />
        <View style={styles.infoTextWrap}>
          <Text style={styles.infoTitle}>Secure verification</Text>
          <Text style={styles.infoText}>We will verify the code and immediately activate your new credentials.</Text>
        </View>
      </AppCard>

      <AppInput
        label="Verification code"
        value={otp}
        onChangeText={(text) => {
          const formatted = text.replace(/[^\d]/g, '');
          updateField('otp', formatted, setOtp);
        }}
        placeholder="6-digit code"
        keyboardType="number-pad"
        maxLength={6}
        error={errors.otp}
        inputStyle={styles.otpInput}
      />

      <AppInput
        label="New Password"
        value={password}
        onChangeText={(text) => updateField('password', text, setPassword)}
        placeholder="At least 6 characters"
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

      <AppInput
        label="Confirm New Password"
        value={confirmPassword}
        onChangeText={(text) => updateField('confirmPassword', text, setConfirmPassword)}
        placeholder="Re-enter password"
        secureTextEntry={!showPassword}
        icon={<Lock color={theme.colors.textSecondary} size={18} />}
        error={errors.confirmPassword}
      />

      <AppButton
        title="Reset password & sign in"
        onPress={handleReset}
        loading={loading}
        disabled={!canSubmit}
      />
    </AuthScreenLayout>
  );
};

const styles = StyleSheet.create({
  infoCard: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
    marginBottom: 20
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
  inlineAction: {
    padding: 6
  },
  otpInput: {
    textAlign: 'center',
    fontSize: 24,
    letterSpacing: 8,
    fontWeight: '700'
  }
});

export default ResetPasswordScreen;
