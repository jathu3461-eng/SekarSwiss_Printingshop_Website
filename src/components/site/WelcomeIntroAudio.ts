/**
 * Synchronized South Indian Temple Soundscape Engine for the SERKAR SWISS PRINTERS 3D Intro.
 * Strictly optional: starts ONLY after explicit user interaction (Sound On button).
 *
 * Sound Layers:
 * 1. Gentle traditional temple ambience (warm tanpura drone C3 + G3 + C4).
 * 2. Soft traditional Indian instrumental melody (Raga Bhupali harp/veena plucks).
 * 3. Deep, realistic traditional South Indian bronze temple bell with natural echoing tail (synced to bell swing).
 * 4. Subtle magical golden shimmer chord as the massive golden doors open inward.
 * 5. Gentle cinematic warm swell during the Tamil welcome & brand reveal.
 */
export class IntroAudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private melodyTimer: number | null = null;
  private droneOscs: OscillatorNode[] = [];
  private active = false;
  private onStateChangeCb: ((running: boolean) => void) | null = null;

  setStateListener(cb: ((running: boolean) => void) | null) {
    this.onStateChangeCb = cb;
  }

  isActive(): boolean {
    return this.active;
  }

  /** Starts temple ambience & soft Indian instrumental music. Returns true if playing immediately (not blocked). */
  start(): boolean {
    if (this.active && this.ctx) {
      if (this.ctx.state === "suspended") {
        void this.ctx.resume().catch(() => {});
      }
      return this.ctx.state === "running";
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    this.ctx = new AudioCtx();
    this.ctx.onstatechange = () => {
      if (this.ctx && this.onStateChangeCb) {
        this.onStateChangeCb(this.ctx.state === "running");
      }
    };
    if (this.ctx.state === "suspended") {
      void this.ctx
        .resume()
        .then(() => {
          if (this.ctx && this.onStateChangeCb) {
            this.onStateChangeCb(this.ctx.state === "running");
          }
        })
        .catch(() => {});
    }

    const now = this.ctx.currentTime;
    this.master = this.ctx.createGain();
    this.master.gain.setValueAtTime(0.0001, now);
    this.master.gain.exponentialRampToValueAtTime(0.24, now + 0.9);
    this.master.connect(this.ctx.destination);

    // 1. Gentle traditional temple ambience (warm lowpass-filtered tanpura drone)
    const droneFilter = this.ctx.createBiquadFilter();
    droneFilter.type = "lowpass";
    droneFilter.frequency.setValueAtTime(520, now);
    droneFilter.connect(this.master);

    const droneFreqs = [130.81, 196.0, 261.63]; // C3, G3, C4
    this.droneOscs = droneFreqs.map((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = idx === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(idx === 0 ? 0.24 : 0.12, now);
      osc.connect(g);
      g.connect(droneFilter);
      osc.start(now);
      return osc;
    });

    // 2. Soft traditional Indian instrumental melody (Raga Bhupali: C D E G A C)
    const raga = [
      523.25, 587.33, 659.25, 783.99, 880.0, 1046.5,
      880.0, 783.99, 659.25, 587.33, 659.25, 523.25,
    ];
    let step = 0;

    const playPluck = () => {
      if (!this.ctx || !this.master || !this.active) return;
      if (this.ctx.state === "suspended") return;
      const t = this.ctx.currentTime;
      const freq = raga[step % raga.length];

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.11, t + 0.045);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(t);
      osc.stop(t + 1.85);

      step++;
    };

    this.active = true;
    playPluck();
    this.melodyTimer = window.setInterval(playPluck, 720);
    return this.ctx.state === "running";
  }

  /** Resumes audio context on first user interaction if browser suspended initial autoplay. */
  async resumeIfSuspended(): Promise<boolean> {
    if (!this.ctx) {
      return this.start();
    }
    if (this.ctx.state === "suspended") {
      try {
        await this.ctx.resume();
      } catch {
        return false;
      }
    }
    return this.ctx.state === "running";
  }

  /**
   * 3. Deep, realistic traditional South Indian bronze Temple Bell (கோயில் மணி)
   * with rich inharmonic metallic overtones and natural decaying temple echo.
   */
  playTempleBell() {
    if (!this.active || !this.ctx || !this.master) return;
    const base = this.ctx.currentTime;

    // Main strike + soft temple echo taps
    const echoes: Array<[number, number]> = [
      [0, 1.0],
      [0.42, 0.36],
      [0.95, 0.16],
    ];

    // Deep South Indian bronze bell partials (fundamental ~261Hz + metallic inharmonic overtones)
    const partials: Array<[number, number, number]> = [
      [261.63, 0.38, 4.4],
      [523.25, 0.28, 3.8],
      [784.0, 0.16, 3.0],
      [1112.0, 0.13, 2.4],
      [1567.98, 0.09, 1.8],
      [2190.0, 0.05, 1.2],
    ];

    echoes.forEach(([delay, echoGain]) => {
      const startAt = base + delay;
      partials.forEach(([freq, peak, dur]) => {
        if (!this.ctx || !this.master) return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, startAt);
        g.gain.setValueAtTime(0.0001, startAt);
        g.gain.exponentialRampToValueAtTime(peak * echoGain, startAt + 0.014);
        g.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);
        osc.connect(g);
        g.connect(this.master);
        osc.start(startAt);
        osc.stop(startAt + dur + 0.06);
      });
    });
  }

  /**
   * 4. Subtle magical golden shimmer chord as the massive golden temple doors open inward.
   */
  playDoorOpenMagic() {
    if (!this.active || !this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    const shimmerNotes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51, 1567.98];

    shimmerNotes.forEach((freq, i) => {
      if (!this.ctx || !this.master) return;
      const t = now + i * 0.11;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.11, t + 0.09);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t);
      osc.stop(t + 2.5);
    });
  }

  /**
   * 5. Gentle cinematic warm swell during the Tamil Welcome & SERKAR SWISS PRINTERS reveal.
   */
  playRevealSwell() {
    if (!this.active || !this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    const chord = [261.63, 329.63, 392.0, 523.25, 659.25];

    chord.forEach((freq) => {
      if (!this.ctx || !this.master) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.08, now + 1.1);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 3.8);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 3.9);
    });
  }

  stop() {
    this.active = false;
    if (this.melodyTimer !== null) {
      window.clearInterval(this.melodyTimer);
      this.melodyTimer = null;
    }
    if (this.ctx && this.master) {
      try {
        const now = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(now);
        this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now);
        this.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      } catch {
        // ignore
      }
      const ctxRef = this.ctx;
      const oscs = this.droneOscs;
      window.setTimeout(() => {
        oscs.forEach((o) => {
          try {
            o.stop();
          } catch {
            // ignore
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
