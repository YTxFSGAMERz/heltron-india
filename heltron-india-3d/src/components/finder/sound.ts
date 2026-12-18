/** Oscillators are created only after an explicit sound-on gesture. */
export class RoomSound {
  private context?: AudioContext;
  private active = false;
  private tone(
    hz: number,
    seconds: number,
    level: number,
    offset = 0,
    endHz = hz,
    type: OscillatorType = "sine",
  ) {
    const c = this.context;
    if (!c || !this.active || document.hidden) return;
    const osc = c.createOscillator(),
      gain = c.createGain();
    const t = c.currentTime + offset;
    osc.type = type;
    osc.frequency.setValueAtTime(hz, t);
    osc.frequency.exponentialRampToValueAtTime(endHz, t + seconds);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(level, t + Math.min(0.008, seconds / 4));
    gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    osc.connect(gain).connect(c.destination);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
    osc.start(t);
    osc.stop(t + seconds + 0.01);
  }
  enable(enabled: boolean) {
    if (enabled && !window.AudioContext) return false;
    this.active = enabled;
    if (enabled) {
      this.context ??= new AudioContext();
      void this.context.resume().catch(() => {});
      this.tick();
    } else this.close();
    return enabled;
  }
  tick() {
    this.tone(1040, 0.051, 0.035, 0, 340, "triangle");
  }
  blackout() {
    this.tone(100, 0.39, 0.064, 0, 42);
    this.tone(662, 0.071, 0.036, 0, 112, "triangle");
  }
  relay() {
    this.tone(819, 0.05, 0.047, 0, 120, "triangle");
    this.tone(504, 0.072, 0.032, 0.046, 180, "triangle");
    this.tone(98, 0.64, 0.031, 0.047, 104);
  }
  close() {
    this.active = false;
    if (this.context) void this.context.close().catch(() => {});
    this.context = undefined;
  }
}
