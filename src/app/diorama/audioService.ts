// Web Audio API Synthesizer - Zero external audio file dependencies
class AudioService {
  private ctx: AudioContext | null = null;
  private isMuted = false;
  private isLofiPlaying = false;
  private isRainPlaying = false;
  private currentChannel: 1 | 2 | 3 = 1;

  private rainSource: AudioBufferSourceNode | null = null;
  private rainGain: GainNode | null = null;

  private lofiInterval: number | null = null;
  private masterGain: GainNode | null = null;

  private initCtx() {
    if (!this.ctx) {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioContextClass();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.8;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.8, this.ctx.currentTime, 0.05);
    }
    return this.isMuted;
  }

  public getMuted() {
    return this.isMuted;
  }

  public getLofiPlaying() {
    return this.isLofiPlaying;
  }

  public getRainPlaying() {
    return this.isRainPlaying;
  }

  public getChannel() {
    return this.currentChannel;
  }

  // --- LO-FI CHORD SYNTHESIZER (3 CHANNELS) ---
  public setChannel(channel: 1 | 2 | 3) {
    this.currentChannel = channel;
    if (this.isLofiPlaying) {
      this.startLofiLoop();
    }
  }

  public toggleLofi(forceState?: boolean): boolean {
    this.initCtx();
    const target = forceState !== undefined ? forceState : !this.isLofiPlaying;
    if (target === this.isLofiPlaying) return this.isLofiPlaying;

    this.isLofiPlaying = target;
    if (this.isLofiPlaying) {
      this.startLofiLoop();
    } else {
      this.stopLofiLoop();
    }
    return this.isLofiPlaying;
  }

  private startLofiLoop() {
    if (this.lofiInterval) clearInterval(this.lofiInterval);

    // Channel 1: Morning Brew (Cmaj7 -> Am7 -> Dm7 -> G7)
    const ch1 = [
      [261.63, 329.63, 392.0, 493.88],
      [220.0, 261.63, 329.63, 392.0],
      [293.66, 349.23, 440.0, 523.25],
      [196.0, 246.94, 293.66, 349.23],
    ];

    // Channel 2: Rainy Midnight (Em7 -> Bm7 -> Cmaj7 -> D7)
    const ch2 = [
      [164.81, 196.0, 246.94, 293.66, 392.0],
      [123.47, 146.83, 185.0, 220.0, 293.66],
      [130.81, 164.81, 196.0, 246.94, 329.63],
      [146.83, 185.0, 220.0, 261.63, 370.0],
    ];

    // Channel 3: Sunset Chill (Fmaj7 -> G -> Em7 -> Am7)
    const ch3 = [
      [174.61, 220.0, 261.63, 329.63],
      [196.0, 246.94, 293.66, 392.0],
      [164.81, 196.0, 246.94, 329.63],
      [220.0, 261.63, 329.63, 392.0],
    ];

    const currentProgression =
      this.currentChannel === 1 ? ch1 : this.currentChannel === 2 ? ch2 : ch3;

    let step = 0;
    const playCurrentChord = () => {
      if (!this.isLofiPlaying || !this.ctx || !this.masterGain) return;
      const current = currentProgression[step % currentProgression.length];
      step++;

      const now = this.ctx.currentTime;
      const isSynth = this.currentChannel === 3;
      const isNight = this.currentChannel === 2;

      current.forEach((freq, i) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = isSynth ? "sawtooth" : "triangle";
        osc.frequency.setValueAtTime(freq, now + i * 0.05);

        filter.type = "lowpass";
        filter.frequency.setValueAtTime(isSynth ? 1200 : isNight ? 650 : 900, now);
        filter.Q.setValueAtTime(1.5, now);

        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(isSynth ? 0.05 : 0.08, now + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + (isNight ? 3.4 : 2.8));

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        osc.start(now + i * 0.04);
        osc.stop(now + (isNight ? 3.5 : 3.0));
      });
    };

    playCurrentChord();
    this.lofiInterval = window.setInterval(
      playCurrentChord,
      this.currentChannel === 2 ? 3400 : 2800
    );
  }

  private stopLofiLoop() {
    if (this.lofiInterval) {
      clearInterval(this.lofiInterval);
      this.lofiInterval = null;
    }
  }

  // --- RAIN AMBIENCE SYNTHESIZER ---
  public toggleRain(forceState?: boolean): boolean {
    this.initCtx();
    const target = forceState !== undefined ? forceState : !this.isRainPlaying;
    if (target === this.isRainPlaying) return this.isRainPlaying;

    this.isRainPlaying = target;
    if (this.isRainPlaying) {
      this.startRainAudio();
    } else {
      this.stopRainAudio();
    }
    return this.isRainPlaying;
  }

  private startRainAudio() {
    if (!this.ctx || !this.masterGain) return;
    this.stopRainAudio();

    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      data[i] = lastOut * 3.5;
    }

    this.rainSource = this.ctx.createBufferSource();
    this.rainSource.buffer = buffer;
    this.rainSource.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 850;

    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.setValueAtTime(0.01, this.ctx.currentTime);
    this.rainGain.gain.linearRampToValueAtTime(0.25, this.ctx.currentTime + 1.2);

    this.rainSource.connect(filter);
    filter.connect(this.rainGain);
    this.rainGain.connect(this.masterGain);

    this.rainSource.start();
  }

  private stopRainAudio() {
    if (this.rainGain && this.ctx) {
      this.rainGain.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 0.6);
      setTimeout(() => {
        try {
          this.rainSource?.stop();
          this.rainSource?.disconnect();
          this.rainSource = null;
        } catch {}
      }, 700);
    } else if (this.rainSource) {
      try {
        this.rainSource.stop();
        this.rainSource.disconnect();
      } catch {}
      this.rainSource = null;
    }
  }

  // --- SOUND EFFECTS ---
  public playKeyboardClick() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    const freq = 1800 + (Math.random() - 0.5) * 600;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(300, now + 0.03);

    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.04);
  }

  public playChime() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx || !this.masterGain) return;

    const notes = [523.25, 659.25, 783.99, 1046.5];
    const now = this.ctx.currentTime;
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);

      gain.gain.setValueAtTime(0, now + idx * 0.08);
      gain.gain.linearRampToValueAtTime(0.12, now + idx * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.8);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.85);
    });
  }

  public playPop() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(350, now);
    osc.frequency.exponentialRampToValueAtTime(800, now + 0.08);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playGuitarStrum() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx || !this.masterGain) return;

    const freqs = [164.81, 246.94, 293.66, 392.0, 739.99];
    const now = this.ctx.currentTime;

    freqs.forEach((f, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(f, now + i * 0.035);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1400, now + i * 0.035);
      filter.frequency.exponentialRampToValueAtTime(350, now + i * 0.035 + 1.6);

      gain.gain.setValueAtTime(0.001, now + i * 0.035);
      gain.gain.linearRampToValueAtTime(0.09, now + i * 0.035 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.035 + 1.8);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now + i * 0.035);
      osc.stop(now + i * 0.035 + 1.9);
    });
  }

  public playGamingBeep() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const melody = [330, 392, 659, 523, 587, 784];
    melody.forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "square";
      osc.frequency.setValueAtTime(freq, now + i * 0.08);

      gain.gain.setValueAtTime(0.06, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.07);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.075);
    });
  }

  public playSizzle() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx || !this.masterGain) return;

    const bufferSize = this.ctx.sampleRate * 1.2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.4;
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 3200;
    filter.Q.value = 2.0;

    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.15, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.1);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    src.start(now);
    src.stop(now + 1.2);
  }

  public playCatMeow() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(460, now);
    osc.frequency.exponentialRampToValueAtTime(740, now + 0.22);
    osc.frequency.exponentialRampToValueAtTime(380, now + 0.55);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.6);
  }

  // --- NEW SOUNDS: Camera shutter, star wish, watering, cat munch, 8-bit game ---
  public playCameraShutter() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    // Click 1 (mirror up)
    const osc1 = this.ctx.createOscillator();
    const g1 = this.ctx.createGain();
    osc1.type = "square";
    osc1.frequency.setValueAtTime(1200, now);
    osc1.frequency.exponentialRampToValueAtTime(100, now + 0.04);
    g1.gain.setValueAtTime(0.12, now);
    g1.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    osc1.connect(g1);
    g1.connect(this.masterGain);
    osc1.start(now);
    osc1.stop(now + 0.05);

    // Click 2 (shutter release + film wind)
    const osc2 = this.ctx.createOscillator();
    const g2 = this.ctx.createGain();
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(800, now + 0.09);
    osc2.frequency.exponentialRampToValueAtTime(200, now + 0.16);
    g2.gain.setValueAtTime(0.1, now + 0.09);
    g2.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc2.connect(g2);
    g2.connect(this.masterGain);
    osc2.start(now + 0.09);
    osc2.stop(now + 0.17);
  }

  public playStarWish() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx || !this.masterGain) return;

    const notes = [659.25, 830.61, 987.77, 1318.51, 1567.98, 2093.0];
    const now = this.ctx.currentTime;
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.06);

      gain.gain.setValueAtTime(0.001, now + idx * 0.06);
      gain.gain.linearRampToValueAtTime(0.09, now + idx * 0.06 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.06 + 0.9);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.95);
    });
  }

  public playWaterPour() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    for (let i = 0; i < 4; i++) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      const f = 700 + Math.random() * 400;
      osc.frequency.setValueAtTime(f, now + i * 0.12);
      osc.frequency.exponentialRampToValueAtTime(1200, now + i * 0.12 + 0.08);

      gain.gain.setValueAtTime(0.08, now + i * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.09);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now + i * 0.12);
      osc.stop(now + i * 0.12 + 0.1);
    }
  }

  public playCatCrunch() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(900 + Math.random() * 200, now + i * 0.14);
      osc.frequency.exponentialRampToValueAtTime(300, now + i * 0.14 + 0.05);

      gain.gain.setValueAtTime(0.06, now + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.05);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now + i * 0.14);
      osc.stop(now + i * 0.14 + 0.06);
    }
  }

  public play8bitJump() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "square";
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.12);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.13);
  }

  public play8bitScore() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "square";
    osc.frequency.setValueAtTime(987.77, now);
    osc.frequency.setValueAtTime(1318.51, now + 0.08);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.3);
  }
}

export const audioService = new AudioService();
