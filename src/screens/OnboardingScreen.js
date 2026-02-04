import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { COLORS } from '../utils/constants';
import { storageService } from '../services/storageService';

export const OnboardingScreen = ({ navigation, onComplete }) => {
  const [step, setStep] = useState(1);
  const [profile, setProfile] = useState({
    name: '',
    morningFeeling: '',
    goals: [],
    availableMinutes: 5,
  });
  const nameInputRef = useRef(null);

  const morningFeelings = [
    'Energetic',
    'Calm',
    'Tired',
    'Anxious',
    'Motivated',
  ];

  const goalOptions = [
    { id: 'sleep', label: 'Better Sleep' },
    { id: 'stress', label: 'Reduce Stress' },
    { id: 'energy', label: 'More Energy' },
    { id: 'focus', label: 'Better Focus' },
  ];

  const handleNext = () => {
    if (step < 4) {
      setStep(step + 1);
    } else {
      handleComplete();
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleComplete = async () => {
    await storageService.saveUserProfile(profile);
    await storageService.setOnboardingComplete(true);
    if (onComplete) {
      onComplete();
    } else if (navigation) {
      navigation.replace('Main');
    }
  };

  const toggleGoal = (goalId) => {
    setProfile((prev) => ({
      ...prev,
      goals: prev.goals.includes(goalId)
        ? prev.goals.filter((g) => g !== goalId)
        : [...prev.goals, goalId],
    }));
  };

  // Focus the input when step 1 is shown
  useEffect(() => {
    if (step === 1 && nameInputRef.current) {
      // Small delay to ensure the component is fully mounted
      setTimeout(() => {
        nameInputRef.current?.focus();
      }, 100);
    }
  }, [step]);

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.question}>What's your name?</Text>
            <TextInput
              ref={nameInputRef}
              style={styles.input}
              placeholder="Enter your name"
              value={profile.name}
              onChangeText={(text) => setProfile({ ...profile, name: text })}
              placeholderTextColor={COLORS.textSecondary}
              autoFocus={true}
              returnKeyType="next"
              onSubmitEditing={handleNext}
            />
          </View>
        );

      case 2:
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.question}>How do you normally feel in the morning?</Text>
            <View style={styles.optionsContainer}>
              {morningFeelings.map((feeling) => (
                <TouchableOpacity
                  key={feeling}
                  style={[
                    styles.optionButton,
                    profile.morningFeeling === feeling && styles.optionButtonSelected,
                  ]}
                  onPress={() => setProfile({ ...profile, morningFeeling: feeling })}
                >
                  <Text
                    style={[
                      styles.optionText,
                      profile.morningFeeling === feeling && styles.optionTextSelected,
                    ]}
                  >
                    {feeling}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );

      case 3:
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.question}>What would you like to improve?</Text>
            <Text style={styles.subtitle}>Select all that apply</Text>
            <View style={styles.optionsContainer}>
              {goalOptions.map((goal) => (
                <TouchableOpacity
                  key={goal.id}
                  style={[
                    styles.optionButton,
                    profile.goals.includes(goal.id) && styles.optionButtonSelected,
                  ]}
                  onPress={() => toggleGoal(goal.id)}
                >
                  <Text
                    style={[
                      styles.optionText,
                      profile.goals.includes(goal.id) && styles.optionTextSelected,
                    ]}
                  >
                    {goal.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );

      case 4:
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.question}>How many minutes per day can you commit?</Text>
            <View style={styles.timeContainer}>
              {[5, 10, 15, 20].map((minutes) => (
                <TouchableOpacity
                  key={minutes}
                  style={[
                    styles.timeButton,
                    profile.availableMinutes === minutes && styles.timeButtonSelected,
                  ]}
                  onPress={() => setProfile({ ...profile, availableMinutes: minutes })}
                >
                  <Text
                    style={[
                      styles.timeText,
                      profile.availableMinutes === minutes && styles.timeTextSelected,
                    ]}
                  >
                    {minutes} min
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.progressBar}>
            <View
              style={[styles.progressFill, { width: `${(step / 4) * 100}%` }]}
            />
          </View>
          <Text style={styles.stepIndicator}>Step {step} of 4</Text>
        </View>

        {renderStep()}

        <View style={styles.buttonContainer}>
          {step > 1 && (
            <TouchableOpacity
              style={[styles.button, styles.buttonSecondary]}
              onPress={handleBack}
            >
              <Text style={styles.buttonSecondaryText}>Back</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.button, styles.buttonPrimary]}
            onPress={handleNext}
            disabled={step === 1 && !profile.name}
          >
            <Text style={styles.buttonPrimaryText}>
              {step === 4 ? 'Get Started' : 'Next'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },
  header: {
    marginBottom: 40,
    marginTop: 20,
  },
  progressBar: {
    height: 4,
    backgroundColor: COLORS.border,
    borderRadius: 2,
    marginBottom: 12,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 2,
  },
  stepIndicator: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  stepContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 20,
  },
  question: {
    fontSize: 24,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: COLORS.text,
    backgroundColor: COLORS.backgroundLight,
    marginTop: 24,
  },
  optionsContainer: {
    marginTop: 24,
  },
  optionButton: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: COLORS.backgroundLight,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  optionButtonSelected: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  optionText: {
    fontSize: 16,
    color: COLORS.text,
    textAlign: 'center',
  },
  optionTextSelected: {
    color: COLORS.primaryDark,
    fontWeight: '600',
  },
  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 24,
    flexWrap: 'wrap',
  },
  timeButton: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: COLORS.backgroundLight,
    margin: 8,
    borderWidth: 2,
    borderColor: 'transparent',
    minWidth: 80,
  },
  timeButtonSelected: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  timeText: {
    fontSize: 16,
    color: COLORS.text,
    textAlign: 'center',
    fontWeight: '500',
  },
  timeTextSelected: {
    color: COLORS.primaryDark,
    fontWeight: '600',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonPrimary: {
    backgroundColor: COLORS.primary,
  },
  buttonSecondary: {
    backgroundColor: COLORS.backgroundLight,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  buttonPrimaryText: {
    color: COLORS.textLight,
    fontSize: 16,
    fontWeight: '600',
  },
  buttonSecondaryText: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '600',
  },
});

