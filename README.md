# AI Micro-Coach

A personalized micro-coaching Android app for mental wellness, mindfulness, and improved sleep. Built with React Native and Expo.

## Features

- **Daily AI Chat**: Interactive chat interface with AI-powered coaching responses
- **Mood Tracking**: Track your daily mood and view trends over time
- **Mindfulness Exercises**: Short, personalized exercises (~5 minutes)
- **Progress Stats**: Visual charts showing mood trends and patterns
- **Daily Notifications**: Configurable reminders for daily check-ins
- **User Profile**: Personalized onboarding and settings

## Tech Stack

- **Frontend**: React Native + Expo (Managed workflow)
- **Navigation**: React Navigation (Stack + Bottom Tabs)
- **Storage**: AsyncStorage for local data persistence
- **AI**: OpenAI GPT-4o-mini (via API)
- **Charts**: Victory Native for data visualization
- **Notifications**: Expo Notifications

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- Android Studio (for Android development) or Xcode (for iOS development)
- Expo Go app on your mobile device (for testing)

## Installation

1. Clone the repository:
```bash
cd ai-micro-coach
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
   - Create a `.env` file in the root directory
   - Add your OpenAI API key:
   ```
   EXPO_PUBLIC_OPENAI_API_KEY=your_api_key_here
   ```
   - Note: The app will work without an API key using fallback responses, but AI features will be limited.

4. Start the development server:
```bash
npm start
```

5. Run on your device:
   - **Android**: Press `a` in the terminal or scan the QR code with Expo Go
   - **iOS**: Press `i` in the terminal or scan the QR code with Expo Go

## Project Structure

```
ai-micro-coach/
├── App.js                 # Main app entry point with navigation
├── app.json               # Expo configuration
├── package.json           # Dependencies
├── src/
│   ├── components/        # Reusable UI components
│   │   ├── ChatBubble.js
│   │   ├── MoodSelector.js
│   │   ├── TaskCard.js
│   │   └── GraphView.js
│   ├── screens/           # App screens
│   │   ├── OnboardingScreen.js
│   │   ├── DailyChatScreen.js
│   │   ├── TasksScreen.js
│   │   ├── StatsScreen.js
│   │   ├── SettingsScreen.js
│   │   └── ExerciseScreen.js
│   ├── services/          # Business logic services
│   │   ├── aiService.js
│   │   ├── storageService.js
│   │   └── notificationService.js
│   ├── hooks/             # Custom React hooks
│   │   └── useMoodTracker.js
│   └── utils/             # Utilities and constants
│       ├── constants.js
│       └── helpers.js
└── README.md
```

## Configuration

### OpenAI API Setup

1. Get an API key from [OpenAI](https://platform.openai.com/api-keys)
2. Add it to your `.env` file as `EXPO_PUBLIC_OPENAI_API_KEY`
3. Restart the Expo development server

### Android Build

To build for Android:

```bash
expo build:android
```

Or use EAS Build:

```bash
npm install -g eas-cli
eas build --platform android
```

### Notification Permissions

The app will request notification permissions on first launch. Make sure to grant permissions for daily reminders to work.

## Development

### Running Locally

```bash
npm start
```

### Clearing Data

To reset the app data (useful for testing onboarding):
- Go to Settings → Reset Onboarding
- Or manually clear AsyncStorage

## Features in Detail

### Onboarding
- 4-step questionnaire to set up user profile
- Collects name, morning feeling, goals, and available time
- Stores profile locally using AsyncStorage

### Daily Chat
- Chat interface with AI coach
- Personalized responses based on user profile
- Saves chat history locally
- Generates mindfulness exercises

### Mood Tracking
- Select from 4 mood options: Happy, Calm, Tired, Stressed
- Track mood history over 7 or 30 days
- Visual charts showing trends
- Mood distribution statistics

### Exercises
- 5-minute mindfulness exercises
- Timer-based exercise sessions
- Exercise suggestions from AI chat

### Settings
- Edit user profile
- Configure notification reminders
- Privacy policy and disclaimer
- Reset app data

## Future Enhancements

- Cloud sync with Firebase
- Multi-device support
- Premium subscription features
- Team/Corporate mode (B2B)
- Voice input for chat
- Guided audio exercises
- Sleep coaching module
- Adaptive learning based on mood trends
- Multi-language support (Hebrew, English, others)

## Privacy & Compliance

- All user data is stored locally on the device
- No data is sent to third parties except OpenAI API (for chat responses)
- Privacy policy and disclaimer included in Settings
- User consent required for notifications

**Important**: This app is for wellness purposes only and is not a substitute for professional medical or psychological advice.

## License

Private project - All rights reserved

## Support

For issues or questions, please contact the development team.

---

Made with ❤️ for better wellness

