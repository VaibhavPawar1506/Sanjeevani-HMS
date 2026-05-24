import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { theme } from '../theme/theme';

const InfoCard = ({ title, value, helper, accent = theme.colors.primaryLight }) => (
  <View style={[styles.card, { borderTopColor: accent }]}>
    <Text style={styles.title}>{title}</Text>
    <Text style={styles.value}>{value}</Text>
    {helper ? <Text style={styles.helper}>{helper}</Text> : null}
  </View>
);

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    borderTopWidth: 4,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2
  },
  title: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    fontWeight: '600'
  },
  value: {
    fontSize: 28,
    fontWeight: '800',
    color: theme.colors.primary,
    marginTop: 8
  },
  helper: {
    marginTop: 8,
    color: theme.colors.textSecondary
  }
});

export default InfoCard;
