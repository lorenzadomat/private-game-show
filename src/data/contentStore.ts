import { useSyncExternalStore } from 'react';
import { defaultContent, normalizeContent, type Content } from './content';

/**
 * Spielinhalte (Fragen, Rankings, Bilder …). Liegen als Datei auf dem Rechner (data/content.json),
 * werden beim Start geladen und nach jeder Änderung automatisch gespeichert.
 */

export type SaveStatus = 'saved' | 'pending' | 'saving' | 'error';

let content: Content = defaultContent();
let status: SaveStatus = 'saved';
let errorMessage = '';
let saveTimer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();
const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('gameshow-content') : null;

function emit() {
  listeners.forEach((l) => l());
}

channel?.addEventListener('message', (e: MessageEvent<Content>) => {
  content = normalizeContent(e.data);
  emit();
});

/** Einmal beim Start. Ohne gespeicherte Datei gilt die Vorlage. */
export async function loadContent(): Promise<void> {
  try {
    const res = await fetch('/api/content', { cache: 'no-store' });
    if (res.status === 200) content = normalizeContent(await res.json());
    else if (res.status !== 204) throw new Error(`HTTP ${res.status}`);
  } catch {
    status = 'error';
    errorMessage = 'Inhalte konnten nicht geladen werden – die App bitte mit „npm run dev“ starten.';
  }
  emit();
}

async function save() {
  saveTimer = null;
  status = 'saving';
  emit();
  const snapshot = content;
  try {
    const res = await fetch('/api/content', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(snapshot),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    // Inzwischen weiter bearbeitet? Dann läuft schon der nächste Speichervorgang.
    if (saveTimer === null) status = 'saved';
    channel?.postMessage(snapshot);
  } catch (e) {
    status = 'error';
    errorMessage = `Speichern fehlgeschlagen (${e instanceof Error ? e.message : e}). Läuft „npm run dev“?`;
  }
  emit();
}

/** Ändert die Inhalte und speichert kurz danach automatisch. */
export function editContent(fn: (draft: Content) => void) {
  const draft = structuredClone(content);
  fn(draft);
  content = draft;
  status = 'pending';
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(save, 400);
  emit();
}

export function replaceContent(next: Content) {
  editContent((d) => Object.assign(d, structuredClone(next)));
}

export async function uploadImage(file: File): Promise<string> {
  const res = await fetch('/api/images', { method: 'POST', headers: { 'Content-Type': file.type }, body: file });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error ?? `HTTP ${res.status}`);
  return body.url as string;
}

export async function deleteImage(url: string) {
  if (!url.startsWith('/api/images/')) return;
  await fetch(url, { method: 'DELETE' }).catch(() => undefined);
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function getContent(): Content {
  return content;
}

export function useContent(): Content {
  return useSyncExternalStore(subscribe, () => content);
}

export function useSaveStatus(): { status: SaveStatus; error: string } {
  const st = useSyncExternalStore(subscribe, () => status);
  return { status: st, error: st === 'error' ? errorMessage : '' };
}
