# Audio Studio Web App

A professional web-based audio application with media player, DJ controls, and music creation tools built with Next.js and TypeScript.

## Features

### 🎵 Media Player Mode

- Drag & drop audio file upload
- Play, pause, skip controls
- Volume control
- Progress bar with seek functionality
- Playlist management
- Auto-play next track
- Responsive UI with gradient themes

### 🎧 DJ Mode

- **Dual Deck System**: Load separate tracks to Deck A and Deck B
- **Crossfader**: Smoothly blend between two tracks
- **Pitch Control**: Adjust pitch ±12 semitones
- **Tempo Control**: Change BPM from 50% to 150%
- **Effects**: 
  - Reverb
  - Delay
  - Distortion
- **3-Band EQ**: Low, Mid, and High frequency control (±12dB)
- **Non-destructive editing**: All changes work on copies

### 🎹 Music Creator Mode

- **Virtual Piano**: Full keyboard with octave selection
- **Drum Pads**: 16-pad grid for percussion
- **Step Sequencer**: 16-step pattern sequencer with 4 tracks
- **Synthesizer**: 
  - Multiple waveforms (Sine, Square, Sawtooth, Triangle)
  - ADSR envelope controls
  - Filter cutoff and resonance
- **Recording**: Record your creations
- **Export**: Save projects and export audio

## Tech Stack

- **Framework**: Next.js 14
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Audio Libraries**: 
  - Tone.js (for synthesis and effects)
  - Howler.js (for playback)
  - WaveSurfer.js (for visualization)
- **Icons**: Lucide React
- **State Management**: Zustand

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

## Usage

1. **Upload Audio Files**: Click the upload area or drag & drop audio files
2. **Switch Modes**: Use the header buttons to switch between Player, DJ, and Creator modes
3. **Player Mode**: Play your uploaded tracks with standard controls
4. **DJ Mode**: Load tracks to both decks and mix them using the crossfader and effects
5. **Creator Mode**: Make your own music with virtual instruments and export

## Project Structure

```
web/
├── app/
│   ├── globals.css       # Global styles
│   ├── layout.tsx        # Root layout
│   └── page.tsx          # Main page with mode switching
├── components/
│   ├── Sidebar.tsx       # Navigation sidebar
│   ├── MediaPlayer.tsx   # Audio player component
│   ├── DJControls.tsx    # DJ mixing interface
│   └── MusicCreator.tsx  # Music creation tools
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── next.config.js
```

## Keyboard Shortcuts (Coming Soon)

- `Space`: Play/Pause
- `→`: Next track
- `←`: Previous track
- `A-Z`: Play piano notes

## Browser Support

Works best in modern browsers with Web Audio API support:

- Chrome/Edge 90+
- Firefox 85+
- Safari 14+

## Future Enhancements

- [ ] Waveform visualization
- [ ] MIDI controller support
- [ ] Cloud storage integration
- [ ] Collaborative sessions
- [ ] More effects and instruments
- [ ] Audio file format conversion
- [ ] Looping and cue points
- [ ] Sample library

## License

MIT

## Author

Noel Khan
