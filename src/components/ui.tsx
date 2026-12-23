import { useEffect, useRef, useState, type CSSProperties, type InputHTMLAttributes, type ReactNode } from 'react';
import { parseNumber } from '../logic/games';
import type { TimerState } from '../logic/timer';
import { formatTime, pauseTimer, startTimer, timeLeft, timerIdle } from '../logic/timer';
import { useNow } from '../state/store';
import type { AppState, Team } from '../state/types';
import { playEnd, playReveal, playTick } from './audio';

/** „1 Punkt“, „3 Punkte“ */
export function pointsLabel(n: number): string {
  return `${fmt(n, 1)} ${n === 1 ? 'Punkt' : 'Punkte'}`;
}

export function teamStyle(team: Team): CSSProperties {
  return { '--team': team.color } as CSSProperties;
}

export function TeamTag({ team, big }: { team: Team; big?: boolean }) {
  return (
    <span className={`team-tag${big ? ' big' : ''}`} style={teamStyle(team)}>
      <span className="team-emoji">{team.emoji}</span>
      <span className="team-name">{team.name}</span>
    </span>
  );
}

/** Läuft oder lief der Timer schon? Erst dann zeigt ihn der TV. */
export function timerUsed(t: TimerState): boolean {
  return t.endsAt !== null || t.remainingMs < t.durationMs;
}

/**
 * Rundentimer für die Steuerung: Start/Pause, Zurücksetzen und einstellbare Dauer (5–600 s).
 * `onTimer` speichert den neuen Timer, `onDuration` die neue Dauer (der Aufrufer setzt einen ruhenden Timer darauf zurück).
 */
export function TimerControls({
  timer,
  durationSec,
  onTimer,
  onDuration,
}: {
  timer: TimerState;
  durationSec: number;
  onTimer: (t: TimerState) => void;
  onDuration: (sec: number) => void;
}) {
  const now = useNow(timer.endsAt !== null);
  const left = timeLeft(timer, now);
  const running = timer.endsAt !== null && left > 0;
  return (
    <div className="round-timer">
      <Countdown ms={left} />
      {timer.endsAt === null ? (
        <button className="primary" onClick={() => onTimer(startTimer(timer, Date.now()))} disabled={left === 0}>
          ▶ {left === timer.durationMs ? 'Timer starten' : 'Weiter'}
        </button>
      ) : running ? (
        <button onClick={() => onTimer(pauseTimer(timer, Date.now()))}>⏸ Pause</button>
      ) : null}
      <button className={left === 0 ? 'primary' : ''} onClick={() => onTimer(timerIdle(durationSec * 1000))} disabled={!timerUsed(timer)}>
        ↺ Zurücksetzen
      </button>
      <label className="field inline">
        Sekunden
        <CommitInput
          inputMode="numeric"
          value={String(durationSec)}
          onCommit={(v) => {
            const n = parseNumber(v);
            if (n !== null) onDuration(Math.round(Math.min(600, Math.max(5, n))));
          }}
        />
      </label>
    </div>
  );
}

/** Rundentimer auf dem TV: erst sichtbar, wenn er gestartet wurde; am Ende „Zeit vorbei!“. */
export function TvTimer({ timer }: { timer: TimerState }) {
  const now = useNow(timer.endsAt !== null);
  useTimerSounds(timer, now);
  const left = timeLeft(timer, now);
  if (!timerUsed(timer)) return null;
  return left === 0 ? <div className="tv-alert pop">⏰ Zeit vorbei!</div> : <Countdown ms={left} className="round-countdown" />;
}

export function Countdown({ ms, className = '' }: { ms: number; className?: string }) {
  const warn = ms > 0 && ms <= 10_000;
  return <div className={`countdown ${warn ? 'warn' : ''} ${ms === 0 ? 'over' : ''} ${className}`}>{formatTime(ms)}</div>;
}

/** Spielt im TV-Fenster Ticks in den letzten 5 Sekunden und einen Gong am Ende. */
export function useTimerSounds(timer: TimerState, now: number) {
  const lastSecond = useRef<number | null>(null);
  const endedFor = useRef<number | null>(null);
  const left = timeLeft(timer, now);
  const running = timer.endsAt !== null;
  useEffect(() => {
    if (!running || timer.endsAt === null) {
      lastSecond.current = null;
      return;
    }
    const sec = Math.ceil(left / 1000);
    if (sec > 0 && sec <= 5 && lastSecond.current !== sec) playTick();
    lastSecond.current = sec;
    if (left === 0 && endedFor.current !== timer.endsAt) {
      endedFor.current = timer.endsAt;
      if (now - timer.endsAt < 2000) playEnd();
    }
  }, [running, left, now, timer.endsAt]);
}

/** Spielt einen Ton, wenn `value` steigt (false → true oder eine Zahl wird größer). */
export function useRevealSound(value: boolean | number) {
  const n = Number(value);
  const prev = useRef(n);
  useEffect(() => {
    if (n > prev.current) playReveal();
    prev.current = n;
  }, [n]);
}

/**
 * Eingabefeld, das seinen Wert erst übergibt, wenn der Eintrag fertig ist:
 * Enter (springt zum nächsten Feld), Verlassen des Feldes oder Auswahl aus der Vorschlagsliste.
 * So sieht der TV nie halb getippte Wörter. Escape verwirft die Änderung.
 */
