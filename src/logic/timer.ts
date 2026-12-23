/**
 * Timer als reiner Zustand: läuft er, steht nur der Endzeitpunkt drin.
 * So rechnen Steuerung und TV-Fenster unabhängig dieselbe Restzeit aus.
 */
export interface TimerState {
  durationMs: number;
  endsAt: number | null;
  remainingMs: number;
}

export function timerIdle(durationMs: number): TimerState {
  return { durationMs, endsAt: null, remainingMs: durationMs };
}

export function timeLeft(t: TimerState, now: number): number {
  return t.endsAt !== null ? Math.max(0, t.endsAt - now) : t.remainingMs;
}

export function startTimer(t: TimerState, now: number): TimerState {
  return { ...t, endsAt: now + t.remainingMs };
}

export function pauseTimer(t: TimerState, now: number): TimerState {
  return { ...t, endsAt: null, remainingMs: timeLeft(t, now) };
}

export function isExpired(t: TimerState, now: number): boolean {
  return t.endsAt !== null && now >= t.endsAt;
}

export function formatTime(ms: number): string {
  const total = Math.ceil(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
