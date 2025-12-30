import { create } from 'zustand'

type Track = {
  id: string
  name: string
  artist: string
  duration: number
  url: string
}

type AudioStore = {
  // Playlist
  playlist: Track[]
  currentTrackIndex: number
  isPlaying: boolean
  volume: number
  currentTime: number
  duration: number
  
  // DJ Mode
  deckA: Track | null
  deckB: Track | null
  crossfade: number
  pitch: number
  tempo: number
  reverb: number
  delay: number
  distortion: number
  lowEQ: number
  midEQ: number
  highEQ: number
  
  // Music Creator
  isRecording: boolean
  bpm: number
  selectedOctave: number
  
  // Actions
  setPlaylist: (tracks: Track[]) => void
  addToPlaylist: (track: Track) => void
  setCurrentTrackIndex: (index: number) => void
  setIsPlaying: (playing: boolean) => void
  setVolume: (volume: number) => void
  setCurrentTime: (time: number) => void
  setDuration: (duration: number) => void
  
  setDeckA: (track: Track | null) => void
  setDeckB: (track: Track | null) => void
  setCrossfade: (value: number) => void
  setPitch: (value: number) => void
  setTempo: (value: number) => void
  setReverb: (value: number) => void
  setDelay: (value: number) => void
  setDistortion: (value: number) => void
  setLowEQ: (value: number) => void
  setMidEQ: (value: number) => void
  setHighEQ: (value: number) => void
  
  setIsRecording: (recording: boolean) => void
  setBpm: (bpm: number) => void
  setSelectedOctave: (octave: number) => void
  
  reset: () => void
}

const initialState = {
  playlist: [],
  currentTrackIndex: 0,
  isPlaying: false,
  volume: 80,
  currentTime: 0,
  duration: 0,
  
  deckA: null,
  deckB: null,
  crossfade: 50,
  pitch: 0,
  tempo: 100,
  reverb: 0,
  delay: 0,
  distortion: 0,
  lowEQ: 0,
  midEQ: 0,
  highEQ: 0,
  
  isRecording: false,
  bpm: 120,
  selectedOctave: 4,
}

export const useAudioStore = create<AudioStore>((set) => ({
  ...initialState,
  
  setPlaylist: (tracks) => set({ playlist: tracks }),
  addToPlaylist: (track) => set((state) => ({ playlist: [...state.playlist, track] })),
  setCurrentTrackIndex: (index) => set({ currentTrackIndex: index }),
  setIsPlaying: (playing) => set({ isPlaying: playing }),
  setVolume: (volume) => set({ volume }),
  setCurrentTime: (time) => set({ currentTime: time }),
  setDuration: (duration) => set({ duration }),
  
  setDeckA: (track) => set({ deckA: track }),
  setDeckB: (track) => set({ deckB: track }),
  setCrossfade: (value) => set({ crossfade: value }),
  setPitch: (value) => set({ pitch: value }),
  setTempo: (value) => set({ tempo: value }),
  setReverb: (value) => set({ reverb: value }),
  setDelay: (value) => set({ delay: value }),
  setDistortion: (value) => set({ distortion: value }),
  setLowEQ: (value) => set({ lowEQ: value }),
  setMidEQ: (value) => set({ midEQ: value }),
  setHighEQ: (value) => set({ highEQ: value }),
  
  setIsRecording: (recording) => set({ isRecording: recording }),
  setBpm: (bpm) => set({ bpm }),
  setSelectedOctave: (octave) => set({ selectedOctave: octave }),
  
  reset: () => set(initialState),
}))
