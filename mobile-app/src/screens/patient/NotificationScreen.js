import React from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BellRing, CheckCircle2, MoreVertical } from 'lucide-react-native';
import { theme } from '../../theme/theme';
import { useNotifications } from '../../hooks/useNotifications';
import { getErrorMessage } from '../../utils/errors';

const NotificationScreen = () => {
  const { notifications, isLoading, error, refetch, markAsRead } = useNotifications();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.iconButtonPlaceholder} />
        <Text style={styles.headerTitle}>Notifications</Text>
        <Pressable style={styles.iconButton}>
          <MoreVertical color={theme.colors.textPrimary} size={24} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={false} onRefresh={refetch} tintColor={theme.colors.primary} />}
      >
        <View style={styles.heroCard}>
          <BellRing color={theme.colors.primary} size={24} />
          <View style={{ flex: 1 }}>
            <Text style={styles.heroTitle}>Care updates</Text>
            <Text style={styles.heroText}>Appointment reminders, report updates, and account alerts from the backend appear here.</Text>
          </View>
        </View>

        {isLoading ? (
          <View style={styles.centerState}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={styles.helperText}>Loading notifications...</Text>
          </View>
        ) : error ? (
          <View style={styles.emptyCard}>
            <Text style={styles.helperText}>{getErrorMessage(error, 'Unable to load notifications right now.')}</Text>
          </View>
        ) : !notifications || !Array.isArray(notifications) || notifications.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.helperText}>No unread notifications.</Text>
          </View>
        ) : notifications.map((notification) => (
          <View key={notification.id} style={styles.card}>
            <View style={styles.cardIconWrap}>
              <BellRing color={theme.colors.primary} size={20} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>{notification.title || 'Notification'}</Text>
              <Text style={styles.cardMeta}>{notification.message || notification.body || 'You have a new update.'}</Text>
              {notification.createdAt ? (
                <Text style={styles.cardSource}>{new Date(notification.createdAt).toLocaleString()}</Text>
              ) : null}
            </View>
            <Pressable style={styles.readButton} onPress={() => markAsRead(notification.id)}>
              <CheckCircle2 color={theme.colors.success} size={18} />
            </Pressable>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: theme.colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff'
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: theme.colors.textPrimary },
  iconButtonPlaceholder: { width: 40 },
  iconButton: { padding: 8 },
  scrollContent: { padding: 16, paddingBottom: 40 },
  heroCard: {
    backgroundColor: theme.colors.primaryLight,
    borderRadius: theme.radius.md,
    padding: 16,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.12)'
  },
  heroTitle: { color: theme.colors.textPrimary, fontSize: 18, fontWeight: '800' },
  heroText: { color: theme.colors.textSecondary, marginTop: 4, lineHeight: 20 },
  centerState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 36, gap: 12 },
  helperText: { color: theme.colors.textSecondary, textAlign: 'center' },
  emptyCard: {
    backgroundColor: '#fff',
    borderRadius: theme.radius.md,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: theme.radius.md,
    padding: 14,
    borderWidth: 1,
    borderColor: theme.colors.border,
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12
  },
  cardIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#EEF6FF',
    alignItems: 'center',
    justifyContent: 'center'
  },
  cardTitle: { fontSize: 14, fontWeight: '800', color: theme.colors.textPrimary },
  cardMeta: { marginTop: 4, color: theme.colors.textPrimary, lineHeight: 20 },
  cardSource: { marginTop: 4, color: theme.colors.primary, fontSize: 12, fontWeight: '600' },
  readButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EAF8F1',
    alignItems: 'center',
    justifyContent: 'center'
  }
});

export default NotificationScreen;
