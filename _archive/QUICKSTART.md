# My Personal DJ 🎵

Your personal audio playground - Mix, create, and play music like a pro!

## Quick Start

### Option 1: Automated Setup (Recommended)

```bash
cd audio-app
./start.sh
```

### Option 2: Manual Setup

#### 1. Start MongoDB

```bash
mongod --dbpath /path/to/data
```

#### 2. Start Backend (Terminal 1)

```bash
cd audio-app/backend
cp .env.example .env  # First time only
npm install           # First time only
npm run dev
```

#### 3. Start Web App (Terminal 2)

```bash
cd audio-app/web
npm install  # First time only
npm run dev
```

#### 4. Open Your Browser
Visit: http://localhost:3000

## Features

### 🎧 Media Player

- Professional audio playback
- Waveform visualization
- Playlist management
- Cloud storage ready

### 🎚️ DJ Controls

- Dual deck mixing
- Real-time effects (reverb, delay, distortion)
- 3-band EQ per deck
- Pitch and tempo control
- Professional crossfader

### 🎹 Music Creator

- Polyphonic synthesizer
- Drum machine
- Step sequencer
- ADSR envelope control
- BPM control
- Export your creations

## Tech Stack

**Frontend:** Next.js 14, TypeScript, Tailwind CSS, Tone.js, WaveSurfer.js  
**Backend:** Node.js, Express, MongoDB, JWT Auth  
**Mobile:** React Native, Expo (optional)

## Documentation

- [Complete Project Summary](_archive/PROJECT_COMPLETE.md)
- [Audio Integration Guide](AUDIO_INTEGRATION_GUIDE.md)
- [Backend API Docs](backend/README.md)
- [Deployment Guide](DEPLOYMENT_GUIDE.md)
- [Testing Guide](TESTING_GUIDE.md)

## API Endpoints

**Backend:** http://localhost:5000

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/audio/upload` - Upload audio files
- `GET /api/playlists` - Get playlists
- `POST /api/projects` - Save music projects

See [backend/README.md](backend/README.md) for complete API documentation.

## Project Structure

```
audio-app/
├── web/              # Next.js web application
├── mobile/           # React Native mobile app
├── backend/          # Express.js API server
└── docs/             # Comprehensive documentation
```

## Contributing

This is a personal project, but feel free to fork and customize!

## License

MIT

---

**Built with ❤️ for music creators and audio enthusiasts**

Start making music: `./start.sh` 🎵
