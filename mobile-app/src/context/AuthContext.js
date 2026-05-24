import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { authAPI } from '../services/api/auth';
import { storage } from '../services/storage';
import { setUnauthorizedCallback } from '../services/api';

const AuthContext = createContext(null);
const PATIENT_ROLE = 'PATIENT';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [bootstrapping, setBootstrapping] = useState(true);
  const [hasSeenOnboarding, setHasSeenOnboardingState] = useState(false);

  useEffect(() => {
    const restoreSession = async () => {
      const session = await storage.getSession();
      const seenOnboarding = await storage.getHasSeenOnboarding();
      setHasSeenOnboardingState(seenOnboarding);
      if (session?.role === PATIENT_ROLE) {
        setUser(session);
      } else if (session) {
        await storage.clearSession();
      }
      setBootstrapping(false);
    };

    restoreSession();

    // Sync 401 logout
    setUnauthorizedCallback(() => {
      setUser(null);
    });
  }, []);

  const login = async ({ email, password }) => {
    const response = await authAPI.login({ usernameOrEmail: email, password });
    const session = response?.data?.data || response?.data || response;
    if (session?.role !== PATIENT_ROLE) {
      await storage.clearSession();
      throw new Error('Only patient accounts can sign in to the mobile app.');
    }
    await storage.setSession(session);
    setUser(session);
    return session;
  };

  const socialLogin = async ({ email, fullName, provider, providerId }) => {
    const response = await authAPI.socialLogin({ email, fullName, provider, providerId });
    const session = response?.data?.data || response?.data || response;
    if (session?.role !== PATIENT_ROLE) {
      await storage.clearSession();
      throw new Error('Only patient accounts can use the mobile app.');
    }
    await storage.setSession(session);
    setUser(session);
    return session;
  };

  const setHasSeenOnboarding = async (value) => {
    await storage.setHasSeenOnboarding(value);
    setHasSeenOnboardingState(value);
  };

  const logout = async () => {
    await storage.clearSession();
    setUser(null);
  };

  const setAuthenticatedSession = async (session) => {
    if (session?.role !== PATIENT_ROLE) {
      await storage.clearSession();
      throw new Error('Only patient accounts can use the mobile app.');
    }
    await storage.setSession(session);
    setUser(session);
  };

  const [activePatient, setActivePatient] = useState(null);

  useEffect(() => {
    if (user) {
      setActivePatient((current) => {
        if (current && !current.isPrimary) return current;
        return {
          id: user.patientId,
          fullName: user.fullName,
          patientCode: user.patientCode,
          isPrimary: true
        };
      });
    } else {
      setActivePatient(null);
    }
  }, [user]);

  const switchActivePatient = (patient) => {
    setActivePatient(patient);
  };

  const updateUser = async (updates) => {
    setUser((currentUser) => {
      if (!currentUser) return currentUser;
      const nextUser = { ...currentUser, ...updates };
      storage.setSession(nextUser);
      return nextUser;
    });
  };

  const value = useMemo(() => ({
    user,
    activePatient,
    bootstrapping,
    isAuthenticated: !!user,
    hasSeenOnboarding,
    setHasSeenOnboarding,
    login,
    socialLogin,
    logout,
    updateUser,
    setAuthenticatedSession,
    switchActivePatient
  }), [user, activePatient, bootstrapping, hasSeenOnboarding]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
