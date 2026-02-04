import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, EXERCISE_DURATION } from '../utils/constants';
import { TaskCard } from '../components/TaskCard';

const EXERCISES = [
  "Take a moment to practice deep breathing. Find a comfortable position, close your eyes, and breathe in for 4 counts, hold for 4, then exhale for 4. Repeat 5 times.",
  "Practice body scan meditation. Lie down comfortably and slowly bring your attention to each part of your body, starting from your toes and moving up to your head. Notice any tension and release it with each breath.",
  "Try progressive muscle relaxation. Tense each muscle group for 5 seconds, then release. Start with your feet, move to your legs, abdomen, arms, and finally your face. Feel the relaxation spread through your body.",
  "Practice gratitude meditation. Sit comfortably and think of three things you're grateful for today. Spend a moment with each one, feeling the positive emotions they bring.",
  "Do a walking meditation. Walk slowly and mindfully, paying attention to each step. Notice the sensation of your feet touching the ground and the rhythm of your breathing.",
  "Practice loving-kindness meditation. Close your eyes and silently repeat: 'May I be happy, may I be healthy, may I be at peace.' Then extend these wishes to others.",
  "Try the 5-4-3-2-1 grounding technique. Notice 5 things you can see, 4 things you can touch, 3 things you can hear, 2 things you can smell, and 1 thing you can taste.",
  "Practice mindful stretching. Slowly stretch your arms overhead, hold for 10 seconds, then release. Repeat with gentle neck rolls and shoulder shrugs.",
  "Do a visualization exercise. Close your eyes and imagine yourself in a peaceful place - a beach, forest, or mountain. Engage all your senses in this mental journey.",
  "Practice box breathing. Inhale for 4 counts, hold for 4, exhale for 4, hold for 4. Repeat this cycle 5 times, focusing on the rhythm.",
];

export const TasksScreen = ({ navigation }) => {
  const [exercise, setExercise] = useState(null);

  useEffect(() => {
    // Load suggested exercise or generate one
    loadSuggestedExercise();
  }, []);

  const loadSuggestedExercise = () => {
    // Select a different exercise based on the day of the week for variety
    const dayOfWeek = new Date().getDay();
    const exerciseIndex = dayOfWeek % EXERCISES.length;
    const suggestedExercise = EXERCISES[exerciseIndex];
    setExercise(suggestedExercise);
  };

  const handleStartExercise = () => {
    navigation.navigate('Exercise', { exercise });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Daily Exercises</Text>
        <Text style={styles.subtitle}>
          Short mindfulness practices to improve your wellbeing
        </Text>
      </View>

      {exercise ? (
        <TaskCard
          exercise={exercise}
          onStartExercise={handleStartExercise}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No exercises available</Text>
          <Text style={styles.emptySubtext}>
            Start a chat to get personalized exercises
          </Text>
          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate('Chat')}
          >
            <Text style={styles.buttonText}>Go to Chat</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.infoContainer}>
        <Text style={styles.infoTitle}>About Exercises</Text>
        <Text style={styles.infoText}>
          Each exercise is designed to take about {EXERCISE_DURATION} minutes. 
          Find a quiet space and follow the instructions at your own pace.
        </Text>
      </View>
    </View>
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
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  button: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  buttonText: {
    color: COLORS.textLight,
    fontSize: 16,
    fontWeight: '600',
  },
  infoContainer: {
    margin: 20,
    padding: 16,
    backgroundColor: COLORS.backgroundLight,
    borderRadius: 12,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
});

