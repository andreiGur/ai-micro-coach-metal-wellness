import { useState, useEffect } from 'react';
import { storageService } from '../services/storageService';
import { getMoodFrequency } from '../utils/helpers';

export const useMoodTracker = () => {
  const [moodHistory, setMoodHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMoodHistory();
  }, []);

  const loadMoodHistory = async () => {
    try {
      const history = await storageService.getMoodHistory();
      setMoodHistory(history);
    } catch (error) {
      console.error('Error loading mood history:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveMood = async (mood, notes = '') => {
    try {
      const newEntry = await storageService.saveMood(mood, notes);
      if (newEntry) {
        setMoodHistory((prev) => [...prev, newEntry]);
        return newEntry;
      }
    } catch (error) {
      console.error('Error saving mood:', error);
    }
    return null;
  };

  const getMoodStats = (days = 7) => {
    return getMoodFrequency(moodHistory, days);
  };

  return {
    moodHistory,
    loading,
    saveMood,
    getMoodStats,
    loadMoodHistory,
  };
};

