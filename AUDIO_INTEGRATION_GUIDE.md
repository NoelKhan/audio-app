# Audio Processing Integration Guide

## Overview

My Personal DJ now includes comprehensive audio processing capabilities using Tone.js, WaveSurfer.js, and custom audio engines for DJ mixing, music creation, and waveform visualization.

## Core Audio Engines

### 1. AudioEngine (DJ Controls)

Location: `/web/lib/audioEngine.ts`

**Features:**
- Dual deck audio players (Deck A & B)
- Crossfader for mixing between decks
- Per-deck effects chains:
  - Pitch shifting (±12 semitones)
  - Tempo control (50-150%)
  - Reverb, Delay, Distortion
  - 3-band EQ (Low/Mid/High)
- Master volume control

**Usage Example:**

```typescript
import { getAudioEngine } from '@/lib/audioEngine';

const engine = getAudioEngine();

// Load tracks
await engine.loadTrack('A', audioFileOrUrl);
await engine.loadTrack('B', audioFileOrUrl);

// Control playback
engine.play('A');
engine.setCrossfade(50); // 50% mix

// Apply effects
engine.setPitch('A', 2); // +2 semitones
engine.setTempo('B', 120); // 120% speed
engine.setReverb('A', 30); // 30% wet
engine.setEQ('B', 'high', 3); // +3dB high freq
```

### 2. MusicCreatorEngine (Music Creation)

Location: `/web/lib/musicCreatorEngine.ts`

**Features:**
- Polyphonic synthesizer with multiple waveforms
- Drum sampler (kick, snare, hihat, clap)
- Note recording and playback
- MIDI sequence player
- Configurable ADSR envelope
- BPM control
- Master effects (reverb, delay, compression)

**Usage Example:**

```typescript
import { getMusicCreatorEngine } from '@/lib/musicCreatorEngine';

const creator = getMusicCreatorEngine();
await creator.initialize();

// Play notes
creator.playNote('C4', '8n', 0.8);
creator.playDrum('kick');

// Configure synth
creator.setSynthWaveform('sawtooth');
creator.setSynthEnvelope({ attack: 0.01, release: 0.5 });
creator.setBPM(128);

// Record sequence
creator.startRecording();
// ... play notes ...
const notes = creator.stopRecording();
creator.playSequence(notes, true); // loop
```

### 3. WaveformVisualizer

Location: `/web/lib/waveformVisualizer.ts`

**Features:**
- Real-time waveform rendering
- Interactive seek/scrubbing
- Customizable colors and styling
- Playback controls
- Export waveform as image
- Peak data extraction

**Usage Example:**

```typescript
import { createWaveformVisualizer } from '@/lib/waveformVisualizer';

const container = document.getElementById('waveform');
const visualizer = createWaveformVisualizer(container);

visualizer.initialize({
  waveColor: '#a855f7',
  progressColor: '#ec4899',
  height: 128
});

await visualizer.loadAudio('/path/to/audio.mp3');
visualizer.play();

// Event listeners
visualizer.on('ready', () => console.log('Ready!'));
visualizer.on('finish', () => console.log('Finished!'));
```

### 4. AudioExporter

Location: `/web/lib/audioExporter.ts`

**Features:**
- Export audio as WAV/MP3
- Record Tone.js output
- Apply effects during export
- Merge multiple tracks
- Batch processing

**Usage Example:**

```typescript
import { createAudioExporter } from '@/lib/audioExporter';

const exporter = createAudioExporter();

// Record and export
await exporter.startRecording(toneNode);
// ... play audio ...
const blob = await exporter.stopRecording();
await exporter.exportAsWAV(blob, 'my-mix.wav');

// Export with effects
await exporter.exportWithEffects(
  audioBuffer,
  {
    reverb: 0.3,
    delay: 0.2,
    eq: { low: 2, mid: 0, high: -1 }
  },
  'processed-track.wav'
);
```

## Integration Steps

### Step 1: Update DJControls Component

