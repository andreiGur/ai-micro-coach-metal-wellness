import { format, subDays, parseISO, differenceInSeconds, differenceInMinutes, differenceInHours, differenceInDays, isToday, isYesterday } from 'date-fns';

export const formatFriendlyTime = (dateStr) => {
  if (!dateStr) return '';
  const date = typeof dateStr === 'string' ? parseISO(dateStr) : dateStr;
  const now = new Date();
  const secs = differenceInSeconds(now, date);
  const mins = differenceInMinutes(now, date);
  const hours = differenceInHours(now, date);
  const days = differenceInDays(now, date);

  if (secs < 30) return 'Just now';
  if (secs < 60) return 'A moment ago';
  if (mins < 60) return mins === 1 ? '1 min ago' : `${mins} min ago`;
  if (hours < 24 && isToday(date)) return hours === 1 ? '1 hr ago' : `${hours} hr ago`;
  if (isYesterday(date)) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return format(date, 'MMM d');
};

export const formatDate = (date, locale = 'en') => {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, 'dd/MM/yyyy');
};

export const formatTime = (date, locale = 'en') => {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, 'HH:mm');
};

export const getLastNDays = (n = 7) => {
  const days = [];
  for (let i = n - 1; i >= 0; i--) {
    days.push(format(subDays(new Date(), i), 'yyyy-MM-dd'));
  }
  return days;
};

export const groupMoodsByDate = (moodHistory) => {
  const grouped = {};
  moodHistory.forEach((entry) => {
    const date = entry.date.split('T')[0];
    if (!grouped[date]) {
      grouped[date] = [];
    }
    grouped[date].push(entry);
  });
  return grouped;
};

export const getMoodFrequency = (moodHistory, days = 7) => {
  const lastDays = getLastNDays(days);
  const frequency = {
    happy: 0,
    calm: 0,
    tired: 0,
    stressed: 0,
  };

  lastDays.forEach((date) => {
    const dayMoods = moodHistory.filter((entry) => entry.date.startsWith(date));
    if (dayMoods.length > 0) {
      const lastMood = dayMoods[dayMoods.length - 1].mood;
      frequency[lastMood] = (frequency[lastMood] || 0) + 1;
    }
  });

  return frequency;
};

