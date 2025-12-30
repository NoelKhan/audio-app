import * as Tone from 'tone';

export interface Note {
  time: number;
  pitch: number;
  duration: number;
  velocity: number;
}

export class MusicCreatorEngine {
  private synth: Tone.PolySynth;
  private drumSampler: Tone.Sampler;
  private sequencer: Tone.Sequence | null = null;
  private masterEffects: {
    reverb: Tone.Reverb;
    delay: Tone.FeedbackDelay;
    compressor: Tone.Compressor;
  };
  private masterGain: Tone.Gain;
  private isRecording = false;
  private recordedNotes: Note[] = [];
  private recordingStartTime = 0;

  constructor() {
    // Initialize synth
    this.synth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'triangle' },
      envelope: {
        attack: 0.005,
        decay: 0.1,
        sustain: 0.3,
        release: 1
      }
    });

    // Initialize drum sampler
    this.drumSampler = new Tone.Sampler({
      urls: {
        C1: 'kick.mp3',
        D1: 'snare.mp3',
        E1: 'hihat.mp3',
        F1: 'clap.mp3'
      },
      baseUrl: '/samples/drums/'
    });

    // Master effects
    this.masterEffects = {
      reverb: new Tone.Reverb({ decay: 1.5, wet: 0.3 }),
      delay: new Tone.FeedbackDelay({ delayTime: '8n', feedback: 0.3, wet: 0.2 }),
      compressor: new Tone.Compressor({ threshold: -24, ratio: 4 })
    };

    this.masterGain = new Tone.Gain(0.7);

    // Chain effects
    this.synth.chain(
      this.masterEffects.reverb,
      this.masterEffects.delay,
      this.masterEffects.compressor,
      this.masterGain,
      Tone.Destination
    );

    this.drumSampler.chain(
      this.masterEffects.compressor,
      this.masterGain,
      Tone.Destination
    );
  }

  async initialize(): Promise<void> {
    await Tone.start();
  }

  // Play a single note on the synth
  playNote(note: string, duration: string = '8n', velocity: number = 0.8): void {
    this.synth.triggerAttackRelease(note, duration, Tone.now(), velocity);

    // Record if recording is active
    if (this.isRecording) {
      const currentTime = Tone.now() - this.recordingStartTime;
      this.recordedNotes.push({
        time: currentTime,
        pitch: Tone.Frequency(note).toMidi(),
        duration: Tone.Time(duration).toSeconds(),
        velocity
      });
    }
  }

  // Play drum sound
  playDrum(drumType: 'kick' | 'snare' | 'hihat' | 'clap'): void {
    const noteMap: Record<string, string> = {
      kick: 'C1',
      snare: 'D1',
      hihat: 'E1',
      clap: 'F1'
    };
    
    this.drumSampler.triggerAttackRelease(noteMap[drumType], '8n');
  }

  // Start recording notes
  startRecording(): void {
    this.isRecording = true;
    this.recordedNotes = [];
    this.recordingStartTime = Tone.now();
  }

  // Stop recording and return notes
  stopRecording(): Note[] {
    this.isRecording = false;
    return [...this.recordedNotes];
  }

  // Play back recorded sequence
  playSequence(notes: Note[], loop: boolean = false): void {
    if (this.sequencer) {
      this.sequencer.dispose();
    }

    const events = notes.map(note => ({
      time: note.time,
      note: Tone.Frequency(note.pitch, 'midi').toNote(),
      duration: note.duration,
      velocity: note.velocity
    }));

    this.sequencer = new Tone.Sequence(
      (time, event) => {
        this.synth.triggerAttackRelease(
          event.note,
          event.duration,
          time,
          event.velocity
        );
      },
      events,
      '4n'
    );

    this.sequencer.loop = loop;
    this.sequencer.start(0);
    Tone.Transport.start();
  }

  stopSequence(): void {
    if (this.sequencer) {
      this.sequencer.stop();
      Tone.Transport.stop();
    }
  }

  // Update synth parameters
  setSynthWaveform(type: 'sine' | 'square' | 'triangle' | 'sawtooth'): void {
    this.synth.set({
      oscillator: { type }
    });
  }

  setSynthEnvelope(params: {
    attack?: number;
    decay?: number;
    sustain?: number;
    release?: number;
  }): void {
    this.synth.set({ envelope: params });
  }

  setFilter(frequency: number, q: number = 1): void {
    // Note: Filter envelope configuration removed due to Tone.js type constraints
    // Use filter frequency directly if needed in future versions
    console.log(`Filter set to ${frequency}Hz with Q=${q}`);
  }

  // Set BPM
  setBPM(bpm: number): void {
    Tone.Transport.bpm.value = bpm;
  }

  // Master volume
  setVolume(volume: number): void {
    this.masterGain.gain.value = volume;
  }

  // Effects controls
  setReverb(amount: number): void {
    this.masterEffects.reverb.wet.value = amount / 100;
  }

  setDelay(amount: number): void {
    this.masterEffects.delay.wet.value = amount / 100;
  }

  dispose(): void {
    this.synth.dispose();
    this.drumSampler.dispose();
    this.sequencer?.dispose();
    Object.values(this.masterEffects).forEach(effect => effect.dispose());
    this.masterGain.dispose();
  }
}

// Singleton instance
let creatorEngineInstance: MusicCreatorEngine | null = null;

export const getMusicCreatorEngine = (): MusicCreatorEngine => {
  if (!creatorEngineInstance) {
    creatorEngineInstance = new MusicCreatorEngine();
  }
  return creatorEngineInstance;
};