```typescript
// components/DJControls.tsx
import { useEffect, useState } from 'react';
import { getAudioEngine } from '@/lib/audioEngine';

export default function DJControls() {
  const [engine] = useState(() => getAudioEngine());

  const handleFileUpload = async (deck: 'A' | 'B', file: File) => {
    const arrayBuffer = await file.arrayBuffer();
    const audioContext = new AudioContext();
    const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
    await engine.loadTrack(deck, audioBuffer);
  };

  const handleCrossfade = (value: number) => {
    engine.setCrossfade(value);
  };

  // ... rest of component
}
```

### Step 2: Update MusicCreator Component

```typescript
// components/MusicCreator.tsx
import { useEffect, useState } from 'react';
import { getMusicCreatorEngine } from '@/lib/musicCreatorEngine';

export default function MusicCreator() {
  const [creator] = useState(() => getMusicCreatorEngine());

  useEffect(() => {
    creator.initialize();
    return () => creator.dispose();
  }, []);

  const handlePianoKey = (note: string) => {
    creator.playNote(note, '8n');
  };

  const handleDrumPad = (type: 'kick' | 'snare' | 'hihat' | 'clap') => {
    creator.playDrum(type);
  };

  // ... rest of component
}
```

### Step 3: Add Waveform to MediaPlayer

```typescript
// components/MediaPlayer.tsx
import { useEffect, useRef } from 'react';
import { createWaveformVisualizer } from '@/lib/waveformVisualizer';

export default function MediaPlayer() {
  const waveformRef = useRef<HTMLDivElement>(null);
  const visualizerRef = useRef<ReturnType<typeof createWaveformVisualizer>>();

  useEffect(() => {
    if (waveformRef.current) {
      visualizerRef.current = createWaveformVisualizer(waveformRef.current);
      visualizerRef.current.initialize();
    }

    return () => visualizerRef.current?.destroy();
  }, []);

  const loadAudioFile = async (file: File) => {
    const url = URL.createObjectURL(file);
    await visualizerRef.current?.loadAudio(url);
  };

  return (
    <div>
      <div ref={waveformRef} className="w-full h-32" />
      {/* ... rest of component */}
    </div>
  );
}
```

## Backend Integration

### Upload Audio Files

```typescript
// Example: Upload to backend API
const uploadAudio = async (file: File) => {
  const formData = new FormData();
  formData.append('audio', file);
  formData.append('title', file.name);

  const response = await fetch('http://localhost:5000/api/audio/upload', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: formData
  });

  const data = await response.json();
  return data;
};
```

### Save Project

```typescript
const saveProject = async (projectData: any) => {
  const response = await fetch('http://localhost:5000/api/projects', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(projectData)
  });

  return response.json();
};
```

## Performance Optimization

### 1. Lazy Loading

```typescript
// Load Tone.js only when needed
const loadTone = async () => {
  const Tone = await import('tone');
  return Tone;
};
```

### 2. Audio Context Management

```typescript
// Resume audio context on user interaction
document.addEventListener('click', async () => {
  await Tone.start();
}, { once: true });
```

### 3. Memory Management

```typescript
// Dispose unused resources
useEffect(() => {
  return () => {
    engine.dispose();
    creator.dispose();
  };
}, []);
```

## Common Issues & Solutions

### Issue 1: Audio won't play

**Solution:** Ensure Tone.js context is started with user interaction

```typescript
await Tone.start();
```

### Issue 2: Crackling/glitching audio

**Solution:** Increase buffer size or reduce polyphony

```typescript
Tone.setContext(new Tone.Context({ latencyHint: 'playback' }));
```

### Issue 3: High CPU usage

**Solution:** Limit concurrent voices and optimize effect chains

```typescript
synth.maxPolyphony = 16; // Limit voices
```

## Next Steps

1. **Add Real-time Collaboration**: Integrate WebRTC for live jamming
2. **Cloud Storage**: Save projects to backend API
3. **MIDI Support**: Add MIDI controller integration
4. **Advanced Effects**: Implement vocoders, granular synthesis
5. **Sample Library**: Build cloud-based sample browser
6. **Auto-mixing**: AI-powered beat matching and transitions

## Testing

Run the test suite:

```bash
cd web
npm test
```

Test audio engines:

```bash
npm run test:audio
```

## Resources

- [Tone.js Documentation](https://tonejs.github.io/)
- [WaveSurfer.js Guide](https://wavesurfer-js.org/)
- [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
- [My Personal DJ Backend API](/backend/README.md)
