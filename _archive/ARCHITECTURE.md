# My Personal DJ - System Architecture

## High-Level Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     MY PERSONAL DJ ECOSYSTEM                     │
└─────────────────────────────────────────────────────────────────┘

┌──────────────────┐         ┌──────────────────┐
│   WEB CLIENT     │         │  MOBILE CLIENT   │
│   (Next.js 14)   │         │  (React Native)  │
│                  │         │                  │
│  ┌────────────┐  │         │  ┌────────────┐  │
│  │  Player    │  │         │  │  Player    │  │
│  │  DJ Mix    │  │         │  │  DJ Mix    │  │
│  │  Creator   │  │         │  │  Creator   │  │
│  └────────────┘  │         │  └────────────┘  │
│                  │         │                  │
│  Audio Engines:  │         │  Audio: expo-av  │
│  • AudioEngine   │         │                  │
│  • MusicCreator  │         │                  │
│  • Waveform      │         │                  │
│  • Exporter      │         │                  │
└────────┬─────────┘         └────────┬─────────┘
         │                            │
         │         HTTP/REST          │
         │      (JWT Auth)            │
         └────────────┬───────────────┘
                      │
         ┌────────────▼─────────────┐
         │    BACKEND API SERVER     │
         │    (Express + TypeScript) │
         │                           │
         │  Routes:                  │
         │  • /api/auth              │
         │  • /api/audio             │
         │  • /api/playlists         │
         │  • /api/projects          │
         │  • /api/users             │
         │                           │
         │  Middleware:              │
         │  • JWT Authentication     │
         │  • File Upload (Multer)   │
         │  • Error Handling         │
         │  • CORS & Security        │
         └────────────┬──────────────┘
                      │
         ┌────────────▼──────────────┐
         │     MONGODB DATABASE      │
         │                           │
         │  Collections:             │
         │  • users                  │
         │  • audiofiles             │
         │  • playlists              │
         │  • projects               │
         └───────────────────────────┘
