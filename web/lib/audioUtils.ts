// Audio utility functions

export const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

export const formatMilliseconds = (ms: number): string => {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

export const calculatePitchShift = (semitones: number): number => {
  return Math.pow(2, semitones / 12);
};

export const dbToGain = (db: number): number => {
  return Math.pow(10, db / 20);
};

export const gainToDb = (gain: number): number => {
  return 20 * Math.log10(gain);
};

export const percentToGain = (percent: number): number => {
  return percent / 100;
};

export const clamp = (value: number, min: number, max: number): number => {
  return Math.min(Math.max(value, min), max);
};

export const mapRange = (value: number, inMin: number, inMax: number, outMin: number, outMax: number): number => {
  return ((value - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin;
};

// Audio file validation
export const SUPPORTED_AUDIO_FORMATS = [
  'audio/mpeg', // MP3
  'audio/wav', // WAV
  'audio/ogg', // OGG
  'audio/flac', // FLAC
  'audio/aac', // AAC
  'audio/mp4', // M4A
  'audio/webm', // WebM
];

export const isValidAudioFile = (file: File): boolean => {
  return SUPPORTED_AUDIO_FORMATS.includes(file.type) || /\.(mp3|wav|ogg|flac|aac|m4a|webm)$/i.test(file.name);
};

export const getFileExtension = (filename: string): string => {
  return filename.slice(((filename.lastIndexOf('.') - 1) >>> 0) + 2);
};

export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// Musical note utilities
export const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export const noteToFrequency = (note: string, octave: number): number => {
  const noteIndex = NOTES.indexOf(note);
  if (noteIndex === -1) return 440; // Default to A4

  // A4 = 440Hz is MIDI note 69
  const midiNote = (octave + 1) * 12 + noteIndex;
  return 440 * Math.pow(2, (midiNote - 69) / 12);
};

export const frequencyToNote = (frequency: number): { note: string; octave: number } => {
  const midiNote = Math.round(12 * Math.log2(frequency / 440) + 69);
  const octave = Math.floor(midiNote / 12) - 1;
  const noteIndex = midiNote % 12;
  return { note: NOTES[noteIndex], octave };
};

// BPM utilities
export const bpmToMs = (bpm: number): number => {
  return (60 / bpm) * 1000;
};

export const msToBpm = (ms: number): number => {
  return 60000 / ms;
};

/**
 * Repeatable pseudo-random value in [0, 1) for index `i`, so decorative visualizer bars
 * render the same on the server and the client (Math.random() in render breaks hydration).
 */
export function noise(i: number, seed = 0): number {
  const x = Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453;
  return x - Math.floor(x);
}
