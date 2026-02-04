import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { storageService } from './storageService';

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export const notificationService = {
  async requestPermissions() {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.warn('Notification permissions not granted');
      return false;
    }

    // Configure Android channel
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'Daily Reminders',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#4CAF50',
      });
    }

    return true;
  },

  async scheduleDailyNotification(hour = 9, minute = 0) {
    try {
      // Cancel existing notifications
      await Notifications.cancelAllScheduledNotificationsAsync();

      // Schedule new notification
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Time for your daily micro-coach check-in 🌿',
          body: 'Take a moment to check in with yourself today',
          sound: true,
          data: { type: 'daily_reminder' },
        },
        trigger: {
          hour,
          minute,
          repeats: true,
        },
      });

      // Save notification time
      await storageService.saveNotificationTime({ hour, minute });

      return true;
    } catch (error) {
      console.error('Error scheduling notification:', error);
      return false;
    }
  },

  async cancelAllNotifications() {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      await storageService.saveNotificationTime(null);
      return true;
    } catch (error) {
      console.error('Error canceling notifications:', error);
      return false;
    }
  },

  async getScheduledNotifications() {
    try {
      return await Notifications.getAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('Error getting scheduled notifications:', error);
      return [];
    }
  },
};

