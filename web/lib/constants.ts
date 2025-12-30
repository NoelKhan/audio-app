export const DRUM_SOUNDS = {
  kick: {
    name: 'Kick',
    frequency: 60,
    decay: 0.5,
  },
  snare: {
    name: 'Snare',
    frequency: 200,
    decay: 0.2,
  },
  hihat: {
    name: 'Hi-Hat',
    frequency: 8000,
    decay: 0.1,
  },
  clap: {
    name: 'Clap',
    frequency: 1000,
    decay: 0.15,
  },
  tom1: {
    name: 'Tom 1',
    frequency: 180,
    decay: 0.3,
  },
  tom2: {
    name: 'Tom 2',
    frequency: 120,
    decay: 0.3,
  },
  crash: {
    name: 'Crash',
    frequency: 6000,
    decay: 1.0,
  },
  ride: {
    name: 'Ride',
    frequency: 5000,
    decay: 0.8,
  },
}

export const SYNTH_PRESETS = {
  lead: {
    waveform: 'sawtooth',
    attack: 0.01,
    decay: 0.1,
    sustain: 0.7,
    release: 0.2,
    filterCutoff: 2000,
    resonance: 5,
  },
  pad: {
    waveform: 'sine',
    attack: 0.5,
    decay: 0.2,
    sustain: 0.8,
    release: 1.5,
    filterCutoff: 1000,
    resonance: 2,
  },
  bass: {
    waveform: 'square',
    attack: 0.001,
    decay: 0.1,
    sustain: 0.5,
    release: 0.1,
    filterCutoff: 500,
    resonance: 8,
  },
  pluck: {
    waveform: 'triangle',
    attack: 0.001,
    decay: 0.3,
    sustain: 0.0,
    release: 0.3,
    filterCutoff: 3000,
    resonance: 3,
  },
}

export const EFFECTS_PRESETS = {
  clean: {
    reverb: 0,
    delay: 0,
    distortion: 0,
    lowEQ: 0,
    midEQ: 0,
    highEQ: 0,
  },
  club: {
    reverb: 30,
    delay: 0,
    distortion: 0,
    lowEQ: 3,
    midEQ: 0,
    highEQ: 2,
  },
  vintage: {
    reverb: 40,
    delay: 25,
    distortion: 15,
    lowEQ: 2,
    midEQ: -2,
    highEQ: -3,
  },
  space: {
    reverb: 70,
    delay: 50,
    distortion: 0,
    lowEQ: -2,
    midEQ: 0,
    highEQ: 3,
  },
  heavy: {
    reverb: 20,
    delay: 10,
    distortion: 60,
    lowEQ: 6,
    midEQ: -2,
    highEQ: 4,
  },
}

export const BPM_PRESETS = {
  slow: 80,
  chill: 95,
  house: 128,
  techno: 135,
  dnb: 174,
}

export const KEY_SIGNATURES = [
  'C Major',
  'G Major',
  'D Major',
  'A Major',
  'E Major',
  'B Major',
  'F# Major',
  'C# Major',
  'F Major',
  'Bb Major',
  'Eb Major',
  'Ab Major',
  'Db Major',
  'Gb Major',
  'Cb Major',
]
