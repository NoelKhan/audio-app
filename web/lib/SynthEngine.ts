import * as Tone from 'tone';

// Audio App Mastery: Advanced Tone.js Wrapper
// Concepts: Polyphony, Signal Chain, Effects Bus

export class SynthEngine {
  private synth: Tone.PolySynth;
  private filter: Tone.Filter;
  private reverb: Tone.Reverb;
  private delay: Tone.FeedbackDelay;
  private limiter: Tone.Limiter;
  private isInitialized: boolean = false;

  constructor() {
    // 1. Signal Chain Initialization
    this.limiter = new Tone.Limiter(-1); // Safety limiter
    this.reverb = new Tone.Reverb({ decay: 2, wet: 0.3 });
    this.delay = new Tone.FeedbackDelay({ delayTime: "8n", feedback: 0.4, wet: 0.2 });
    this.filter = new Tone.Filter({ frequency: 2000, type: "lowpass", rolloff: -24 });
    
    // 2. Polyphonic Synthesizer
    this.synth = new Tone.PolySynth(Tone.Synth, {
      oscillator: {
        type: "sawtooth"
      },
      envelope: {
        attack: 0.01,
        decay: 0.1,
        sustain: 0.5,
        release: 1
      }
    });

    // 3. Connect Graph
    // Synth -> Filter -> Delay -> Reverb -> Limiter -> Master
    this.synth.chain(this.filter, this.delay, this.reverb, this.limiter, Tone.Destination);
  }

  public async initialize() {
    if (!this.isInitialized) {
      await Tone.start();
      this.isInitialized = true;
      console.log("[SynthEngine] Audio Context Started");
    }
  }

  public triggerAttack(note: string, velocity: number = 1) {
    if (!this.isInitialized) return;
    this.synth.triggerAttack(note, Tone.now(), velocity);
  }

  public triggerRelease(note: string) {
    if (!this.isInitialized) return;
    this.synth.triggerRelease(note);
  }

  public setFilterCutoff(freq: number) {
    this.filter.frequency.rampTo(freq, 0.1);
  }

  public setEffectMix(reverbWet: number, delayWet: number) {
    this.reverb.wet.value = reverbWet;
    this.delay.wet.value = delayWet;
  }

  public playChord(notes: string[], duration: string) {
    this.initialize();
    this.synth.triggerAttackRelease(notes, duration);
  }
}

export const synthEngine = new SynthEngine();
