import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  RefreshControl,
} from 'react-native';
import { GraphView } from '../components/GraphView';
import { MoodSelector } from '../components/MoodSelector';
import { COLORS, MOOD_EMOJIS, MOOD_LABELS } from '../utils/constants';
import { useMoodTracker } from '../hooks/useMoodTracker';

export const StatsScreen = () => {
  const [selectedPeriod, setSelectedPeriod] = useState(7);
  const [selectedMood, setSelectedMood] = useState(null);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [savedMood, setSavedMood] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const { moodHistory, saveMood, loading, loadMoodHistory } = useMoodTracker();

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await loadMoodHistory();
    setRefreshing(false);
  }, [loadMoodHistory]);

  const handleMoodSelect = async (mood) => {
    setSelectedMood(mood);
    const result = await saveMood(mood);
    setSelectedMood(null);
    
    if (result) {
      // Show confirmation message
      setSavedMood(mood);
      setShowConfirmation(true);
      fadeAnim.setValue(0);
      
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.delay(2000),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setShowConfirmation(false);
      });
    }
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.title}>Your Wellness Journey</Text>
        <Text style={styles.subtitle}>Track your mood and see your progress</Text>
      </View>

      <View style={styles.periodSelector}>
        <TouchableOpacity
          style={[
            styles.periodButton,
            selectedPeriod === 7 && styles.periodButtonSelected,
          ]}
          onPress={() => setSelectedPeriod(7)}
        >
          <Text
            style={[
              styles.periodText,
              selectedPeriod === 7 && styles.periodTextSelected,
            ]}
          >
            7 Days
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.periodButton,
            selectedPeriod === 30 && styles.periodButtonSelected,
          ]}
          onPress={() => setSelectedPeriod(30)}
        >
          <Text
            style={[
              styles.periodText,
              selectedPeriod === 30 && styles.periodTextSelected,
            ]}
          >
            30 Days
          </Text>
        </TouchableOpacity>
      </View>

      <GraphView moodHistory={moodHistory} period={selectedPeriod} />

      <View style={styles.moodSection}>
        <Text style={styles.sectionTitle}>Log Your Mood</Text>
        <MoodSelector
          selectedMood={selectedMood}
          onSelectMood={handleMoodSelect}
        />
        {showConfirmation && savedMood && (
          <Animated.View
            style={[
              styles.confirmationContainer,
              { opacity: fadeAnim },
            ]}
          >
            <Text style={styles.confirmationText}>
              {MOOD_EMOJIS[savedMood]} Mood saved: {MOOD_LABELS[savedMood]}
            </Text>
          </Animated.View>
        )}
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
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  periodSelector: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginVertical: 20,
    gap: 12,
  },
  periodButton: {
    paddingHorizontal: 24,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.backgroundLight,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  periodButtonSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  periodText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  periodTextSelected: {
    color: COLORS.textLight,
    fontWeight: '600',
  },
  moodSection: {
    marginTop: 20,
    marginBottom: 40,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 16,
  },
  confirmationContainer: {
    marginTop: 16,
    padding: 12,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 8,
    alignItems: 'center',
  },
  confirmationText: {
    fontSize: 14,
    color: COLORS.primaryDark,
    fontWeight: '600',
  },
});

