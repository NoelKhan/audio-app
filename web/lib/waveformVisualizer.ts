import WaveSurfer from 'wavesurfer.js';

export class WaveformVisualizer {
  private wavesurfer: WaveSurfer | null = null;
  private container: HTMLElement;

  constructor(container: HTMLElement) {
    this.container = container;
  }

  initialize(options?: {
    waveColor?: string;
    progressColor?: string;
    cursorColor?: string;
    barWidth?: number;
    height?: number;
  }): void {
    if (this.wavesurfer) {
      this.wavesurfer.destroy();
    }

    this.wavesurfer = WaveSurfer.create({
      container: this.container,
      waveColor: options?.waveColor || '#a855f7',
      progressColor: options?.progressColor || '#ec4899',
      cursorColor: options?.cursorColor || '#ffffff',
      barWidth: options?.barWidth || 2,
      height: options?.height || 128,
      normalize: true
    });
  }

  async loadAudio(audioUrl: string): Promise<void> {
    if (!this.wavesurfer) {
      throw new Error('Waveform not initialized');
    }
    await this.wavesurfer.load(audioUrl);
  }

  async loadBlob(blob: Blob): Promise<void> {
    if (!this.wavesurfer) {
      throw new Error('Waveform not initialized');
    }
    await this.wavesurfer.loadBlob(blob);
  }

  play(): void {
    this.wavesurfer?.play();
  }

  pause(): void {
    this.wavesurfer?.pause();
  }

  stop(): void {
    this.wavesurfer?.stop();
  }

  seekTo(progress: number): void {
    this.wavesurfer?.seekTo(progress);
  }

  setVolume(volume: number): void {
    this.wavesurfer?.setVolume(volume);
  }

  getPlaybackRate(): number {
    return this.wavesurfer?.getPlaybackRate() || 1;
  }

  setPlaybackRate(rate: number): void {
    this.wavesurfer?.setPlaybackRate(rate);
  }

  getDuration(): number {
    return this.wavesurfer?.getDuration() || 0;
  }

  getCurrentTime(): number {
    return this.wavesurfer?.getCurrentTime() || 0;
  }

  isPlaying(): boolean {
    return this.wavesurfer?.isPlaying() || false;
  }

  on(event: any, callback: (...args: any[]) => void): void {
    this.wavesurfer?.on(event as any, callback);
  }

  destroy(): void {
    this.wavesurfer?.destroy();
    this.wavesurfer = null;
  }

  // Export waveform as image
  async exportImage(format: 'image/png' | 'image/jpeg' = 'image/png'): Promise<string> {
    if (!this.wavesurfer) {
      throw new Error('Waveform not initialized');
    }
    const images = await this.wavesurfer.exportImage(format, 1, 'dataURL');
    return images[0] || '';
  }

  // Get waveform peaks data
  getPeaks(): Float32Array | number[] {
    return this.wavesurfer?.getDecodedData()?.getChannelData(0) || [];
  }
}

export const createWaveformVisualizer = (container: HTMLElement): WaveformVisualizer => {
  return new WaveformVisualizer(container);
};
