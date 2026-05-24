import React, { createContext, useContext, useState, useEffect } from 'react';

const QueueContext = createContext(null);

export const QueueProvider = ({ children }) => {
  const [queueState, setQueueState] = useState({
    activeToken: null,
    estimatedWaitTime: 0,
    queuePosition: 0,
    status: 'WAITING',
  });

  // Future implementation: WebSocket connection to listen for queue updates
  useEffect(() => {
    // Stub for WebSocket connection
  }, []);

  return (
    <QueueContext.Provider value={{ queueState, setQueueState }}>
      {children}
    </QueueContext.Provider>
  );
};

export const useQueue = () => useContext(QueueContext);
