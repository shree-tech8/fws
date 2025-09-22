import React, { createContext, useContext, useEffect, useState } from 'react';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiService } from '../services/apiService';

// Create context
const NotificationContext = createContext();

// Notification provider component
export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [expoPushToken, setExpoPushToken] = useState('');

  useEffect(() => {
    registerForPushNotificationsAsync();
    setupNotificationListeners();
    loadNotifications();
  }, []);

  // Register for push notifications
  const registerForPushNotificationsAsync = async () => {
    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.log('Failed to get push token for push notification!');
        return;
      }

      const token = (await Notifications.getExpoPushTokenAsync()).data;
      setExpoPushToken(token);
      
      // Store token locally
      await AsyncStorage.setItem('pushToken', token);

      return token;
    } catch (error) {
      console.error('Error getting push token:', error);
    }
  };

  // Setup notification listeners
  const setupNotificationListeners = () => {
    // Notification received while app is running
    const receivedListener = Notifications.addNotificationReceivedListener(notification => {
      console.log('Notification received:', notification);
      addNotification(notification.request.content);
    });

    // Notification tapped/opened
    const responseListener = Notifications.addNotificationResponseReceivedListener(response => {
      console.log('Notification response:', response);
      handleNotificationResponse(response);
    });

    return () => {
      Notifications.removeNotificationSubscription(receivedListener);
      Notifications.removeNotificationSubscription(responseListener);
    };
  };

  // Load notifications from API
  const loadNotifications = async () => {
    try {
      const response = await apiService.notifications.getNotifications();
      if (response.success) {
        setNotifications(response.data.notifications);
        setUnreadCount(response.data.unreadCount);
      }
    } catch (error) {
      console.error('Error loading notifications:', error);
    }
  };

  // Add new notification to local state
  const addNotification = (notification) => {
    setNotifications(prev => [notification, ...prev]);
    setUnreadCount(prev => prev + 1);
  };

  // Handle notification tap
  const handleNotificationResponse = (response) => {
    const notification = response.notification.request.content;
    const data = notification.data;

    // Handle different notification types
    switch (data?.type) {
      case 'workout_reminder':
        // Navigate to workout screen
        break;
      case 'diet_reminder':
        // Navigate to diet screen
        break;
      case 'achievement_earned':
        // Navigate to achievements screen
        break;
      default:
        // Default action
        break;
    }

    // Mark as read
    if (data?.notificationId) {
      markAsRead(data.notificationId);
    }
  };

  // Mark notification as read
  const markAsRead = async (notificationId) => {
    try {
      await apiService.notifications.markAsRead(notificationId);
      setNotifications(prev => 
        prev.map(notification => 
          notification.id === notificationId 
            ? { ...notification, isRead: true }
            : notification
        )
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      await apiService.notifications.markAllAsRead();
      setNotifications(prev => 
        prev.map(notification => ({ ...notification, isRead: true }))
      );
      setUnreadCount(0);
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  // Schedule local notification
  const scheduleLocalNotification = async (title, body, data = {}, scheduledTime = null) => {
    try {
      const notificationContent = {
        title,
        body,
        data,
        sound: 'default',
      };

      if (scheduledTime) {
        // Schedule for specific time
        await Notifications.scheduleNotificationAsync({
          content: notificationContent,
          trigger: {
            date: scheduledTime,
          },
        });
      } else {
        // Send immediately
        await Notifications.scheduleNotificationAsync({
          content: notificationContent,
          trigger: null,
        });
      }
    } catch (error) {
      console.error('Error scheduling notification:', error);
    }
  };

  // Cancel all scheduled notifications
  const cancelAllNotifications = async () => {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('Error canceling notifications:', error);
    }
  };

  // Get notification preferences
  const getNotificationPreferences = async () => {
    try {
      const response = await apiService.notifications.getPreferences();
      return response.success ? response.data.preferences : null;
    } catch (error) {
      console.error('Error getting notification preferences:', error);
      return null;
    }
  };

  // Update notification preferences
  const updateNotificationPreferences = async (preferences) => {
    try {
      const response = await apiService.notifications.updatePreferences(preferences);
      return response.success;
    } catch (error) {
      console.error('Error updating notification preferences:', error);
      return false;
    }
  };

  const value = {
    notifications,
    unreadCount,
    expoPushToken,
    loadNotifications,
    markAsRead,
    markAllAsRead,
    scheduleLocalNotification,
    cancelAllNotifications,
    getNotificationPreferences,
    updateNotificationPreferences,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

// Hook to use notification context
export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};
