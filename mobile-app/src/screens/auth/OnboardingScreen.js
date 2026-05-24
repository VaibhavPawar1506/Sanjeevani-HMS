import React, { useState } from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { ArrowRight, HeartPulse, ShieldCheck, CalendarDays } from 'lucide-react-native';
import { theme } from '../../theme/theme';
import { useAuth } from '../../context/AuthContext';
import AppButton from '../../components/ui/AppButton';

const slides = [
  {
    key: 'care',
    icon: CalendarDays,
    title: 'Book trusted care faster',
    description: 'Find hospitals, doctors, pharmacy services, and lab support from one patient-first mobile experience.'
  },
  {
    key: 'records',
    icon: ShieldCheck,
    title: 'Keep records and bills organised',
    description: 'Track appointments, reports, requests, and profile details without changing the secure backend workflows.'
  },
  {
    key: 'start',
    icon: HeartPulse,
    title: 'Ready to get started?',
    description: 'Sign in with your patient account or create one with OTP verification.'
  }
];

const OnboardingScreen = ({ navigation }) => {
  const [step, setStep] = useState(0);
  const { setHasSeenOnboarding } = useAuth();
  const isLastStep = step === slides.length - 1;
  const slide = slides[step];
  const SlideIcon = slide.icon;

  const finishOnboarding = async (targetScreen) => {
    await setHasSeenOnboarding(true);
    navigation.replace(targetScreen);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        {!isLastStep ? (
          <Pressable onPress={() => setStep(slides.length - 1)} style={styles.skipButton}>
            <Text style={styles.skipText}>Skip</Text>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.content}>
        <View style={styles.heroCard}>
          <View style={styles.glowCircle} />
          <View style={styles.iconShell}>
            <SlideIcon size={70} color={theme.colors.primary} />
          </View>
          <Text style={styles.eyebrow}>Sanjeevani Hospital</Text>
          <Text style={styles.title}>{slide.title}</Text>
          <Text style={styles.description}>{slide.description}</Text>
        </View>

        <View style={styles.progressRow}>
          {slides.map((item, index) => (
            <View key={item.key} style={[styles.dot, index === step && styles.activeDot]} />
          ))}
        </View>

        {isLastStep ? (
          <View style={styles.actionStack}>
            <AppButton title="Sign In" onPress={() => finishOnboarding('Login')} />
            <AppButton title="Create Account" variant="secondary" onPress={() => finishOnboarding('Register')} />
          </View>
        ) : (
          <View style={styles.footer}>
            <View style={styles.footerCopy}>
              <Text style={styles.footerTitle}>Patient-first, backend-safe improvements</Text>
              <Text style={styles.footerText}>We’ve kept the server contracts intact and focused the polish on the mobile experience.</Text>
            </View>
            <Pressable style={styles.nextButton} onPress={() => setStep((current) => current + 1)}>
              <ArrowRight color="#fff" size={22} />
            </Pressable>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background
  },
  topBar: {
    minHeight: 48,
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.lg
  },
  skipButton: {
    paddingVertical: 8,
    paddingHorizontal: 4
  },
  skipText: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    fontWeight: '700'
  },
  content: {
    flex: 1,
    paddingHorizontal: theme.spacing.lg,
    paddingBottom: theme.spacing.xl,
    justifyContent: 'space-between'
  },
  heroCard: {
    flex: 1,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    ...theme.shadows.card
  },
  glowCircle: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: theme.colors.primaryLight,
    top: -70,
    right: -80
  },
  iconShell: {
    width: 132,
    height: 132,
    borderRadius: 40,
    backgroundColor: '#EFF7FF',
    alignItems: 'center',
    justifyContent: 'center'
  },
  eyebrow: {
    marginTop: 24,
    color: theme.colors.primary,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1
  },
  title: {
    marginTop: 14,
    fontSize: 30,
    fontWeight: '800',
    color: theme.colors.textPrimary,
    textAlign: 'center',
    lineHeight: 38
  },
  description: {
    marginTop: 12,
    fontSize: 16,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginVertical: theme.spacing.lg
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: theme.colors.border
  },
  activeDot: {
    width: 28,
    backgroundColor: theme.colors.primary
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16
  },
  footerCopy: {
    flex: 1
  },
  footerTitle: {
    color: theme.colors.textPrimary,
    fontWeight: '800',
    fontSize: 16
  },
  footerText: {
    marginTop: 6,
    color: theme.colors.textSecondary,
    lineHeight: 20
  },
  nextButton: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.soft
  },
  actionStack: {
    gap: 12
  }
});

export default OnboardingScreen;
