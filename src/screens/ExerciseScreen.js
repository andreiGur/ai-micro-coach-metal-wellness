import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Audio } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, EXERCISE_DURATION } from '../utils/constants';
import { getMeditationSound, hasMeditationSounds } from '../services/meditationSoundService';

export const ExerciseScreen = ({ route, navigation }) => {
  const { exercise } = route.params || {};
  const [timeRemaining, setTimeRemaining] = useState(EXERCISE_DURATION * 60); // seconds
  const [isActive, setIsActive] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [sound, setSound] = useState(null);
  const [isSoundPlaying, setIsSoundPlaying] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const soundRef = useRef(null);

  // Initialize audio
  useEffect(() => {
    Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      staysActiveInBackground: true,
      playsInSilentModeIOS: true,
      shouldDuckAndroid: true,
      playThroughEarpieceAndroid: false,
    });

    return () => {
      // Cleanup on unmount
      if (soundRef.current) {
        soundRef.current.unloadAsync();
      }
    };
  }, []);

  // Load and play meditation sound when exercise starts
  useEffect(() => {
    if (isActive && !isSoundPlaying && soundEnabled) {
      loadAndPlaySound();
    } else if (!isActive && isSoundPlaying) {
      stopSound();
    } else if (isActive && !soundEnabled && isSoundPlaying) {
      stopSound();
    } else if (isActive && soundEnabled && !isSoundPlaying) {
      loadAndPlaySound();
    }
  }, [isActive, soundEnabled]);

  const loadAndPlaySound = async () => {
    try {
      // Check if meditation sounds are available
      if (!hasMeditationSounds()) {
        setIsSoundPlaying(false);
        return;
      }
      
      const soundSource = getMeditationSound();
      
      if (!soundSource) {
        setIsSoundPlaying(false);
        return;
      }
      
      // Handle both URL strings and require() results (local files)
      const soundConfig = typeof soundSource === 'string' 
        ? { uri: soundSource }  // URL string
        : soundSource;           // require() result (local file)
      
      const { sound: soundObject } = await Audio.Sound.createAsync(
        soundConfig,
        { 
          shouldPlay: true,
          isLooping: true,
          volume: 0.25, // Lower volume for background meditation music (0.0 to 1.0)
        }
      );
      
      soundRef.current = soundObject;
      setIsSoundPlaying(true);
      
      // Handle playback status updates
      soundObject.setOnPlaybackStatusUpdate((status) => {
        if (status.didJustFinish && !status.isLooping) {
          setIsSoundPlaying(false);
        }
      });
    } catch (error) {
      console.warn('Could not load meditation sound:', error);
      // Continue without sound if loading fails - this is okay
      setIsSoundPlaying(false);
    }
  };

  const stopSound = async () => {
    try {
      if (soundRef.current) {
        await soundRef.current.stopAsync();
        await soundRef.current.unloadAsync();
        soundRef.current = null;
        setIsSoundPlaying(false);
      }
    } catch (error) {
      console.warn('Error stopping sound:', error);
    }
  };

  useEffect(() => {
    let interval = null;
    if (isActive && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining((time) => time - 1);
      }, 1000);
    } else if (timeRemaining === 0 && isActive) {
      setIsActive(false);
      setIsCompleted(true);
      stopSound(); // Stop sound when exercise completes
    }
    return () => {
      clearInterval(interval);
      if (isActive) {
        stopSound();
      }
    };
  }, [isActive, timeRemaining]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStart = () => {
    setIsActive(true);
  };

  const handlePause = () => {
    setIsActive(false);
  };

  const handleReset = () => {
    setIsActive(false);
    setTimeRemaining(EXERCISE_DURATION * 60);
    setIsCompleted(false);
    stopSound(); // Stop sound when resetting
  };

  const handleComplete = async () => {
    // Stop sound before completing
    await stopSound();
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Mindfulness Exercise</Text>
        
        {exercise && (
          <View style={styles.exerciseContainer}>
            <Text style={styles.exerciseText}>{exercise}</Text>
          </View>
        )}

        <View style={styles.timerContainer}>
          <Text style={styles.timerLabel}>Time Remaining</Text>
          <Text style={styles.timer}>{formatTime(timeRemaining)}</Text>
          {isActive && (
            <TouchableOpacity
              style={styles.soundButton}
              onPress={() => {
                setSoundEnabled(!soundEnabled);
                if (soundEnabled) {
                  stopSound();
                } else {
                  loadAndPlaySound();
                }
              }}
            >
              <Ionicons
                name={soundEnabled && isSoundPlaying ? 'volume-high' : 'volume-mute'}
                size={24}
                color={soundEnabled && isSoundPlaying ? COLORS.primary : COLORS.textSecondary}
              />
              <Text style={styles.soundButtonText}>
                {soundEnabled && isSoundPlaying ? 'Music On' : 'Music Off'}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {!isCompleted ? (
          <View style={styles.buttonContainer}>
            {!isActive ? (
              <TouchableOpacity
                style={styles.startButton}
                onPress={handleStart}
              >
                <Text style={styles.startButtonText}>Start</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={styles.pauseButton}
                onPress={handlePause}
              >
                <Text style={styles.pauseButtonText}>Pause</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={styles.resetButton}
              onPress={handleReset}
            >
              <Text style={styles.resetButtonText}>Reset</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.completedContainer}>
            <Text style={styles.completedText}>🎉 Exercise Complete!</Text>
            <Text style={styles.completedSubtext}>
              Great job taking time for yourself
            </Text>
            <TouchableOpacity
              style={styles.completeButton}
              onPress={handleComplete}
            >
              <Text style={styles.completeButtonText}>Done</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 40,
  },
  exerciseContainer: {
    backgroundColor: COLORS.backgroundLight,
    borderRadius: 16,
    padding: 24,
    marginBottom: 40,
  },
  exerciseText: {
    fontSize: 18,
    lineHeight: 28,
    color: COLORS.text,
    textAlign: 'center',
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  timerLabel: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginBottom: 12,
  },
  timer: {
    fontSize: 64,
    fontWeight: '600',
    color: COLORS.primary,
  },
  soundButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: COLORS.backgroundLight,
  },
  soundButtonText: {
    marginLeft: 8,
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  buttonContainer: {
    gap: 16,
  },
  startButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  startButtonText: {
    color: COLORS.textLight,
    fontSize: 18,
    fontWeight: '600',
  },
  pauseButton: {
    backgroundColor: COLORS.secondary,
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  pauseButtonText: {
    color: COLORS.textLight,
    fontSize: 18,
    fontWeight: '600',
  },
  resetButton: {
    backgroundColor: COLORS.backgroundLight,
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  resetButtonText: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '600',
  },
  completedContainer: {
    alignItems: 'center',
  },
  completedText: {
    fontSize: 24,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 8,
  },
  completedSubtext: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginBottom: 32,
    textAlign: 'center',
  },
  completeButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 48,
    paddingVertical: 18,
    borderRadius: 12,
  },
  completeButtonText: {
    color: COLORS.textLight,
    fontSize: 18,
    fontWeight: '600',
  },
});