export function CommitInput({
  value,
  onCommit,
  commitOnPick,
  ...rest
}: { value: string; onCommit: (v: string) => void; commitOnPick?: boolean } & Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'>) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  const latest = useRef(value);
  latest.current = value;
  /** Gerade übergebener Wert: Enter + anschließendes onBlur sollen nur einmal übernehmen (sonst doppelter Rückgängig-Schritt). */
  const sent = useRef<string | null>(null);

  const commit = (v: string) => {
    const t = v.trim();
    if (t === sent.current) return;
    if (t === value) return setText(value);
    sent.current = t;
    onCommit(t);
    setTimeout(() => {
      sent.current = null;
      // Hat der Aufrufer den Wert verworfen oder angepasst (ungültig, begrenzt), zeigt das Feld wieder den gültigen Stand.
      setText(latest.current);
    });
  };

  return (
    <input
      {...rest}
      data-commit
      data-dirty={text.trim() !== value || undefined}
      value={text}
      onChange={(e) => {
        const v = e.target.value;
        setText(v);
        // Auswahl aus der <datalist> kommt ohne Tipp-Eingabe an.
        const inputType = (e.nativeEvent as InputEvent).inputType;
        if (commitOnPick && (inputType === undefined || inputType === 'insertReplacementText')) commit(v);
      }}
      onBlur={() => commit(text)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          commit(text);
          const all = Array.from(document.querySelectorAll<HTMLInputElement>('input[data-commit]:not(:disabled)'));
          const next = all[all.indexOf(e.currentTarget) + 1];
          next?.focus();
          next?.select();
        } else if (e.key === 'Escape') {
          setText(value);
        }
      }}
    />
  );
}

export function fmt(n: number, digits = 0): string {
  return new Intl.NumberFormat('de-DE', { maximumFractionDigits: digits }).format(n);
}

/** Kleine Spielstand-Liste für die Steuerung. */
export function ScoreList({ s, values, title = 'Stand in diesem Spiel' }: { s: AppState; values: Record<string, ReactNode>; title?: string }) {
  return (
    <div className="score-list">
      <h3>{title}</h3>
      {s.teams.map((t) => (
        <div key={t.id} className="score-row">
          <TeamTag team={t} />
          <span className="num">{values[t.id] ?? 0}</span>
        </div>
      ))}
    </div>
  );
}

/** TV: Chips, die zeigen, welche Teams schon abgegeben haben – ohne Inhalt zu verraten. */
export function SubmittedChips({ s, done }: { s: AppState; done: (teamId: string) => boolean }) {
  return (
    <div className="chips">
      {s.teams.map((t) => (
        <div key={t.id} className={`chip ${done(t.id) ? 'done' : ''}`} style={teamStyle(t)}>
          {t.emoji} {t.name} {done(t.id) ? '✓' : '…'}
        </div>
      ))}
    </div>
  );
}

export function Picture({ src, className = '' }: { src: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  if (failed || !src) {
    return (
      <div className={`picture-missing ${className}`}>
        <div>🖼️</div>
        <div>{src ? 'Bild nicht gefunden' : 'Noch kein Bild – unter 🛠 Inhalte hochladen'}</div>
      </div>
    );
  }
  return <img className={className} src={src} alt="" onError={() => setFailed(true)} />;
}

export type NavStatus = 'done' | 'partial' | undefined;

/** ← 1 2 3 … → : jede Frage direkt anspringbar; erledigte sind markiert. */
export function QuestionNav({
  index,
  total,
  label,
  status,
  onChange,
  preview,
}: {
  index: number;
  total: number;
  label: string;
  status?: (i: number) => NavStatus;
  onChange: (i: number) => void;
  /** Vorschau je Frage für die Übersichtsliste (nur Steuerung, nicht am TV). */
  preview?: (i: number) => ReactNode;
}) {
  return (
    <>
      <div className="qnav" aria-label={`${label} wählen`}>
        <span className="muted">{label}</span>
        <button className="small" onClick={() => onChange(index - 1)} disabled={index <= 0} title="Zurück">
          ←
        </button>
        {Array.from({ length: total }, (_, i) => (
          <button
            key={i}
            className={`qnum ${i === index ? 'active' : ''} ${status?.(i) ?? ''}`}
            onClick={() => onChange(i)}
            title={status?.(i) === 'done' ? 'erledigt' : status?.(i) === 'partial' ? 'angefangen' : 'offen'}
          >
            {i + 1}
          </button>
        ))}
        <button className="small" onClick={() => onChange(index + 1)} disabled={index >= total - 1} title="Weiter / überspringen">
          →
        </button>
      </div>
      {preview && <QuestionOverview total={total} index={index} status={status} preview={preview} />}
    </>
  );
}

/** Aufklappbare Liste aller Fragen, damit die Spielleitung vorausschauen kann, ohne etwas am TV zu zeigen. */
export function QuestionOverview({
  title = 'Übersicht',
  total,
  index,
  status,
  preview,
}: {
  title?: string;
  total: number;
  index: number;
  status?: (i: number) => NavStatus;
  preview: (i: number) => ReactNode;
}) {
  return (
    <details className="qoverview">
      <summary>📋 {title} (nur hier sichtbar, nicht am TV)</summary>
      <ol>
        {Array.from({ length: total }, (_, i) => (
          <li key={i} className={`${i === index ? 'active' : ''} ${status?.(i) ?? ''}`}>
            <span className="qoverview-num">{i + 1}</span>
            <div>{preview(i)}</div>
          </li>
        ))}
      </ol>
    </details>
  );
}
