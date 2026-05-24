import React, { createContext, useContext, useState, useEffect } from 'react';

const SyncContext = createContext(null);

export const SyncProvider = ({ children }) => {
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSynced, setLastSynced] = useState(null);
  const [isOffline, setIsOffline] = useState(false);

  // Future implementation: WatermelonDB Sync logic
  useEffect(() => {
    // Stub for sync process
  }, []);

  return (
    <SyncContext.Provider value={{ isSyncing, lastSynced, isOffline, setIsOffline }}>
      {children}
    </SyncContext.Provider>
  );
};

export const useSync = () => useContext(SyncContext);
