import React, { useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { COLORS, MOODS, MOOD_EMOJIS, MOOD_LABELS } from '../utils/constants';

export const MoodSelector = ({ selectedMood, onSelectMood }) => {
  const moods = [MOODS.HAPPY, MOODS.CALM, MOODS.TIRED, MOODS.STRESSED];

  const scales = useRef(
    moods.reduce((acc, mood) => {
      acc[mood] = new Animated.Value(1);
      return acc;
    }, {})
  ).current;

  const handlePressIn = (mood) => {
    Animated.spring(scales[mood], {
      toValue: 0.94,
      useNativeDriver: true,
      speed: 20,
      bounciness: 6,
    }).start();
  };

  const handlePressOut = (mood) => {
    Animated.spring(scales[mood], {
      toValue: 1,
      useNativeDriver: true,
      speed: 20,
      bounciness: 6,
    }).start();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>How are you feeling?</Text>
      <View style={styles.moodContainer}>
        {moods.map((mood) => (
          <Animated.View
            key={mood}
            style={[
              styles.moodButton,
              selectedMood === mood && styles.moodButtonSelected,
              { transform: [{ scale: scales[mood] }] },
            ]}
          >
            <TouchableOpacity
              activeOpacity={0.9}
              onPressIn={() => handlePressIn(mood)}
              onPressOut={() => handlePressOut(mood)}
              onPress={() => onSelectMood(mood)}
            >
              <Text style={styles.moodEmoji}>{MOOD_EMOJIS[mood]}</Text>
              <Text
                style={[
                  styles.moodLabel,
                  selectedMood === mood && styles.moodLabelSelected,
                ]}
              >
                {MOOD_LABELS[mood]}
              </Text>
            </TouchableOpacity>
          </Animated.View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  label: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 16,
    textAlign: 'center',
  },
  moodContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
  },
  moodButton: {
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    backgroundColor: COLORS.backgroundLight,
    minWidth: 80,
    margin: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  moodButtonSelected: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  moodEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  moodLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  moodLabelSelected: {
    color: COLORS.primaryDark,
    fontWeight: '600',
  },
});

