import React from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../theme/theme';

const ScreenShell = ({
  title,
  subtitle,
  children,
  scroll = true,
  rightAction = null,
  refreshing = false,
  onRefresh = null
}) => {
  const Container = scroll ? ScrollView : View;
  const refreshControl = scroll && onRefresh
    ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.primary} />
    : undefined;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Container
        contentContainerStyle={styles.content}
        refreshControl={refreshControl}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.headingCopy}>
            <Text style={styles.title}>{title}</Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          </View>
          {rightAction}
        </View>
        {children}
      </Container>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background
  },
  content: {
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.xxl,
    gap: theme.spacing.md
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.md
  },
  headingCopy: {
    flex: 1
  },
  title: {
    fontSize: theme.typography.h1,
    fontWeight: '800',
    color: theme.colors.textPrimary
  },
  subtitle: {
    marginTop: 8,
    color: theme.colors.textSecondary,
    lineHeight: 21,
    fontSize: theme.typography.body
  }
});

export default ScreenShell;
