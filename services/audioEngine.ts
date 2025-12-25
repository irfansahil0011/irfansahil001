
import { AudioConfig } from '../types';

export class AudioEngine {
  private context: AudioContext | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private gainNode: GainNode | null = null;
  private highShelf: BiquadFilterNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private analyser: AnalyserNode | null = null;
  private stream: MediaStream | null = null;

  async start(): Promise<void> {
    this.context = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 48000 });
    this.stream = await navigator.mediaDevices.getUserMedia({ 
      audio: {
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
        channelCount: 1
      } 
    });

    this.source = this.context.createMediaStreamSource(this.stream);
    this.gainNode = this.context.createGain();
    this.highShelf = this.context.createBiquadFilter();
    this.compressor = this.context.createDynamicsCompressor();
    this.analyser = this.context.createAnalyser();

    // High Shelf for "Sharpness" - focusing on the "karakk" clarity band
    this.highShelf.type = 'highshelf';
    this.highShelf.frequency.value = 4500;
    
    // Compressor for "Crispness" - aggressive to maintain detail at high volumes
    this.compressor.threshold.value = -18;
    this.compressor.knee.value = 12;
    this.compressor.ratio.value = 5;
    this.compressor.attack.value = 0.003;
    this.compressor.release.value = 0.08;

    this.analyser.fftSize = 256;

    // Chain: Source -> Sharpness EQ -> Compressor -> Gain (2000 Max) -> Visualizer -> Out
    this.source
      .connect(this.highShelf)
      .connect(this.compressor)
      .connect(this.gainNode)
      .connect(this.analyser)
      .connect(this.context.destination);
  }

  updateConfig(config: AudioConfig) {
    if (!this.gainNode || !this.highShelf || !this.compressor || !this.context) return;

    // Gain: Map 0-2000 to 0.0 - 20.0 multiplier
    const rawGain = config.gain / 100;
    this.gainNode.gain.setTargetAtTime(rawGain, this.context.currentTime, 0.02);

    // Sharpness: Up to 24dB boost for that piercing "karakk" sound
    const shelfGain = (config.sharpness / 100) * 24;
    this.highShelf.gain.setTargetAtTime(shelfGain, this.context.currentTime, 0.02);

    // Crispness: High compression for radio-clear vocals
    const compThreshold = -12 - (config.crispness / 100) * 48; // -12 to -60
    const compRatio = 1.5 + (config.crispness / 100) * 18.5; // 1.5:1 to 20:1
    this.compressor.threshold.setTargetAtTime(compThreshold, this.context.currentTime, 0.02);
    this.compressor.ratio.setTargetAtTime(compRatio, this.context.currentTime, 0.02);
  }

  getAnalyser() {
    return this.analyser;
  }

  stop() {
    this.stream?.getTracks().forEach(track => track.stop());
    this.context?.close();
    this.source = null;
    this.context = null;
  }
}

export const audioEngine = new AudioEngine();
