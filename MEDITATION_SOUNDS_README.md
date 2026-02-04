# הוספת מוזיקת מדיטציה

## איך להוסיף מוזיקת מדיטציה לאפליקציה

### אפשרות 1: שימוש בקבצים מקומיים (מומלץ)

1. צור תיקייה `assets/sounds/` בתיקיית הפרויקטr
2. הוסף קבצי MP3 של מוזיקת מדיטציה לתיקייה
3. עדכן את `src/services/meditationSoundService.js`:

```javascript
const MEDITATION_SOUNDS = [
  require('../assets/sounds/meditation1.mp3'),
  require('../assets/sounds/meditation2.mp3'),
  require('../assets/sounds/meditation3.mp3'),
];
```

### אפשרות 2: שימוש ב-URLs חיצוניים

1. מצא מוזיקת מדיטציה חינמית מאתרים כמו:
   - [Pixabay Music](https://pixabay.com/music/search/meditation/)
   - [FreeSound](https://freesound.org/)
   - [Bensound](https://www.bensound.com/)

2. עדכן את `src/services/meditationSoundService.js`:

```javascript
const MEDITATION_SOUNDS = [
  'https://example.com/meditation-sound-1.mp3',
  'https://example.com/meditation-sound-2.mp3',
];
```

### הערות חשובות

- הקבצים צריכים להיות בפורמט MP3 או WAV
- הקבצים צריכים להיות קבצי מדיטציה/אמביינט שקטים
- נפח המוזיקה מוגדר ל-25% (0.25) כדי לא להפריע למדיטציה
- המוזיקה תתנגן בלולאה (loop) במהלך כל התרגיל
- המשתמש יכול לכבות/להדליק את המוזיקה באמצעות הכפתור במסך התרגיל

### דוגמאות למוזיקת מדיטציה חינמית

- Nature sounds (גלי ים, יער, גשם)
- Tibetan singing bowls
- Binaural beats
- Ambient meditation music
- White noise / Pink noise

