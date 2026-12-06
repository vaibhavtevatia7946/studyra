// Live procedural Web Audio API soundscapes from filtered noise

export type BuiltinSoundId = 'rain' | 'forest' | 'stream' | 'fire' | 'waves' | 'wind' | 'night' | 'brown' | 'space';
export type SoundId = BuiltinSoundId | string;

class SoundscapeEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes: AudioNode[] = [];
  private crackleTimer: number | null = null;
  private customAudio: HTMLAudioElement | null = null;
  private playing: SoundId | null = null;
  private volume = 0.5;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume * 0.45;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext, type: 'pink' | 'brown' | 'white', seconds = 4): AudioBuffer {
    const length = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      if (type === 'white') {
        for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
      } else if (type === 'pink') {
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
          b6 = white * 0.115926;
        }
      } else {
        let last = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          last = (last + 0.02 * white) / 1.02;
          data[i] = last * 3.2;
        }
      }
    }
    return buffer;
  }

  public stop(): void {
    if (this.crackleTimer !== null) {
      window.clearInterval(this.crackleTimer);
      this.crackleTimer = null;
    }
    if (this.customAudio) {
      this.customAudio.pause();
      this.customAudio.src = '';
      this.customAudio = null;
    }
    for (const node of this.activeNodes) {
      try {
        if ('stop' in node && typeof (node as AudioScheduledSourceNode).stop === 'function') {
          (node as AudioScheduledSourceNode).stop();
        }
        node.disconnect();
      } catch {
        // ignore stopped nodes
      }
    }
    this.activeNodes = [];
    this.playing = null;
  }

  public play(id: SoundId): SoundId | null {
    if (this.playing === id) {
      this.stop();
      return null;
    }
    this.stop();
    const ctx = this.ensureContext();
    if (!this.masterGain) return null;

    const src = ctx.createBufferSource();
    src.loop = true;

    if (id === 'rain') {
      src.buffer = this.createNoiseBuffer(ctx, 'pink', 5);
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 320;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2800;
      src.connect(hp);
      hp.connect(lp);
      lp.connect(this.masterGain);
      src.start();
      this.activeNodes.push(src, hp, lp);
    } else if (id === 'forest') {
      src.buffer = this.createNoiseBuffer(ctx, 'pink', 6);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 520;
      bp.Q.value = 0.7;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.12;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 180;
      lfo.connect(lfoGain);
      lfoGain.connect(bp.frequency);
      src.connect(bp);
      bp.connect(this.masterGain);
      src.start();
      lfo.start();
      this.activeNodes.push(src, bp, lfo, lfoGain);
    } else if (id === 'stream') {
      src.buffer = this.createNoiseBuffer(ctx, 'brown', 5);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 950;
      bp.Q.value = 0.55;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.35;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 240;
      lfo.connect(lfoGain);
      lfoGain.connect(bp.frequency);
      src.connect(bp);
      bp.connect(this.masterGain);
      src.start();
      lfo.start();
      this.activeNodes.push(src, bp, lfo, lfoGain);
    } else if (id === 'waves') {
      src.buffer = this.createNoiseBuffer(ctx, 'pink', 6);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 540;
      const swellGain = ctx.createGain();
      swellGain.gain.value = 0.55;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.1;
      const lfoAmp = ctx.createGain();
      lfoAmp.gain.value = 0.42;
      const lfoFreq = ctx.createGain();
      lfoFreq.gain.value = 320;
      lfo.connect(lfoAmp);
      lfoAmp.connect(swellGain.gain);
      lfo.connect(lfoFreq);
      lfoFreq.connect(lp.frequency);
      src.connect(lp);
      lp.connect(swellGain);
      swellGain.connect(this.masterGain);
      src.start();
      lfo.start();
      this.activeNodes.push(src, lp, swellGain, lfo, lfoAmp, lfoFreq);
    } else if (id === 'wind') {
      src.buffer = this.createNoiseBuffer(ctx, 'pink', 6);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 360;
      bp.Q.value = 1.6;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.14;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 190;
      lfo.connect(lfoGain);
      lfoGain.connect(bp.frequency);
      src.connect(bp);
      bp.connect(this.masterGain);
      src.start();
      lfo.start();
      this.activeNodes.push(src, bp, lfo, lfoGain);
    } else if (id === 'night') {
      src.buffer = this.createNoiseBuffer(ctx, 'brown', 5);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 260;
      src.connect(lp);
      lp.connect(this.masterGain);
      src.start();
      this.activeNodes.push(src, lp);

      this.crackleTimer = window.setInterval(() => {
        if (!this.ctx || !this.masterGain || Math.random() > 0.5) return;
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = 4150 + Math.random() * 450;
        const env = this.ctx.createGain();
        const t = this.ctx.currentTime;
        env.gain.setValueAtTime(0.0001, t);
        env.gain.exponentialRampToValueAtTime(0.035, t + 0.02);
        env.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
        osc.connect(env);
        env.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.1);
      }, 360);
    } else if (id === 'space') {
      // Cosmic organ pad: warm detuned fifths + slow swell + sub bass
      const padGain = ctx.createGain();
      padGain.gain.value = 0.16;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 620;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.08;
      const lfoFilter = ctx.createGain();
      lfoFilter.gain.value = 260;
      lfo.connect(lfoFilter);
      lfoFilter.connect(lp.frequency);
      lp.connect(padGain);
      padGain.connect(this.masterGain);

      const freqs = [55, 110, 164.81, 220, 246.94, 329.63]; // A1, A2, E3, A3, B3, E4
      const oscs: AudioNode[] = [];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.value = f + (idx % 3 - 1) * 0.35;
        const g = ctx.createGain();
        g.gain.value = idx === 0 ? 0.35 : 0.16;
        osc.connect(g);
        g.connect(lp);
        osc.start();
        oscs.push(osc, g);
      });
      lfo.start();
      src.buffer = this.createNoiseBuffer(ctx, 'brown', 4);
      const noiseGain = ctx.createGain();
      noiseGain.gain.value = 0.08;
      src.connect(noiseGain);
      noiseGain.connect(lp);
      src.start();
      this.activeNodes.push(src, noiseGain, lp, padGain, lfo, lfoFilter, ...oscs);
    } else if (id === 'brown') {
      src.buffer = this.createNoiseBuffer(ctx, 'brown', 6);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 240;
      src.connect(lp);
      lp.connect(this.masterGain);
      src.start();
      this.activeNodes.push(src, lp);
    } else {
      src.buffer = this.createNoiseBuffer(ctx, 'brown', 5);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 340;
      src.connect(lp);
      lp.connect(this.masterGain);
      src.start();
      this.activeNodes.push(src, lp);

      this.crackleTimer = window.setInterval(() => {
        if (!this.ctx || !this.masterGain || Math.random() > 0.45) return;
        const pop = this.ctx.createBufferSource();
        pop.buffer = this.createNoiseBuffer(this.ctx, 'white', 0.04);
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1800 + Math.random() * 2400;
        bp.Q.value = 3;
        const env = this.ctx.createGain();
        const now = this.ctx.currentTime;
        env.gain.setValueAtTime(0.001, now);
        env.gain.exponentialRampToValueAtTime(0.18 + Math.random() * 0.2, now + 0.004);
        env.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
        pop.connect(bp);
        bp.connect(env);
        env.connect(this.masterGain);
        pop.start();
      }, 220);
    }

    this.playing = id;
    return id;
  }

  public playCustom(id: string, objectUrl: string): SoundId | null {
    if (this.playing === id) {
      this.stop();
      return null;
    }
    this.stop();
    const audio = new Audio(objectUrl);
    audio.loop = true;
    audio.volume = this.volume;
    void audio.play().catch(() => {});
    this.customAudio = audio;
    this.playing = id;
    return id;
  }

  public setVolume(v: number): void {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.customAudio) {
      this.customAudio.volume = this.volume;
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.45, this.ctx.currentTime, 0.04);
    }
  }

  public getPlaying(): SoundId | null {
    return this.playing;
  }

  public getVolume(): number {
    return this.volume;
  }
}

export const soundEngine = new SoundscapeEngine();
