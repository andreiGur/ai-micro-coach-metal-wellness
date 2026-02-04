# Assets Setup Guide

This app requires several image assets for icons and splash screens. You'll need to create or add the following assets:

## Required Assets

### Root Assets Directory
Create an `assets/` folder in the root directory with:

1. **icon.png** (1024x1024px)
   - App icon for Android/iOS
   - Should be a square image with no transparency (for Android)
   - Recommended: Simple, recognizable icon representing wellness/coaching

2. **splash.png** (1284x2778px recommended)
   - Splash screen image
   - Should match the app theme (green/wellness colors)
   - Background color: #E8F5E9 (light green)

3. **adaptive-icon.png** (1024x1024px)
   - Android adaptive icon foreground
   - Should work well on various Android backgrounds

4. **favicon.png** (48x48px)
   - Web favicon (optional, for web builds)

5. **notification-icon.png** (96x96px)
   - Notification icon (Android)
   - Should be white/transparent on transparent background

## Quick Setup

### Option 1: Using Expo Icon Generator
```bash
npx expo install @expo/vector-icons
# Then use a simple icon library or create custom icons
```

### Option 2: Generate Placeholder Assets
You can use online tools like:
- [App Icon Generator](https://appicon.co/)
- [Icon Kitchen](https://icon.kitchen/)

### Option 3: Create Simple Placeholder Assets
For development, you can create simple colored squares:
- **icon.png**: Green square (#4CAF50) with white "MC" text
- **splash.png**: Light green background (#E8F5E9) with app name
- **adaptive-icon.png**: Same as icon.png

## Asset Specifications

- **Format**: PNG
- **Color Space**: RGB
- **Transparency**: Allowed for notification-icon, not for icon.png
- **Optimization**: Use tools like ImageOptim to compress

## Testing Without Assets

The app will work without these assets, but you'll see default Expo placeholders. The app functionality is not affected.

## Future Enhancements

Consider adding:
- Tab bar icons (currently using Ionicons from @expo/vector-icons)
- Custom illustrations for empty states
- Onboarding illustrations
- Exercise completion animations

