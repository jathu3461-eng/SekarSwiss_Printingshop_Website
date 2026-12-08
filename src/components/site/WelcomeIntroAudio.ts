/**
 * Subtle, zero-dependency Web Audio API instrumental engine for the Welcome Intro.
 * Starts muted by default; only creates/resumes AudioContext on explicit user interaction.
 * Plays a serene warm tanpura pad + gentle pentatonic Indian harp/sitar chimes (Raga Bhupali: C D E G A).
 */
export class IntroAudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private timer: number | null = null;
  private droneOscs: OscillatorNode[] = [];
  private active = false;

  start() {
    if (this.active) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }

    this.master = this.ctx.createGain();
    this.master.gain.setValueAtTime(0.0001, this.ctx.currentTime);
    this.master.gain.exponentialRampToValueAtTime(0.18, this.ctx.currentTime + 0.9);
    this.master.connect(this.ctx.destination);

    // Warm tanpura-like drone (C3 + G3 + C4) through low-pass filter
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(520, this.ctx.currentTime);
    filter.connect(this.master);

    const freqs = [130.81, 196.0, 261.63];
    this.droneOscs = freqs.map((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = idx === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, this.ctx!.currentTime);
      g.gain.setValueAtTime(idx === 0 ? 0.28 : 0.14, this.ctx!.currentTime);
      osc.connect(g);
      g.connect(filter);
      osc.start();
      return osc;
    });

    // Gentle auspicious pentatonic chimes (C5, D5, E5, G5, A5, C6)
    const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 783.99, 659.25];
    let step = 0;
    const playNote = () => {
      if (!this.ctx || !this.master || !this.active) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(notes[step % notes.length], now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.16, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + 1.65);
      step++;
    };

    this.active = true;
    playNote();
    this.timer = window.setInterval(playNote, 680);
  }

  /** Plays a warm shimmering golden chord when the doors swing open. */
  playRevealChord() {
    if (!this.ctx || !this.master || !this.active) return;
    const now = this.ctx.currentTime;
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    chord.forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.07);
      g.gain.setValueAtTime(0.0001, now + i * 0.07);
      g.gain.exponentialRampToValueAtTime(0.14, now + i * 0.07 + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.07 + 2.4);
      osc.connect(g);
      g.connect(this.master!);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 2.5);
    });
  }

  stop() {
    this.active = false;
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.ctx && this.master) {
      try {
        const now = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(now);
        this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now);
        this.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      } catch {
        // ignore audio teardown errors
      }
      const ctxRef = this.ctx;
      const oscs = this.droneOscs;
      window.setTimeout(() => {
        oscs.forEach((o) => {
          try {
            o.stop();
          } catch {
            // already stopped
          }
        });
        void ctxRef.close().catch(() => {});
      }, 400);
    }
    this.droneOscs = [];
    this.ctx = null;
    this.master = null;
  }
}
