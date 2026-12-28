# Audio Studio Mobile

> **Early prototype, not part of the working app.** It does not connect to the server. The Player screen opens files on the
> phone; the DJ and Creator screens are controls with no sound behind them, so the lists below are plans. It is on Expo 49
> and has not been run on a phone.

Cross-platform mobile audio application for iOS and Android built with React Native and Expo.

## Features

### 🎵 Player

- Import audio files from device
- Playback controls (play, pause, skip)
- Volume control
- Progress tracking
- Playlist management
- Auto-play next track

### 🎧 DJ Mode

- Dual deck system
- Crossfader
- Pitch and tempo control
- Audio effects (reverb, delay, distortion)
- 3-band equalizer
- Non-destructive editing

### 🎹 Creator

- Virtual piano keyboard
- Drum pad grid
- Step sequencer
- Recording and export
- BPM control

## Tech Stack

- **Framework**: React Native (Expo)
- **Audio**: expo-av
- **UI**: React Native Paper
- **Navigation**: React Navigation
- **File Picking**: expo-document-picker

## Getting Started

### Prerequisites

- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- Expo Go app on your mobile device (iOS/Android)

### Installation

```bash
# Install dependencies
npm install

# Start Expo dev server
npx expo start
```

### Running on Device

1. Install **Expo Go** from App Store (iOS) or Play Store (Android)
2. Scan the QR code displayed in terminal with:
   - iOS: Camera app
   - Android: Expo Go app

3. App will load on your device

### Running on Simulator/Emulator

```bash
# iOS (requires macOS with Xcode)
npx expo start --ios

# Android (requires Android Studio)
npx expo start --android
```

## Project Structure

```
mobile/
├── App.tsx                  # Main app with navigation
├── screens/
│   ├── PlayerScreen.tsx     # Audio player
│   ├── DJScreen.tsx         # DJ controls
│   └── CreatorScreen.tsx    # Music creation
├── app.json                 # Expo configuration
├── package.json
└── tsconfig.json
```

## Permissions

The app requires the following permissions:

- **Storage**: To import and access audio files
- **Microphone**: For recording in Creator mode (optional)

## Building for Production

### iOS

```bash
# Build for iOS
eas build --platform ios
```

Requires Apple Developer account ($99/year)

### Android

```bash
# Build APK
eas build --platform android --profile preview

# Build AAB for Play Store
eas build --platform android --profile production
```

## Features by Screen

### Player Screen

- File picker integration
- Audio playback with expo-av
- Playlist with FlatList
- Real-time progress updates
- Volume slider

### DJ Screen

- Dual deck loading
- Crossfader slider
- Pitch shift (-12 to +12 semitones)
- Tempo control (50% to 150%)
- Effect sliders (reverb, delay, distortion)
- 3-band EQ (low, mid, high)

### Creator Screen

- Scrollable piano keyboard
- 8 drum pads
- 4-track, 16-step sequencer
- Recording controls
- BPM input
- Export functionality

## Troubleshooting

**Metro bundler issues:**

```bash
npx expo start -c
```

**iOS build fails:**

- Ensure Xcode is installed
- Run `pod install` in ios folder

**Android build fails:**

- Check Android SDK is installed
- Set ANDROID_HOME environment variable

## Future Enhancements

- [ ] Waveform visualization
- [ ] Cloud sync
- [ ] Bluetooth audio support
- [ ] Background playback
- [ ] More instruments and effects
- [ ] MIDI support
- [ ] Collaborative sessions

## License

MIT

## Author

Noel Khan
