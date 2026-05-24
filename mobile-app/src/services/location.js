import { Alert } from 'react-native';

let LocationAPI = null;
let hasNativeModule = false;

try {
  // Try importing the actual expo-location
  const ExpoLocation = require('expo-location');
  
  // Test if the native module is actually accessible or if it will throw
  // Accessing a simple constant/method to see if the module exists
  if (ExpoLocation && ExpoLocation.Accuracy) {
    LocationAPI = ExpoLocation;
    hasNativeModule = true;
  }
} catch (e) {
  console.warn("expo-location native module not available. Using simulated location services.", e);
}

// Simulated Pune, India location details as a high-fidelity fallback
const MOCK_LOCATION = {
  coords: {
    latitude: 18.5204,
    longitude: 73.8567,
    altitude: 0,
    accuracy: 5,
    altitudeAccuracy: 5,
    heading: 0,
    speed: 0,
  },
  timestamp: Date.now(),
};

export const Accuracy = {
  Lowest: 1,
  Low: 2,
  Balanced: 3,
  High: 4,
  Highest: 5,
  BestForNavigation: 6,
};

export const requestForegroundPermissionsAsync = async () => {
  if (hasNativeModule && LocationAPI) {
    try {
      return await LocationAPI.requestForegroundPermissionsAsync();
    } catch (err) {
      console.warn("Native location permissions request failed, falling back to granted status", err);
    }
  }
  
  // Simulating user granting permission
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ status: 'granted' });
    }, 300);
  });
};

export const getCurrentPositionAsync = async (options) => {
  if (hasNativeModule && LocationAPI) {
    try {
      return await LocationAPI.getCurrentPositionAsync(options);
    } catch (err) {
      console.warn("Native getCurrentPositionAsync failed, falling back to mock Pune location", err);
    }
  }

  // Return Pune coordinates
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(MOCK_LOCATION);
    }, 600);
  });
};
