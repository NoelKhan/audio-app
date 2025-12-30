import * as Tone from 'tone';

export class AudioEngine {
  private deckA: Tone.Player | null = null;
  private deckB: Tone.Player | null = null;
  private crossfader: Tone.CrossFade;
  private masterGain: Tone.Gain;
  
  // Effects chains for each deck
  private deckAEffects: {
    reverb: Tone.Reverb;
    delay: Tone.FeedbackDelay;
    distortion: Tone.Distortion;
    eq: Tone.EQ3;
    pitchShift: Tone.PitchShift;
  };
  
  private deckBEffects: {
    reverb: Tone.Reverb;
    delay: Tone.FeedbackDelay;
    distortion: Tone.Distortion;
    eq: Tone.EQ3;
    pitchShift: Tone.PitchShift;
  };

  constructor() {
    // Initialize crossfader
    this.crossfader = new Tone.CrossFade(0.5).toDestination();
    this.masterGain = new Tone.Gain(0.8).connect(this.crossfader);

    // Initialize Deck A effects chain
    this.deckAEffects = {
      reverb: new Tone.Reverb({ decay: 2, wet: 0 }),
      delay: new Tone.FeedbackDelay({ delayTime: '8n', feedback: 0.5, wet: 0 }),
      distortion: new Tone.Distortion({ distortion: 0, wet: 0 }),
      eq: new Tone.EQ3({ low: 0, mid: 0, high: 0 }),
      pitchShift: new Tone.PitchShift({ pitch: 0 })
    };

    // Initialize Deck B effects chain
    this.deckBEffects = {
      reverb: new Tone.Reverb({ decay: 2, wet: 0 }),
      delay: new Tone.FeedbackDelay({ delayTime: '8n', feedback: 0.5, wet: 0 }),
      distortion: new Tone.Distortion({ distortion: 0, wet: 0 }),
      eq: new Tone.EQ3({ low: 0, mid: 0, high: 0 }),
      pitchShift: new Tone.PitchShift({ pitch: 0 })
    };
  }

  async loadTrack(deck: 'A' | 'B', audioBuffer: AudioBuffer | string): Promise<void> {
    await Tone.start(); // Ensure audio context is started

    if (deck === 'A') {
      if (this.deckA) {
        this.deckA.dispose();
      }
      this.deckA = new Tone.Player(audioBuffer);
      
      // Chain effects for Deck A
      this.deckA.chain(
        this.deckAEffects.pitchShift,
        this.deckAEffects.eq,
        this.deckAEffects.distortion,
        this.deckAEffects.delay,
        this.deckAEffects.reverb,
        this.crossfader.a
      );
    } else {
      if (this.deckB) {
        this.deckB.dispose();
      }
      this.deckB = new Tone.Player(audioBuffer);
      
      // Chain effects for Deck B
      this.deckB.chain(
        this.deckBEffects.pitchShift,
        this.deckBEffects.eq,
        this.deckBEffects.distortion,
        this.deckBEffects.delay,
        this.deckBEffects.reverb,
        this.crossfader.b
      );
    }
  }

  play(deck?: 'A' | 'B'): void {
    if (!deck || deck === 'A') {
      this.deckA?.start();
    }
    if (!deck || deck === 'B') {
      this.deckB?.start();
    }
  }

  pause(deck?: 'A' | 'B'): void {
    if (!deck || deck === 'A') {
      this.deckA?.stop();
    }
    if (!deck || deck === 'B') {
      this.deckB?.stop();
    }
  }

  setCrossfade(value: number): void {
    // Value from 0-100, convert to 0-1
    this.crossfader.fade.value = value / 100;
  }

  setPitch(deck: 'A' | 'B', semitones: number): void {
    const effects = deck === 'A' ? this.deckAEffects : this.deckBEffects;
    effects.pitchShift.pitch = semitones;
  }

  setTempo(deck: 'A' | 'B', percentage: number): void {
    const player = deck === 'A' ? this.deckA : this.deckB;
    if (player) {
      // Percentage from 50-150, convert to playback rate 0.5-1.5
      player.playbackRate = percentage / 100;
    }
  }

  setReverb(deck: 'A' | 'B', amount: number): void {
    const effects = deck === 'A' ? this.deckAEffects : this.deckBEffects;
    effects.reverb.wet.value = amount / 100;
  }

  setDelay(deck: 'A' | 'B', amount: number): void {
    const effects = deck === 'A' ? this.deckAEffects : this.deckBEffects;
    effects.delay.wet.value = amount / 100;
  }

  setDistortion(deck: 'A' | 'B', amount: number): void {
    const effects = deck === 'A' ? this.deckAEffects : this.deckBEffects;
    // Scale 0-100 to 0-1 distortion amount
    effects.distortion.distortion = amount / 100;
    effects.distortion.wet.value = amount > 0 ? 1 : 0;
  }

  setEQ(deck: 'A' | 'B', band: 'low' | 'mid' | 'high', value: number): void {
    const effects = deck === 'A' ? this.deckAEffects : this.deckBEffects;
    // Value from -12 to +12 dB
    effects.eq[band].value = value;
  }

  setMasterVolume(value: number): void {
    this.masterGain.gain.value = value;
  }

  getDeckState(deck: 'A' | 'B'): { position: number; duration: number; isPlaying: boolean } {
    const player = deck === 'A' ? this.deckA : this.deckB;
    if (!player) {
      return { position: 0, duration: 0, isPlaying: false };
    }
    
    return {
      position: Tone.Transport.seconds,
      duration: player.buffer.duration,
      isPlaying: player.state === 'started'
    };
  }

  dispose(): void {
    this.deckA?.dispose();
    this.deckB?.dispose();
    this.crossfader.dispose();
    Object.values(this.deckAEffects).forEach(effect => effect.dispose());
    Object.values(this.deckBEffects).forEach(effect => effect.dispose());
  }
}

// Singleton instance
let audioEngineInstance: AudioEngine | null = null;

export const getAudioEngine = (): AudioEngine => {
  if (!audioEngineInstance) {
    audioEngineInstance = new AudioEngine();
  }
  return audioEngineInstance;
};
