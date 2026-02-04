import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  TextInput,
  Alert,
  Linking,
  Platform,
  Modal,
} from 'react-native';
import { COLORS } from '../utils/constants';
import { storageService } from '../services/storageService';
import { notificationService } from '../services/notificationService';

export const SettingsScreen = ({ navigation }) => {
  const [userProfile, setUserProfile] = useState(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [notificationTime, setNotificationTime] = useState(new Date());
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editedName, setEditedName] = useState('');

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const profile = await storageService.getUserProfile();
    setUserProfile(profile);
    setEditedName(profile?.name || '');

    const time = await storageService.getNotificationTime();
    if (time) {
      const date = new Date();
      date.setHours(time.hour, time.minute);
      setNotificationTime(date);
      setNotificationsEnabled(true);
    }
  };

  const handleSaveProfile = async () => {
    if (!editedName.trim()) {
      Alert.alert('Error', 'Please enter a valid name');
      return;
    }

    const updatedProfile = {
      ...userProfile,
      name: editedName.trim(),
    };

    const success = await storageService.saveUserProfile(updatedProfile);
    if (success) {
      setUserProfile(updatedProfile);
      setIsEditingProfile(false);
      Alert.alert('Success', 'Profile updated successfully');
    } else {
      Alert.alert('Error', 'Failed to update profile. Please try again.');
    }
  };

  const handleNotificationToggle = async (value) => {
    setNotificationsEnabled(value);
    
    if (value) {
      const granted = await notificationService.requestPermissions();
      if (!granted) {
        Alert.alert(
          'Permissions Required',
          'Please enable notifications in your device settings to receive daily reminders.'
        );
        setNotificationsEnabled(false);
        return;
      }
      
      const hour = notificationTime.getHours();
      const minute = notificationTime.getMinutes();
      await notificationService.scheduleDailyNotification(hour, minute);
    } else {
      await notificationService.cancelAllNotifications();
    }
  };

  const handleTimeChange = async (hour, minute) => {
    const newTime = new Date();
    newTime.setHours(hour, minute);
    setNotificationTime(newTime);
    setShowTimePicker(false);
    await notificationService.scheduleDailyNotification(hour, minute);
  };

  const TimePickerModal = () => {
    const currentHour = notificationTime.getHours();
    const currentMinute = notificationTime.getMinutes();
    const [hour, setHour] = useState(currentHour);
    const [minute, setMinute] = useState(currentMinute);

    return (
      <Modal
        visible={showTimePicker}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowTimePicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Time</Text>
            <View style={styles.timePickerContainer}>
              <View style={styles.timeInputGroup}>
                <Text style={styles.timeLabel}>Hour</Text>
                <TextInput
                  style={styles.timeInput}
                  value={hour.toString()}
                  onChangeText={(text) => {
                    const val = parseInt(text) || 0;
                    setHour(Math.max(0, Math.min(23, val)));
                  }}
                  keyboardType="number-pad"
                  maxLength={2}
                />
              </View>
              <Text style={styles.timeSeparator}>:</Text>
              <View style={styles.timeInputGroup}>
                <Text style={styles.timeLabel}>Minute</Text>
                <TextInput
                  style={styles.timeInput}
                  value={minute.toString()}
                  onChangeText={(text) => {
                    const val = parseInt(text) || 0;
                    setMinute(Math.max(0, Math.min(59, val)));
                  }}
                  keyboardType="number-pad"
                  maxLength={2}
                />
              </View>
            </View>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => setShowTimePicker(false)}
              >
                <Text style={styles.modalButtonTextCancel}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonConfirm]}
                onPress={() => handleTimeChange(hour, minute)}
              >
                <Text style={styles.modalButtonTextConfirm}>Set</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  const handleResetOnboarding = () => {
    Alert.alert(
      'Reset Onboarding',
      'This will clear your profile and take you back to onboarding. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            await storageService.clearAllData();
            navigation.replace('Onboarding');
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Profile</Text>
          {!isEditingProfile && (
            <TouchableOpacity
              onPress={() => setIsEditingProfile(true)}
              style={styles.editButton}
            >
              <Text style={styles.editButtonText}>Edit</Text>
            </TouchableOpacity>
          )}
        </View>
        {isEditingProfile ? (
          <View style={styles.editContainer}>
            <Text style={styles.settingLabel}>Name</Text>
            <TextInput
              style={styles.editInput}
              value={editedName}
              onChangeText={setEditedName}
              placeholder="Enter your name"
              placeholderTextColor={COLORS.textSecondary}
              autoFocus
            />
            <View style={styles.editButtons}>
              <TouchableOpacity
                style={[styles.editActionButton, styles.cancelButton]}
                onPress={() => {
                  setIsEditingProfile(false);
                  setEditedName(userProfile?.name || '');
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.editActionButton, styles.saveButton]}
                onPress={handleSaveProfile}
              >
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Name</Text>
            <Text style={styles.settingValue}>
              {userProfile?.name || 'Not set'}
            </Text>
          </View>
        )}
        <View style={styles.settingItem}>
          <Text style={styles.settingLabel}>Goals</Text>
          <Text style={styles.settingValue}>
            {userProfile?.goals?.join(', ') || 'Not set'}
          </Text>
        </View>
        <View style={styles.settingItem}>
          <Text style={styles.settingLabel}>Available Time</Text>
          <Text style={styles.settingValue}>
            {userProfile?.availableMinutes || 5} minutes/day
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notifications</Text>
        <View style={styles.settingItem}>
          <Text style={styles.settingLabel}>Daily Reminders</Text>
          <Switch
            value={notificationsEnabled}
            onValueChange={handleNotificationToggle}
            trackColor={{ false: COLORS.border, true: COLORS.primaryLight }}
            thumbColor={notificationsEnabled ? COLORS.primary : COLORS.textSecondary}
          />
        </View>
        {notificationsEnabled && (
          <>
            <TouchableOpacity
              style={styles.settingItem}
              onPress={() => setShowTimePicker(true)}
            >
              <Text style={styles.settingLabel}>Reminder Time</Text>
              <Text style={styles.settingValue}>
                {notificationTime.toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
            </TouchableOpacity>
            <TimePickerModal />
          </>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Legal</Text>
        <TouchableOpacity
          style={styles.linkItem}
          onPress={() => Alert.alert('Privacy Policy', 'Privacy policy link would go here')}
        >
          <Text style={styles.linkText}>Privacy Policy</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.linkItem}
          onPress={() => Alert.alert('Disclaimer', 'This app is for wellness purposes only and is not a substitute for professional medical or psychological advice.')}
        >
          <Text style={styles.linkText}>Disclaimer</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Data</Text>
        <TouchableOpacity
          style={styles.dangerButton}
          onPress={handleResetOnboarding}
        >
          <Text style={styles.dangerButtonText}>Reset Onboarding</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>AI Micro-Coach v1.0.0</Text>
        <Text style={styles.footerText}>Made with ❤️ for better wellness</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    padding: 20,
    paddingTop: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: '600',
    color: COLORS.text,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  editButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: COLORS.primary,
  },
  editButtonText: {
    color: COLORS.textLight,
    fontSize: 14,
    fontWeight: '600',
  },
  editContainer: {
    paddingVertical: 12,
  },
  editInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: COLORS.text,
    backgroundColor: COLORS.backgroundLight,
    marginTop: 8,
    marginBottom: 12,
  },
  editButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  editActionButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: COLORS.backgroundLight,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  saveButton: {
    backgroundColor: COLORS.primary,
  },
  cancelButtonText: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '600',
  },
  saveButtonText: {
    color: COLORS.textLight,
    fontSize: 16,
    fontWeight: '600',
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  settingLabel: {
    fontSize: 16,
    color: COLORS.text,
  },
  settingValue: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  linkItem: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  linkText: {
    fontSize: 16,
    color: COLORS.primary,
  },
  dangerButton: {
    backgroundColor: COLORS.error,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  dangerButtonText: {
    color: COLORS.textLight,
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    padding: 40,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: COLORS.background,
    borderRadius: 16,
    padding: 24,
    width: '80%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 20,
    textAlign: 'center',
  },
  timePickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 20,
  },
  timeInputGroup: {
    alignItems: 'center',
  },
  timeLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  timeInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 24,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'center',
    minWidth: 60,
    backgroundColor: COLORS.backgroundLight,
  },
  timeSeparator: {
    fontSize: 24,
    fontWeight: '600',
    color: COLORS.text,
    marginHorizontal: 16,
    marginTop: 24,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalButtonCancel: {
    backgroundColor: COLORS.backgroundLight,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modalButtonConfirm: {
    backgroundColor: COLORS.primary,
  },
  modalButtonTextCancel: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  modalButtonTextConfirm: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textLight,
  },
});

