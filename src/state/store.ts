import { useEffect, useState, useSyncExternalStore } from 'react';
import { createGameStates, createInitialState } from './initial';
import type { AppState } from './types';

/**
 * Ein gemeinsamer Zustand für Steuerung und TV-Fenster.
 * Die Steuerung schreibt, speichert in localStorage und schickt den neuen Stand
 * per BroadcastChannel an das TV-Fenster. Kein Server nötig.
 */

const STORAGE_KEY = 'gameshow-state-v1';
const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('gameshow') : null;

function load(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.v === 1) return migrate(parsed as AppState);
    }
  } catch {
    // kaputter Speicherstand → frisch anfangen
  }
  return createInitialState();
}

/** Ältere Speicherstände an neue Felder anpassen. */
function migrate(s: AppState): AppState {
  // Top 30 hatte anfangs ein anderes Format (Aufdecken-Schalter) → dieses Spiel neu beginnen.
  const top30 = s.g?.top30 as unknown as Record<string, unknown> | undefined;
  if (!top30 || 'revealed' in top30 || 'draft' in top30) s.g = { ...s.g, top30: createGameStates().top30 };
  if (top30 && 'drafts' in top30) delete top30.drafts;
  // Neu hinzugekommene Spiele bekommen ihren Startzustand.
  s.g = { ...createGameStates(), ...s.g };
  return s;
}

let state: AppState = load();
const listeners = new Set<() => void>();
const history: AppState[] = [];
let lastCoalesceKey: string | null = null;
/** Während `batch()`: ob für diesen Block schon ein Rückgängig-Schritt angelegt wurde. */
let batchStep: boolean | null = null;

function emit() {
  listeners.forEach((l) => l());
}

function commit(next: AppState) {
  state = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Speichern nicht möglich (z. B. privates Fenster) – App läuft trotzdem
  }
  channel?.postMessage(next);
  emit();
}

channel?.addEventListener('message', (e: MessageEvent<AppState>) => {
  state = e.data;
  lastCoalesceKey = null;
  emit();
});

/**
 * Ändert den Zustand über eine Mutationsfunktion auf einer Kopie.
 * `coalesceKey`: aufeinanderfolgende Änderungen mit gleichem Schlüssel (z. B. Tippen
 * in einem Feld) ergeben nur einen Rückgängig-Schritt.
 */
export function update(fn: (draft: AppState) => void, coalesceKey?: string) {
  const draft = structuredClone(state);
  fn(draft);
  if (batchStep === true) {
    // schon ein Schritt für diesen Block angelegt
  } else if (!coalesceKey || coalesceKey !== lastCoalesceKey) {
    if (batchStep === false) batchStep = true;
    history.push(state);
    if (history.length > 200) history.shift();
  }
  lastCoalesceKey = coalesceKey ?? null;
  commit(draft);
}

/** Mehrere `update()`-Aufrufe ergeben zusammen nur einen Rückgängig-Schritt. */
export function batch(fn: () => void) {
  if (batchStep !== null) return fn();
  batchStep = false;
  lastCoalesceKey = null;
  try {
    fn();
  } finally {
    batchStep = null;
  }
}

export function getState(): AppState {
  return state;
}

export function undo() {
  const prev = history.pop();
  lastCoalesceKey = null;
  if (prev) commit(prev);
}

/** Neuer Abend: Thema und Titel bleiben, alles andere fängt von vorne an. */
export function resetAll() {
  history.length = 0;
  lastCoalesceKey = null;
  commit(createInitialState(state.theme ?? 'halloween', state.title ?? ''));
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, () => state);
}

export function useUndoCount(): number {
  return useSyncExternalStore(subscribe, () => history.length);
}

/** Aktuelle Uhrzeit, alle `interval` ms neu – nur solange `active`. */
export function useNow(active = true, interval = 100): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), interval);
    return () => clearInterval(id);
  }, [active, interval]);
  return now;
}