```

## Web Application Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        WEB APPLICATION                           │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  PRESENTATION LAYER (React Components)                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │ MediaPlayer  │  │ DJControls   │  │ MusicCreator │          │
│  │              │  │              │  │              │          │
│  │ • Upload     │  │ • Deck A/B   │  │ • Piano      │          │
│  │ • Playlist   │  │ • Crossfader │  │ • Drums      │          │
│  │ • Waveform   │  │ • Effects    │  │ • Sequencer  │          │
│  │ • Controls   │  │ • EQ         │  │ • Synth      │          │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘          │
│         │                 │                 │                   │
└─────────┼─────────────────┼─────────────────┼───────────────────┘
          │                 │                 │
┌─────────▼─────────────────▼─────────────────▼───────────────────┐
│  STATE MANAGEMENT (Zustand)                                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  audioStore:                                                     │
│  • Playlist state                                                │
│  • DJ parameters (pitch, tempo, crossfade, EQ, effects)         │
│  • Creator state (BPM, recording, octave)                       │
│  • Track management                                              │
│                                                                  │
└─────────────────────────────┬───────────────────────────────────┘
                              │
┌─────────────────────────────▼───────────────────────────────────┐
│  AUDIO PROCESSING LAYER (Tone.js)                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  AudioEngine (DJ Mode)                                      │ │
│  │  ┌──────────┐         ┌──────────┐                         │ │
│  │  │ Deck A   │         │ Deck B   │                         │ │
│  │  │ Player   │         │ Player   │                         │ │
│  │  └────┬─────┘         └────┬─────┘                         │ │
│  │       │                    │                               │ │
│  │  ┌────▼────┐         ┌─────▼────┐                         │ │
│  │  │ Effects │         │ Effects  │                         │ │
│  │  │ Chain   │         │ Chain    │                         │ │
│  │  │ • Pitch │         │ • Pitch  │                         │ │
│  │  │ • EQ    │         │ • EQ     │                         │ │
│  │  │ • Reverb│         │ • Reverb │                         │ │
│  │  │ • Delay │         │ • Delay  │                         │ │
│  │  │ • Dist  │         │ • Dist   │                         │ │
│  │  └────┬────┘         └─────┬────┘                         │ │
│  │       │                    │                               │ │
│  │       └─────┬──────────────┘                               │ │
│  │             │                                               │ │
│  │       ┌─────▼─────┐                                        │ │
│  │       │Crossfader │                                        │ │
│  │       └─────┬─────┘                                        │ │
│  │             │                                               │ │
│  │       ┌─────▼─────┐                                        │ │
│  │       │  Master   │                                        │ │
│  │       │  Output   │                                        │ │
│  │       └───────────┘                                        │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  MusicCreatorEngine                                        │ │
│  │  ┌──────────┐    ┌──────────┐    ┌──────────┐            │ │
│  │  │PolySynth │    │  Drum    │    │Sequencer │            │ │
│  │  │          │    │ Sampler  │    │          │            │ │
│  │  └────┬─────┘    └────┬─────┘    └────┬─────┘            │ │
│  │       │               │               │                   │ │
│  │       └───────┬───────┴───────┬───────┘                   │ │
│  │               │               │                           │ │
│  │         ┌─────▼───────────────▼─────┐                     │ │
│  │         │   Master Effects Chain    │                     │ │
│  │         │   • Reverb                │                     │ │
│  │         │   • Delay                 │                     │ │
│  │         │   • Compressor            │                     │ │
│  │         └─────┬─────────────────────┘                     │ │
│  │               │                                           │ │
│  │         ┌─────▼─────┐                                     │ │
│  │         │  Output   │                                     │ │
│  │         └───────────┘                                     │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                  │
└─────────────────────────────┬───────────────────────────────────┘
                              │
┌─────────────────────────────▼───────────────────────────────────┐
│  VISUALIZATION LAYER (WaveSurfer.js)                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  WaveformVisualizer:                                             │
│  • Real-time waveform rendering                                 │
│  • Interactive playhead                                          │
│  • Zoom and seek controls                                       │
│  • Peak data analysis                                            │
│                                                                  │
└─────────────────────────────┬───────────────────────────────────┘
                              │
┌─────────────────────────────▼───────────────────────────────────┐
│  EXPORT LAYER (AudioExporter)                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  • Record audio output                                           │
│  • Convert to WAV/MP3                                            │
│  • Apply effects during export                                   │
│  • Download to device                                            │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

## Backend API Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      BACKEND API SERVER                          │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  HTTP REQUEST FLOW                                               │
└─────────────────────────────────────────────────────────────────┘

  Client Request (JWT Token)
         │
         ▼
  ┌─────────────┐
  │   CORS      │  ← Allow cross-origin from localhost:3000
  └──────┬──────┘
         │
         ▼
  ┌─────────────┐
  │  Helmet     │  ← Security headers
  └──────┬──────┘
         │
         ▼
  ┌─────────────┐
  │   Morgan    │  ← Request logging
  └──────┬──────┘
         │
         ▼
  ┌─────────────────────────────────┐
  │         ROUTE MATCHING          │
  ├─────────────────────────────────┤
  │                                 │
  │  /api/auth/*                    │
  │  /api/audio/*                   │
  │  /api/playlists/*               │
  │  /api/projects/*                │
  │  /api/users/*                   │
  │                                 │
  └────────────┬────────────────────┘
               │
               ▼
  ┌────────────────────────┐
  │  AUTH MIDDLEWARE       │  ← Verify JWT token
  │  (protected routes)    │
  └────────────┬───────────┘
               │
               ▼
  ┌────────────────────────┐
  │  MULTER MIDDLEWARE     │  ← Handle file uploads
  │  (upload routes)       │
  └────────────┬───────────┘
               │
               ▼
  ┌─────────────────────────────────┐
  │         CONTROLLERS             │
  ├─────────────────────────────────┤
  │                                 │
  │  auth.controller.ts             │
  │  • register()                   │
  │  • login()                      │
  │  • getMe()                      │
  │                                 │
  │  audio.controller.ts            │
  │  • uploadAudioFile()            │
  │  • getAudioFiles()              │
  │  • updateAudioFile()            │
  │  • deleteAudioFile()            │
  │                                 │
  │  playlist.controller.ts         │
  │  • createPlaylist()             │
  │  • addTrackToPlaylist()         │
  │  • removeTrackFromPlaylist()    │
  │                                 │
  │  project.controller.ts          │
  │  • createProject()              │
  │  • updateProject()              │
  │  • getProjects()                │
  │                                 │
  └────────────┬────────────────────┘
               │
               ▼
  ┌─────────────────────────────────┐
  │      MONGOOSE MODELS            │
  ├─────────────────────────────────┤
  │                                 │
  │  User.model.ts                  │
  │  • username, email, password    │
  │  • comparePassword()            │
  │                                 │
  │  AudioFile.model.ts             │
  │  • title, artist, duration      │
  │  • filePath, fileSize           │
  │  • waveformData, bpm, key       │
  │                                 │
  │  Playlist.model.ts              │
  │  • name, tracks[]               │
  │  • isPublic, coverImage         │
  │                                 │
  │  Project.model.ts               │
  │  • name, bpm, tracks[]          │
  │  • masterVolume, effects        │
  │                                 │
  └────────────┬────────────────────┘
               │
               ▼
  ┌────────────────────────┐
  │   MONGODB DATABASE     │
  └────────────────────────┘
               │
               ▼
  ┌────────────────────────┐
  │   ERROR HANDLER        │  ← Format error response
  └────────────────────────┘
               │
               ▼
        JSON Response
```

