# My Personal DJ

Your personal audio playground - A cross-platform application that combines media player functionality with professional DJ controls and music creation tools.

## Features

### 🎵 Media Player

- Play, pause, skip tracks
- Playlist management
- Import and organize audio files
- Audio library with search and filtering
- Support for multiple audio formats (MP3, WAV, OGG, FLAC)

### 🎧 DJ Controls

- Real-time pitch shifting
- Tempo/BPM adjustment
- Audio effects (reverb, delay, distortion, filter)
- EQ controls (3-band equalizer)
- Crossfader between tracks
- Loop sections
- Cue points
- Waveform visualization
- Non-destructive editing (work on copies)

### 🎹 Music Creation

- Virtual piano/keyboard
- Drum pads (8x8 grid)
- Sample sequencer
- Built-in synthesizer
- MIDI support
- Record and export creations
- Multi-track recording

## Project Structure

```
audio-app/
├── web/           # Next.js web application
├── mobile/        # React Native (Expo) mobile app
└── README.md      # This file
```

## Tech Stack

### Web (Next.js)

- **Framework**: Next.js 14 with TypeScript
- **Audio Processing**: Tone.js, Howler.js
- **UI**: React, Tailwind CSS, shadcn/ui
- **Visualization**: WaveSurfer.js, React-H5-Audio-Player
- **State Management**: Zustand
- **File Handling**: Web Audio API

### Mobile (React Native)

- **Framework**: Expo (React Native)
- **Audio**: expo-av, react-native-track-player
- **UI**: React Native Paper
- **Navigation**: React Navigation
- **Storage**: AsyncStorage, expo-file-system

## Getting Started

### Web Application

```bash
cd web
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Mobile Application

```bash
cd mobile
npm install
npx expo start
```

Scan QR code with Expo Go app

## Development Roadmap

- [x] Project setup
- [ ] Basic audio playback
- [ ] Playlist management
- [ ] DJ controls implementation
- [ ] Waveform visualization
- [ ] Music creation tools
- [ ] File export functionality
- [ ] Cloud sync (future)
- [ ] Collaborative features (future)

## License

MIT

## Author

Noel Khan

# Audio App

A workspace for audio-related applications and experiments.

## Next Steps

- Define project goals
- Add initial code or documentation
