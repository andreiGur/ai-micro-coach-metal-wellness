import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { STORAGE_KEYS } from '../utils/constants';

export const storageService = {
  // User Profile
  async saveUserProfile(profile) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(profile));
      return true;
    } catch (error) {
      console.error('Error saving user profile:', error);
      return false;
    }
  },

  async getUserProfile() {
    try {
      const profile = await AsyncStorage.getItem(STORAGE_KEYS.USER_PROFILE);
      return profile ? JSON.parse(profile) : null;
    } catch (error) {
      console.error('Error getting user profile:', error);
      return null;
    }
  },

  // Mood History
  async saveMood(mood, notes = '') {
    try {
      const history = await this.getMoodHistory();
      const newEntry = {
        id: Date.now().toString(),
        mood,
        notes,
        date: new Date().toISOString(),
      };
      history.push(newEntry);
      await AsyncStorage.setItem(STORAGE_KEYS.MOOD_HISTORY, JSON.stringify(history));
      return newEntry;
    } catch (error) {
      console.error('Error saving mood:', error);
      return null;
    }
  },

  async getMoodHistory() {
    try {
      const history = await AsyncStorage.getItem(STORAGE_KEYS.MOOD_HISTORY);
      return history ? JSON.parse(history) : [];
    } catch (error) {
      console.error('Error getting mood history:', error);
      return [];
    }
  },

  // Chat History
  async saveChatMessage(message, isUser = true) {
    try {
      const history = await this.getChatHistory();
      const newMessage = {
        id: Date.now().toString(),
        text: message,
        isUser,
        timestamp: new Date().toISOString(),
      };
      history.push(newMessage);
      await AsyncStorage.setItem(STORAGE_KEYS.CHAT_HISTORY, JSON.stringify(history));
      return newMessage;
    } catch (error) {
      console.error('Error saving chat message:', error);
      return null;
    }
  },

  async getChatHistory() {
    try {
      const history = await AsyncStorage.getItem(STORAGE_KEYS.CHAT_HISTORY);
      return history ? JSON.parse(history) : [];
    } catch (error) {
      console.error('Error getting chat history:', error);
      return [];
    }
  },

  async clearChatHistory() {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.CHAT_HISTORY);
      return true;
    } catch (error) {
      console.error('Error clearing chat history:', error);
      return false;
    }
  },

  async deleteChatMessage(messageId) {
    try {
      const history = await this.getChatHistory();
      const filtered = history.filter((msg) => msg.id !== messageId);
      await AsyncStorage.setItem(STORAGE_KEYS.CHAT_HISTORY, JSON.stringify(filtered));
      return true;
    } catch (error) {
      console.error('Error deleting chat message:', error);
      return false;
    }
  },

  // Onboarding
  async setOnboardingComplete(completed = true) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.ONBOARDING_COMPLETE, JSON.stringify(completed));
      return true;
    } catch (error) {
      console.error('Error setting onboarding complete:', error);
      return false;
    }
  },

  async isOnboardingComplete() {
    try {
      const completed = await AsyncStorage.getItem(STORAGE_KEYS.ONBOARDING_COMPLETE);
      return completed ? JSON.parse(completed) : false;
    } catch (error) {
      console.error('Error checking onboarding status:', error);
      return false;
    }
  },

  // Notification Settings
  async saveNotificationTime(time) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.NOTIFICATION_TIME, JSON.stringify(time));
      return true;
    } catch (error) {
      console.error('Error saving notification time:', error);
      return false;
    }
  },

  async getNotificationTime() {
    try {
      const time = await AsyncStorage.getItem(STORAGE_KEYS.NOTIFICATION_TIME);
      return time ? JSON.parse(time) : null;
    } catch (error) {
      console.error('Error getting notification time:', error);
      return null;
    }
  },

  // Clear all data (for testing/reset)
  async clearAllData() {
    try {
      await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS));
      return true;
    } catch (error) {
      console.error('Error clearing all data:', error);
      return false;
    }
  },
};

