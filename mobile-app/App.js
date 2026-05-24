import React, { useEffect } from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClientProvider } from '@tanstack/react-query';
import AppNavigator from './src/navigation/AppNavigator';
import { AuthProvider } from './src/context/AuthContext';
import { QueueProvider } from './src/context/QueueContext';
import { SyncProvider } from './src/context/SyncContext'; // WatermelonDB Sync
import { CartProvider } from './src/context/CartContext';
import { CommerceProvider } from './src/context/CommerceContext';
import { theme } from './src/theme/theme';
import { queryClient } from './src/lib/react-query';
import { View, Text, StyleSheet } from 'react-native';

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#F8FAFC',
    card: '#FFFFFF',
    text: '#0F172A',
    primary: '#2563EB',
    border: '#E2E8F0',
    notification: '#EF4444',
  }
};

const OfflineBanner = () => {
  return (
    <View style={styles.offlineBanner}>
      <Text style={styles.offlineText}>Offline Mode - Using Local Data</Text>
    </View>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <SyncProvider>
            <QueueProvider>
              <CartProvider>
                <CommerceProvider>
                  <NavigationContainer theme={navTheme}>
                    <StatusBar style="dark" />
                    <AppNavigator />
                  </NavigationContainer>
                </CommerceProvider>
              </CartProvider>
            </QueueProvider>
          </SyncProvider>
        </AuthProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  offlineBanner: {
    backgroundColor: '#F59E0B',
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  offlineText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
  }
});
