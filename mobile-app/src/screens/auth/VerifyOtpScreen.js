import React, { useMemo, useState, useEffect } from 'react';
import { Alert, StyleSheet, Text, View, Pressable } from 'react-native';
import { ShieldCheck } from 'lucide-react-native';
import authService from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import { theme } from '../../theme/theme';
import AuthScreenLayout from '../../components/ui/AuthScreenLayout';
import AppButton from '../../components/ui/AppButton';
import AppInput from '../../components/ui/AppInput';
import AppCard from '../../components/ui/AppCard';
import { getErrorMessage } from '../../utils/errors';
import { getOtpError } from '../../utils/validation';

const VerifyOtpScreen = ({ route, navigation }) => {
  const email = route.params?.email || '';
  const phone = route.params?.phone || '';
  const initialChannel = route.params?.deliveryChannel || 'SMS';
  const challengeId = route.params?.challengeId || '';
  
  const { setAuthenticatedSession } = useAuth();
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [currentChannel, setCurrentChannel] = useState(initialChannel);
  const [cooldown, setCooldown] = useState(60);

  useEffect(() => {
    let timer;
    if (cooldown > 0) {
      timer = setInterval(() => setCooldown(c => c - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [cooldown]);

  const maskedEmail = useMemo(() => {
    const [name, domain] = email.split('@');
    if (!name || !domain) return email;
    return `${name.slice(0, 2)}***@${domain}`;
  }, [email]);

  const deliveryTargetText = currentChannel === 'EMAIL' 
    ? (maskedEmail || 'your email inbox') 
    : (phone || 'your mobile number');

  const switchChannelText = currentChannel === 'EMAIL' ? 'Send via SMS instead' : 'Send via Email instead';
  const nextChannel = currentChannel === 'EMAIL' ? 'SMS' : 'EMAIL';

  const handleVerifyOtp = async () => {
    const error = getOtpError(otp);
    setOtpError(error);
    if (error) {
      return;
    }

    setLoading(true);
    try {
      const session = await authService.verifyPatientRegistrationOtp({ challengeId, otp: otp.trim() });
      await setAuthenticatedSession(session);
      Alert.alert(
        'Registration successful',
        'Your patient account has been verified successfully.'
      );
    } catch (verificationError) {
      Alert.alert('Verification failed', getErrorMessage(verificationError, 'Unable to verify the code.'));
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async (channelToUse) => {
    if (cooldown > 0 && channelToUse === currentChannel) return;
    
    setResending(true);
    try {
      const response = await authService.resendRegistrationOtp({ 
        challengeId, 
        channel: channelToUse 
      });
      
      setCurrentChannel(response.deliveryChannel || channelToUse);
      setCooldown(60);
      setOtp('');
      
      Alert.alert('Code sent', `A new verification code has been sent via ${response.deliveryChannel || channelToUse}.`);
    } catch (error) {
      Alert.alert('Resend failed', getErrorMessage(error, 'Unable to resend code right now.'));
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthScreenLayout
      title="Verify your account"
      subtitle={`Enter the 6-digit code sent to ${deliveryTargetText} to finish creating your patient account.`}
      footerText="Already verified?"
      footerActionLabel="Go to sign in"
      onFooterAction={() => navigation.navigate('Login')}
    >
      <AppCard muted style={styles.infoCard}>
        <ShieldCheck color={theme.colors.success} size={22} />
        <View style={styles.infoTextWrap}>
          <Text style={styles.infoTitle}>Secure verification</Text>
          <Text style={styles.infoText}>This step verifies the code with the backend before creating your patient account.</Text>
        </View>
      </AppCard>

      <AppInput
        label={`Verification code (${currentChannel})`}
        value={otp}
        onChangeText={(text) => {
          setOtp(text.replace(/[^\d]/g, ''));
          setOtpError('');
        }}
        placeholder="6-digit code"
        keyboardType="number-pad"
        maxLength={6}
        error={otpError}
        inputStyle={styles.otpInput}
      />

      <View style={styles.resendContainer}>
        <Pressable 
          onPress={() => handleResend(currentChannel)} 
          disabled={cooldown > 0 || resending}
          style={styles.resendAction}
        >
          <Text style={[styles.resendText, (cooldown > 0 || resending) && styles.disabledText]}>
            {resending ? 'Sending...' : cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}
          </Text>
        </Pressable>
        
        <Pressable onPress={() => handleResend(nextChannel)} disabled={resending} style={styles.resendAction}>
          <Text style={styles.switchText}>{switchChannelText}</Text>
        </Pressable>
      </View>

      <AppButton title="Verify & Create Account" onPress={handleVerifyOtp} loading={loading} disabled={!otp.trim()} />
    </AuthScreenLayout>
  );
};

const styles = StyleSheet.create({
  infoCard: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start'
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
  otpInput: {
    textAlign: 'center',
    fontSize: 24,
    letterSpacing: 8,
    fontWeight: '700'
  },
  resendContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    marginTop: -8,
  },
  resendAction: {
    paddingVertical: 8,
  },
  resendText: {
    color: theme.colors.primary,
    fontWeight: '600',
    fontSize: 14,
  },
  switchText: {
    color: theme.colors.textSecondary,
    fontWeight: '500',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  disabledText: {
    color: theme.colors.textMuted,
  }
});

export default VerifyOtpScreen;
