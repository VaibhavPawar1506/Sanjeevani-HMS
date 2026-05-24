import React from 'react';
import { StyleSheet, View } from 'react-native';
import { theme } from '../../theme/theme';

const AppCard = ({ children, style, muted = false }) => (
  <View style={[styles.card, muted && styles.mutedCard, style]}>
    {children}
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.md,
    ...theme.shadows.soft
  },
  mutedCard: {
    backgroundColor: theme.colors.surfaceMuted
  }
});

export default AppCard;
