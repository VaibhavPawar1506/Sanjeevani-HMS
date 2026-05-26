import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const TOKEN_KEY = 'sanjeevani_token';
const SESSION_KEY = 'sanjeevani_session';
const ONBOARDING_KEY = 'sanjeevani_onboarding_seen';
const CART_KEY = 'sanjeevani_cart';
const WISHLIST_KEY = 'sanjeevani_wishlist';
const PHARMACY_ORDERS_KEY = 'sanjeevani_pharmacy_orders';
const FAMILY_PROFILES_KEY = 'sanjeevani_family_profiles';

const isWeb = Platform.OS === 'web';

const secureGetItem = async (key) => {
  if (isWeb) {
    return AsyncStorage.getItem(key);
  }
  try {
    return await SecureStore.getItemAsync(key);
  } catch (e) {
    console.warn(`SecureStore failed, falling back to AsyncStorage: ${e.message}`);
    return AsyncStorage.getItem(key);
  }
};

const secureSetItem = async (key, value) => {
  if (isWeb) {
    return AsyncStorage.setItem(key, value);
  }
  try {
    await SecureStore.setItemAsync(key, value);
  } catch (e) {
    console.warn(`SecureStore failed, falling back to AsyncStorage: ${e.message}`);
    await AsyncStorage.setItem(key, value);
  }
};

const secureDeleteItem = async (key) => {
  if (isWeb) {
    return AsyncStorage.removeItem(key);
  }
  try {
    await SecureStore.deleteItemAsync(key);
  } catch (e) {
    console.warn(`SecureStore failed, falling back to AsyncStorage: ${e.message}`);
    await AsyncStorage.removeItem(key);
  }
};

export const storage = {
  async getToken() {
    const rawSession = await secureGetItem(SESSION_KEY);
    const session = rawSession ? JSON.parse(rawSession) : null;
    if (session?.token) {
      await secureSetItem(TOKEN_KEY, session.token);
      return session.token;
    }

    let token = await secureGetItem(TOKEN_KEY);
    if (!token) {
      token = await secureGetItem('curaflow_token');
      if (token) {
        // Migrate to new key
        await secureSetItem(TOKEN_KEY, token);
      }
    }
    return token;
  },
  async setSession(session) {
    await secureSetItem(TOKEN_KEY, session.token);
    await secureSetItem(SESSION_KEY, JSON.stringify(session));
  },
  async getSession() {
    const raw = await secureGetItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  },
  async clearSession() {
    await secureDeleteItem(TOKEN_KEY);
    await secureDeleteItem(SESSION_KEY);
    await secureDeleteItem('curaflow_token');
  },
  async setHasSeenOnboarding(value) {
    await AsyncStorage.setItem(ONBOARDING_KEY, JSON.stringify(value));
  },
  async getHasSeenOnboarding() {
    const raw = await AsyncStorage.getItem(ONBOARDING_KEY);
    return raw ? JSON.parse(raw) : false;
  },
  async getCart() {
    const raw = await AsyncStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  },
  async setCart(items) {
    await AsyncStorage.setItem(CART_KEY, JSON.stringify(items));
  },
  async clearCart() {
    await AsyncStorage.removeItem(CART_KEY);
  },
  async getWishlist() {
    const raw = await AsyncStorage.getItem(WISHLIST_KEY);
    return raw ? JSON.parse(raw) : [];
  },
  async setWishlist(items) {
    await AsyncStorage.setItem(WISHLIST_KEY, JSON.stringify(items));
  },
  async getPharmacyOrders() {
    const raw = await AsyncStorage.getItem(PHARMACY_ORDERS_KEY);
    return raw ? JSON.parse(raw) : [];
  },
  async setPharmacyOrders(items) {
    await AsyncStorage.setItem(PHARMACY_ORDERS_KEY, JSON.stringify(items));
  },
  async getFamilyProfiles() {
    const raw = await AsyncStorage.getItem(FAMILY_PROFILES_KEY);
    return raw ? JSON.parse(raw) : [];
  },
  async setFamilyProfiles(items) {
    await AsyncStorage.setItem(FAMILY_PROFILES_KEY, JSON.stringify(items));
  }
};
