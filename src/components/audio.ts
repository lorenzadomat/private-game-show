let ctx: AudioContext | null = null;

/** Browser erlauben Ton erst nach einem Klick im jeweiligen Fenster. */
export function unlockAudio() {
  ctx ??= new AudioContext();
  void ctx.resume();
}

function tone(freq: number, start: number, duration: number, type: OscillatorType = 'sine', volume = 0.25) {
  if (!ctx || ctx.state !== 'running') return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t0 = ctx.currentTime + start;
  gain.gain.setValueAtTime(volume, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + duration);
}

export function playTick() {
  tone(880, 0, 0.08, 'square', 0.08);
}

export function playEnd() {
  tone(220, 0, 0.6, 'sawtooth', 0.2);
  tone(165, 0.25, 0.9, 'sawtooth', 0.2);
}

export function playReveal() {
  tone(523, 0, 0.15, 'triangle');
  tone(659, 0.12, 0.15, 'triangle');
  tone(784, 0.24, 0.3, 'triangle');
}
