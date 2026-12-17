class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(val: boolean) {
    this.enabled = val;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.08,
    delay = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick() {
    this.playTone(540, 0.06, 'triangle', 0.05);
  }

  public playPlaceTile() {
    this.playTone(620, 0.07, 'sine', 0.05);
  }

  public playCorrect() {
    this.playTone(523.25, 0.12, 'triangle', 0.08, 0);
    this.playTone(659.25, 0.16, 'triangle', 0.08, 0.08);
  }

  public playStreak() {
    this.playTone(523.25, 0.11, 'triangle', 0.08, 0);
    this.playTone(659.25, 0.11, 'triangle', 0.08, 0.07);
    this.playTone(783.99, 0.12, 'triangle', 0.08, 0.14);
    this.playTone(1046.5, 0.22, 'sine', 0.09, 0.21);
  }

  public playWrong() {
    this.playTone(240, 0.16, 'sine', 0.07, 0);
    this.playTone(195, 0.22, 'sine', 0.06, 0.1);
  }

  public playTick() {
    this.playTone(880, 0.04, 'sine', 0.03);
  }

  public playLevelComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.24, 'triangle', 0.09, idx * 0.09);
    });
  }

  public playBossDefeat() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.3, 'triangle', 0.1, idx * 0.09);
    });
  }
}

export const soundEngine = new SoundEngine();