## Data Flow Examples

### Example 1: Upload Audio File

```
User selects file → MediaPlayer component
         │
         ▼
FormData created with:
• audio file
• metadata (title, artist, bpm)
         │
         ▼
POST /api/audio/upload
Authorization: Bearer <token>
         │
         ▼
Backend: auth.middleware validates JWT
         │
         ▼
Backend: upload.middleware saves file to /uploads
         │
         ▼
Backend: audio.controller creates AudioFile document
         │
         ▼
MongoDB: Saves to audiofiles collection
         │
         ▼
Response: { success: true, data: { _id, title, filePath, ... } }
         │
         ▼
Frontend: Updates audioStore
         │
         ▼
UI: Shows new file in playlist
```

### Example 2: DJ Mixing Session

```
User loads Track A → DJControls component
         │
         ▼
File → AudioEngine.loadTrack('A', audioBuffer)
         │
         ▼
Tone.Player created with effects chain:
PitchShift → EQ3 → Distortion → Delay → Reverb
         │
         ▼
Connected to Crossfader input A
         │
         ▼
User adjusts crossfader slider
         │
         ▼
setCrossfade(value) → Crossfader.fade.value = value/100
         │
         ▼
Real-time mixing between Deck A and B
         │
         ▼
User clicks "Export Mix"
         │
         ▼
AudioExporter.startRecording(crossfader)
         │
         ▼
Playback continues while recording
         │
         ▼
stopRecording() → Returns Blob
         │
         ▼
exportAsWAV(blob, 'my-mix.wav')
         │
         ▼
Browser downloads WAV file
```

### Example 3: Music Creation

```
User clicks piano key → MusicCreator component
         │
         ▼
handlePianoKey('C4')
         │
         ▼
MusicCreatorEngine.playNote('C4', '8n', 0.8)
         │
         ▼
Tone.PolySynth triggers note with:
• Frequency: 261.63 Hz (C4)
• Duration: 8th note
• Velocity: 0.8
         │
         ▼
Sound processed through effects:
Reverb → Delay → Compressor
         │
         ▼
Audio output to speakers
         │
         │ (if recording)
         ▼
Note data stored: { time, pitch, duration, velocity }
         │
         ▼
User clicks "Save Project"
         │
         ▼
POST /api/projects
{ name, bpm, tracks: [{ notes: [...] }] }
         │
         ▼
MongoDB: Saves to projects collection
         │
         ▼
Can reload and play back later
```

## Security Architecture

```
┌─────────────────────────────────────────┐
│           SECURITY LAYERS               │
└─────────────────────────────────────────┘

1. Authentication
   ├─ JWT Tokens (7 day expiry)
   ├─ bcrypt password hashing (10 rounds)
   └─ Token verification middleware

2. Authorization
   ├─ User can only access own resources
   ├─ userId checked on all queries
   └─ Admin role support (future)

3. Input Validation
   ├─ express-validator for req body
   ├─ File type validation (audio only)
   ├─ File size limits (100MB max)
   └─ MongoDB schema validation

4. HTTP Security
   ├─ Helmet.js security headers
   ├─ CORS restricted to frontend origin
   ├─ Rate limiting (planned)
   └─ HTTPS in production

5. Data Security
   ├─ Passwords never returned in responses
   ├─ Sensitive fields: select: false
   └─ Environment variables for secrets
```

## Deployment Architecture (Future)

```
┌─────────────────────────────────────────────────────────┐
│                   PRODUCTION DEPLOYMENT                  │
└─────────────────────────────────────────────────────────┘

┌──────────────┐       ┌──────────────┐
│   Vercel     │       │   Heroku     │
│   (Web App)  │       │  (Backend)   │
│              │       │              │
│  Next.js     │◄─────►│  Express.js  │
│  Static      │ HTTPS │  API Server  │
│  + SSR       │       │              │
└──────────────┘       └──────┬───────┘
                              │
                              │ Mongoose
                              ▼
                       ┌──────────────┐
                       │ MongoDB      │
                       │ Atlas        │
                       │ (Cloud DB)   │
                       └──────────────┘
                              │
                              │ Store
                              ▼
                       ┌──────────────┐
                       │  AWS S3      │
                       │  (Audio      │
                       │   Files)     │
                       └──────────────┘

┌──────────────┐
│ Expo/EAS     │
│ (Mobile App) │
│              │◄────── API calls to Heroku
└──────────────┘
```

---

**My Personal DJ** - A complete, production-ready audio application with professional architecture!
