/**
 * Cinematic Web Audio instrumental music + Advertisement Voiceover engine for the Welcome Intro.
 * - Plays an auspicious Indian-inspired harp/chime welcome melody while Baby Ganesha walks to the door.
 * - Plays a golden reveal chime & smoothly fades out music once the doors open.
 * - Speaks the on-screen welcome & closing banners in a clear, warm advertisement voice (Web Speech API).
 */
export class IntroAudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private timer: number | null = null;
  private droneOscs: OscillatorNode[] = [];
  private musicActive = false;
  private muted = false;

  /** Starts the auspicious welcome music. Returns true if audio is playing immediately (not blocked by browser). */
  start(): boolean {
    this.muted = false;
    if (this.musicActive && this.ctx) {
      if (this.ctx.state === "suspended") {
        void this.ctx.resume().catch(() => {});
      }
      return this.ctx.state === "running";
    }

    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    this.ctx = new AudioCtx();
    if (this.ctx.state === "suspended") {
      void this.ctx.resume().catch(() => {});
    }

    this.master = this.ctx.createGain();
    this.master.gain.setValueAtTime(0.0001, this.ctx.currentTime);
    this.master.gain.exponentialRampToValueAtTime(0.22, this.ctx.currentTime + 0.8);
    this.master.connect(this.ctx.destination);

    // Warm tanpura-like drone pad (C3 + G3 + C4)
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(600, this.ctx.currentTime);
    filter.connect(this.master);

    const droneFreqs = [130.81, 196.0, 261.63];
    this.droneOscs = droneFreqs.map((freq, idx) => {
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

    // Auspicious pentatonic melody (Raga Bhupali: C D E G A C) with warm harmonic shimmer
    const melody = [
      523.25, 587.33, 659.25, 783.99, 880.0, 1046.5,
      880.0, 783.99, 659.25, 783.99, 880.0, 659.25,
    ];
    let step = 0;

    const playNote = () => {
      if (!this.ctx || !this.master || !this.musicActive) return;
      if (this.ctx.state === "suspended") return;
      const now = this.ctx.currentTime;
      const freq = melody[step % melody.length];

      // Primary warm pluck
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.18, now + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + 1.5);

      // Soft octave bell overtone
      const bell = this.ctx.createOscillator();
      const bellGain = this.ctx.createGain();
      bell.type = "sine";
      bell.frequency.setValueAtTime(freq * 2, now);
      bellGain.gain.setValueAtTime(0.0001, now);
      bellGain.gain.exponentialRampToValueAtTime(0.05, now + 0.03);
      bellGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
      bell.connect(bellGain);
      bellGain.connect(this.master);
      bell.start(now);
      bell.stop(now + 0.95);

      step++;
    };

    this.musicActive = true;
    playNote();
    this.timer = window.setInterval(playNote, 560);
    return this.ctx.state === "running";
  }

  /** Resumes audio context on user interaction if browser initially suspended autoplay. */
  async resumeIfSuspended(): Promise<boolean> {
    if (this.muted) return false;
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

  /** Plays a resonant, authentic bronze Temple Bell ring (கோயில் மணி) when Baby Ganesha rings the bell. */
  playTempleBell() {
    if (this.muted) return;
    if (!this.ctx || !this.master) {
      this.start();
    }
    if (!this.ctx || !this.master) return;
    if (this.ctx.state === "suspended") {
      void this.ctx.resume().catch(() => {});
    }

    const now = this.ctx.currentTime;
    // Authentic bronze temple bell partials (fundamental + inharmonic metallic overtones)
    const partials: Array<[number, number, number]> = [
      [523.25, 0.34, 3.6],
      [1046.5, 0.2, 2.8],
      [1480.0, 0.14, 2.1],
      [2093.0, 0.1, 1.5],
      [2793.8, 0.06, 1.0],
    ];

    partials.forEach(([freq, peak, dur]) => {
      if (!this.ctx || !this.master) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(peak, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    });
  }

  /** Plays a golden door-open chime and smoothly fades out the background music for the voiceover. */
  fadeOutMusicForVoice() {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    this.musicActive = false;

    if (!this.ctx || !this.master || this.muted) return;

    const now = this.ctx.currentTime;
    // Play radiant golden door-open chord
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    chord.forEach((freq, i) => {
      if (!this.ctx || !this.master) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.06);
      g.gain.setValueAtTime(0.0001, now + i * 0.06);
      g.gain.exponentialRampToValueAtTime(0.14, now + i * 0.06 + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.06 + 1.8);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 1.85);
    });

    // Smoothly fade master music down after the chime so voiceover is crystal clear
    try {
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now);
      this.master.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
    } catch {
      // ignore
    }

    const oscs = this.droneOscs;
    this.droneOscs = [];
    window.setTimeout(() => {
      oscs.forEach((o) => {
        try {
          o.stop();
        } catch {
          // already stopped
        }
      });
    }, 1700);
  }

  /** Speaks a punchy, impressive advertisement-style voiceover line using the best available natural English voice. */
  speakAd(text: string) {
    if (this.muted || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      const synth = window.speechSynthesis;
      synth.cancel();

      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "en-US";
      utter.rate = 0.78;
      utter.pitch = 1.02;
      utter.volume = 1;

      const voices = synth.getVoices();
      if (voices.length > 0) {
        const preferred =
          voices.find((v) =>
            /Google UK English Male|Google US English|Microsoft Guy|Microsoft Aria|Microsoft Jenny|Daniel|Samantha/i.test(
              v.name,
            ),
          ) ||
          voices.find((v) => v.lang.startsWith("en-GB") || v.lang.startsWith("en-US")) ||
          voices.find((v) => v.lang.startsWith("en"));
        if (preferred) utter.voice = preferred;
      }

      synth.speak(utter);
    } catch {
      // ignore speech synthesis errors on unsupported browsers
    }
  }

  stopSpeech() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }

  stop() {
    this.muted = true;
    this.musicActive = false;
    this.stopSpeech();
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.ctx && this.master) {
      try {
        const now = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(now);
        this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now);
        this.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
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
            // already stopped
          }
        });
        void ctxRef.close().catch(() => {});
      }, 300);
    }
    this.droneOscs = [];
    this.ctx = null;
    this.master = null;
  }
}
