import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { theme } from '../../theme/theme';
import AppButton from './AppButton';
import AppCard from './AppCard';

const StateView = ({
  icon = null,
  title,
  message,
  actionLabel,
  onAction,
  loading = false
}) => (
  <AppCard muted style={styles.card}>
    {loading ? <ActivityIndicator size="large" color={theme.colors.primary} /> : icon}
    <Text style={styles.title}>{title}</Text>
    {message ? <Text style={styles.message}>{message}</Text> : null}
    {actionLabel && onAction ? <AppButton title={actionLabel} onPress={onAction} style={styles.button} /> : null}
  </AppCard>
);

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 28
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: theme.colors.textPrimary,
    textAlign: 'center'
  },
  message: {
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 21
  },
  button: {
    marginTop: 6,
    minWidth: 180
  }
});

export default StateView;
