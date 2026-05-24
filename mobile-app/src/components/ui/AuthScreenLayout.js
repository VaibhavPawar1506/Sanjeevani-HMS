import React from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HeartPulse } from 'lucide-react-native';
import { theme } from '../../theme/theme';

const AuthScreenLayout = ({
  eyebrow = 'Sanjeevani Hospital',
  title,
  subtitle,
  children,
  footerText,
  footerActionLabel,
  onFooterAction
}) => (
  <SafeAreaView style={styles.safeArea}>
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <View style={styles.logoBadge}>
            <HeartPulse color={theme.colors.primary} size={24} />
          </View>
          <Text style={styles.eyebrow}>{eyebrow}</Text>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>

        <View style={styles.card}>{children}</View>

        {footerText && footerActionLabel && onFooterAction ? (
          <View style={styles.footer}>
            <Text style={styles.footerText}>{footerText}</Text>
            <Pressable onPress={onFooterAction}>
              <Text style={styles.footerAction}>{footerActionLabel}</Text>
            </Pressable>
          </View>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>
);

const styles = StyleSheet.create({
  flex: {
    flex: 1
  },
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background
  },
  content: {
    flexGrow: 1,
    padding: theme.spacing.lg,
    justifyContent: 'center',
    gap: theme.spacing.lg
  },
  hero: {
    gap: 8
  },
  logoBadge: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center'
  },
  eyebrow: {
    color: theme.colors.primary,
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.8
  },
  title: {
    fontSize: theme.typography.hero,
    fontWeight: '800',
    color: theme.colors.textPrimary
  },
  subtitle: {
    color: theme.colors.textSecondary,
    lineHeight: 22,
    fontSize: theme.typography.body
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: theme.spacing.md,
    ...theme.shadows.card
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6
  },
  footerText: {
    color: theme.colors.textSecondary,
    fontSize: 14
  },
  footerAction: {
    color: theme.colors.primary,
    fontSize: 14,
    fontWeight: '700'
  }
});

export default AuthScreenLayout;
