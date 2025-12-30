import * as Tone from 'tone';
import { Recorder } from 'tone';

export class AudioExporter {
  private recorder: Recorder | null = null;
  private recordedChunks: Blob[] = [];

  async startRecording(source: Tone.ToneAudioNode): Promise<void> {
    await Tone.start();
    
    this.recorder = new Recorder();
    source.connect(this.recorder);
    
    await this.recorder.start();
  }

  async stopRecording(): Promise<Blob> {
    if (!this.recorder) {
      throw new Error('No active recording');
    }

    const recording = await this.recorder.stop();
    this.recorder.dispose();
    this.recorder = null;

    return recording;
  }

  async exportAsWAV(blob: Blob, filename: string = 'my-personal-dj-export.wav'): Promise<void> {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  async exportAsMP3(audioBuffer: AudioBuffer, filename: string = 'my-personal-dj-export.mp3'): Promise<void> {
    // Note: MP3 encoding requires additional library like lamejs
    // This is a placeholder that exports as WAV
    // For production, integrate @breezystack/lamejs or similar
    console.warn('MP3 export requires lamejs library. Exporting as WAV instead.');
    
    const wavBlob = await this.audioBufferToWav(audioBuffer);
    await this.exportAsWAV(wavBlob, filename.replace('.mp3', '.wav'));
  }

  private async audioBufferToWav(audioBuffer: AudioBuffer): Promise<Blob> {
    const numberOfChannels = audioBuffer.numberOfChannels;
    const length = audioBuffer.length * numberOfChannels * 2;
    const buffer = new ArrayBuffer(44 + length);
    const view = new DataView(buffer);
    const channels: Float32Array[] = [];
    let offset = 0;
    let pos = 0;

    // Write WAV header
    const setUint16 = (data: number) => {
      view.setUint16(pos, data, true);
      pos += 2;
    };

    const setUint32 = (data: number) => {
      view.setUint32(pos, data, true);
      pos += 4;
    };

    // "RIFF" chunk descriptor
    setUint32(0x46464952);
    setUint32(length + 36);
    setUint32(0x45564157);

    // "fmt " sub-chunk
    setUint32(0x20746d66);
    setUint32(16);
    setUint16(1);
    setUint16(numberOfChannels);
    setUint32(audioBuffer.sampleRate);
    setUint32(audioBuffer.sampleRate * numberOfChannels * 2);
    setUint16(numberOfChannels * 2);
    setUint16(16);

    // "data" sub-chunk
    setUint32(0x61746164);
    setUint32(length);

    // Write audio data
    for (let i = 0; i < numberOfChannels; i++) {
      channels.push(audioBuffer.getChannelData(i));
    }

    while (pos < buffer.byteLength) {
      for (let i = 0; i < numberOfChannels; i++) {
        let sample = Math.max(-1, Math.min(1, channels[i][offset]));
        sample = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
        view.setInt16(pos, sample, true);
        pos += 2;
      }
      offset++;
    }

    return new Blob([buffer], { type: 'audio/wav' });
  }

  // Merge multiple audio tracks
  async mergeTracks(tracks: Tone.Player[]): Promise<Tone.Player> {
    const merger = new Tone.Merge(tracks.length);
    const player = new Tone.Player();

    tracks.forEach((track, index) => {
      track.connect(merger, 0, index);
    });

    return player;
  }

  // Apply effects to audio and export
  async exportWithEffects(
    audioBuffer: AudioBuffer,
    effects: {
      reverb?: number;
      delay?: number;
      distortion?: number;
      eq?: { low: number; mid: number; high: number };
    },
    filename: string = 'my-personal-dj-processed.wav'
  ): Promise<void> {
    const player = new Tone.Player(audioBuffer);
    const reverb = new Tone.Reverb({ wet: effects.reverb || 0 });
    const delay = new Tone.FeedbackDelay({ wet: effects.delay || 0 });
    const distortion = new Tone.Distortion({ wet: effects.distortion || 0 });
    const eq = new Tone.EQ3(effects.eq || { low: 0, mid: 0, high: 0 });

    player.chain(eq, distortion, delay, reverb);

    this.recorder = new Recorder();
    reverb.connect(this.recorder);

    await Tone.start();
    await this.recorder.start();
    
    player.start();

    // Wait for playback to complete
    await new Promise(resolve => {
      player.onstop = resolve;
      setTimeout(resolve, audioBuffer.duration * 1000 + 100);
    });

    const blob = await this.stopRecording();
    await this.exportAsWAV(blob, filename);

    // Cleanup
    player.dispose();
    reverb.dispose();
    delay.dispose();
    distortion.dispose();
    eq.dispose();
  }
}

export const createAudioExporter = (): AudioExporter => {
  return new AudioExporter();
};
