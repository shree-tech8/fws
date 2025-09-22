import React, { createContext, useContext, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';

// Create context
const ApiContext = createContext();

// API provider component
export const ApiProvider = ({ children }) => {
  const [isOnline, setIsOnline] = useState(true);
  const [requestQueue, setRequestQueue] = useState([]);

  // Network state monitoring
  React.useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsOnline(state.isConnected);
      
      // Process queued requests when coming back online
      if (state.isConnected && requestQueue.length > 0) {
        processQueuedRequests();
      }
    });

    return unsubscribe;
  }, [requestQueue]);

  // Process queued requests when network is restored
  const processQueuedRequests = async () => {
    const queue = [...requestQueue];
    setRequestQueue([]);

    for (const request of queue) {
      try {
        await request.execute();
      } catch (error) {
        console.error('Error processing queued request:', error);
        // Re-queue failed requests
        setRequestQueue(prev => [...prev, request]);
      }
    }
  };

  // Add request to queue for offline handling
  const queueRequest = (request) => {
    setRequestQueue(prev => [...prev, request]);
  };

  // Check if device is online
  const checkConnection = async () => {
    const state = await NetInfo.fetch();
    setIsOnline(state.isConnected);
    return state.isConnected;
  };

  const value = {
    isOnline,
    requestQueue,
    queueRequest,
    checkConnection,
    processQueuedRequests,
  };

  return (
    <ApiContext.Provider value={value}>
      {children}
    </ApiContext.Provider>
  );
};

// Hook to use API context
export const useApi = () => {
  const context = useContext(ApiContext);
  if (!context) {
    throw new Error('useApi must be used within an ApiProvider');
  }
  return context;
};
