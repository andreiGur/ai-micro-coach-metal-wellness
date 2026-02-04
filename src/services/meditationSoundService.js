// Meditation Sound Service
// This service manages meditation music for exercises

// Free meditation music sources:
// - You can use royalty-free music from:
//   - Pixabay: https://pixabay.com/music/search/meditation/
//   - FreeSound: https://freesound.org/
//   - YouTube Audio Library (royalty-free section)
//   - Bensound: https://www.bensound.com/

// Example meditation music URLs (replace with your own):
const MEDITATION_SOUNDS = [
  // Option 1: Use online URLs (requires internet)
  // 'https://example.com/meditation-sound-1.mp3',
  // 'https://example.com/meditation-sound-2.mp3',
  
  // Option 2: Use local files (recommended for production)
  // require('../assets/sounds/meditation1.mp3'),
  // require('../assets/sounds/meditation2.mp3'),
  
  // For now, return null to indicate no sound configured
  null,
];

/**
 * Get a meditation sound for the exercise
 * @returns {string|null|number} Sound source (URL, require() result, or null)
 */
export const getMeditationSound = () => {
  // Filter out null values
  const availableSounds = MEDITATION_SOUNDS.filter(sound => sound !== null);
  
  if (availableSounds.length === 0) {
    return null;
  }
  
  // Return a random sound from available sounds
  return availableSounds[Math.floor(Math.random() * availableSounds.length)];
};

/**
 * Check if meditation sounds are configured
 * @returns {boolean}
 */
export const hasMeditationSounds = () => {
  return MEDITATION_SOUNDS.some(sound => sound !== null);
};

