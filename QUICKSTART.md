# Quick Start Guide

## Installation Steps

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables (optional):**
   - Copy `.env.example` to `.env`
   - Add your OpenAI API key (or leave empty for fallback mode)

3. **Start the development server:**
   ```bash
   npm start
   ```

4. **Run on your device:**
   - Install Expo Go app on your Android/iOS device
   - Scan the QR code shown in terminal
   - Or press `a` for Android / `i` for iOS

## First Run

1. Complete the onboarding flow (4 steps)
2. Start chatting with the AI coach
3. Log your mood in the Stats tab
4. Try an exercise from the Tasks tab

## Development Tips

- **Hot Reload**: Changes automatically refresh in Expo Go
- **Debugging**: Shake device or press `Cmd+D` (iOS) / `Cmd+M` (Android) for dev menu
- **Clear Data**: Go to Settings → Reset Onboarding to test onboarding again

## Troubleshooting

### App won't start
- Make sure all dependencies are installed: `npm install`
- Clear cache: `npx expo start -c`

### Notifications not working
- Grant notification permissions when prompted
- Check device settings if permissions were denied

### AI responses not working
- Check if OpenAI API key is set in `.env`
- App will use fallback responses if API key is missing

### Build errors
- Make sure you're using Node.js v16 or higher
- Try clearing node_modules and reinstalling: `rm -rf node_modules && npm install`

## Next Steps

- Read the full [README.md](./README.md) for detailed documentation
- Check [ASSETS.md](./ASSETS.md) for asset setup instructions
- Review the code structure in `src/` directory

