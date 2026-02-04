import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { VictoryChart, VictoryLine, VictoryAxis, VictoryTheme } from 'victory-native';
import { COLORS, MOOD_LABELS } from '../utils/constants';
import { getLastNDays, getMoodFrequency } from '../utils/helpers';

const { width } = Dimensions.get('window');

export const GraphView = ({ moodHistory, period = 7 }) => {
  const chartData = useMemo(() => {
    const days = getLastNDays(period);
    const frequency = getMoodFrequency(moodHistory, period);
    
    // Map moods to numeric values for charting
    const moodValues = {
      happy: 4,
      calm: 3,
      tired: 2,
      stressed: 1,
    };

    const data = days.map((date, index) => {
      const dayMoods = moodHistory.filter((entry) => entry.date.startsWith(date));
      if (dayMoods.length > 0) {
        const lastMood = dayMoods[dayMoods.length - 1].mood;
        return {
          x: index + 1,
          y: moodValues[lastMood] || 2,
          label: date.split('-')[2], // Day of month
        };
      }
      return {
        x: index + 1,
        y: null,
        label: date.split('-')[2],
      };
    });

    return data.filter((d) => d.y !== null);
  }, [moodHistory, period]);

  const moodStats = useMemo(() => {
    return getMoodFrequency(moodHistory, period);
  }, [moodHistory, period]);

  if (chartData.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No mood data available yet</Text>
        <Text style={styles.emptySubtext}>Start tracking your mood to see insights</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Mood Trends ({period} days)</Text>
      
      <View style={styles.chartContainer}>
        <VictoryChart
          theme={VictoryTheme.material}
          width={width - 40}
          height={200}
          padding={{ left: 50, right: 20, top: 20, bottom: 50 }}
        >
          <VictoryAxis
            dependentAxis
            tickValues={[1, 2, 3, 4]}
            tickFormat={['Stressed', 'Tired', 'Calm', 'Happy']}
            style={{
              axis: { stroke: COLORS.border },
              ticks: { stroke: COLORS.border },
              tickLabels: { fontSize: 10, fill: COLORS.textSecondary },
            }}
          />
          <VictoryAxis
            tickFormat={(t) => `Day ${t}`}
            style={{
              axis: { stroke: COLORS.border },
              ticks: { stroke: COLORS.border },
              tickLabels: { fontSize: 10, fill: COLORS.textSecondary },
            }}
          />
          <VictoryLine
            data={chartData}
            style={{
              data: { stroke: COLORS.primary, strokeWidth: 4 },
            }}
            interpolation="monotoneX"
          />
        </VictoryChart>
      </View>

      <View style={styles.statsContainer}>
        <Text style={styles.statsTitle}>Mood Distribution</Text>
        <View style={styles.statsGrid}>
          {Object.entries(moodStats).map(([mood, count]) => (
            <View key={mood} style={styles.statItem}>
              <Text style={styles.statLabel}>{MOOD_LABELS[mood]}</Text>
              <Text style={styles.statValue}>{count}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 16,
    textAlign: 'center',
  },
  chartContainer: {
    alignItems: 'center',
    backgroundColor: COLORS.backgroundLight,
    borderRadius: 12,
    padding: 10,
    marginBottom: 20,
  },
  statsContainer: {
    backgroundColor: COLORS.backgroundLight,
    borderRadius: 12,
    padding: 16,
  },
  statsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
  },
  statItem: {
    alignItems: 'center',
    margin: 8,
    minWidth: 80,
  },
  statLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '600',
    color: COLORS.primary,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
});

