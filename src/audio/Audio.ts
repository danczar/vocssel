type WaveType = 'square' | 'triangle' | 'sawtooth' | 'sine';

export class Audio {
  private _ctx: AudioContext | null = null;

  private _getCtx(): AudioContext {
    if (!this._ctx) {
      this._ctx = new AudioContext();
    }
    if (this._ctx.state === 'suspended') {
      this._ctx.resume();
    }
    return this._ctx;
  }

  /** Play a tone at the given frequency (Hz) for duration (seconds). */
  play(freq: number, duration: number, wave: WaveType = 'square', volume: number = 0.15): void {
    const ctx = this._getCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = wave;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    // Quick ADSR-ish envelope to avoid clicks
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration);
  }

  /** Noise burst for percussion/explosion. */
  noise(duration: number, volume: number = 0.1): void {
    const ctx = this._getCtx();
    const bufferSize = ctx.sampleRate * duration;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    source.connect(gain);
    gain.connect(ctx.destination);
    source.start();
  }

  /** Preset retro sound effects. */
  sfx(name: 'jump' | 'hit' | 'coin' | 'explode' | 'powerup' | 'select'): void {
    switch (name) {
      case 'jump':
        this.play(200, 0.15, 'square', 0.12);
        setTimeout(() => this.play(300, 0.1, 'square', 0.1), 50);
        break;
      case 'hit':
        this.noise(0.15, 0.2);
        this.play(100, 0.1, 'square', 0.15);
        break;
      case 'coin':
        this.play(987, 0.06, 'square', 0.1);
        setTimeout(() => this.play(1318, 0.12, 'square', 0.1), 60);
        break;
      case 'explode':
        this.noise(0.4, 0.25);
        this.play(60, 0.3, 'sawtooth', 0.1);
        break;
      case 'powerup':
        for (let i = 0; i < 5; i++) {
          setTimeout(() => this.play(400 + i * 100, 0.08, 'square', 0.08), i * 60);
        }
        break;
      case 'select':
        this.play(660, 0.08, 'square', 0.1);
        break;
    }
  }
}
