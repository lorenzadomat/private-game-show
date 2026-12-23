import type { Team } from '../state/types';

/**
 * Optik eines Spieleabends: Farben und Schrift (in styles.css unter [data-theme=…]),
 * TV-Deko, Konfetti bei der Siegerehrung und passende Team-Vorlagen.
 */

export type ThemeId = 'halloween' | 'christmas' | 'silvester' | 'neutral';

export interface Theme {
  id: ThemeId;
  label: string;
  emoji: string;
  /** Titel auf dem Willkommensbildschirm, solange kein eigener eingetragen ist. */
  defaultTitle: string;
  /** Hintergrundfarbe des TVs (für die Kontrastwarnung bei Teamfarben) – muss zu --bg in styles.css passen. */
  bg: string;
  /** Für die Vorschau im Setup (müssen zu styles.css passen). */
  accent: string;
  accent2: string;
  font: string;
  /** Drei große, blasse Symbole am Rand des TVs. */
  decor: [string, string, string];
  /** Leise rieselnde Symbole im TV-Hintergrund (leer = keine). */
  ambient: string[];
  confetti: string[];
  teamPresets: Omit<Team, 'id'>[];
}

export const THEMES: Record<ThemeId, Theme> = {
  halloween: {
    id: 'halloween',
    label: 'Halloween',
    emoji: '🎃',
    defaultTitle: 'Spieleabend Halloween',
    bg: '#0c0912',
    accent: '#ff7a1a',
    accent2: '#8b5cf6',
    font: "'Creepster', system-ui, sans-serif",
    decor: ['🦇', '🕸️', '🦇'],
    ambient: [],
    confetti: ['🎃', '🍬', '👻', '🦇'],
    teamPresets: [
      { name: 'Kürbisköpfe', emoji: '🎃', color: '#ff7a1a' },
      { name: 'Vampire', emoji: '🧛', color: '#e11d48' },
      { name: 'Hexen', emoji: '🧙', color: '#a855f7' },
      { name: 'Geister', emoji: '👻', color: '#e2e8f0' },
      { name: 'Zombies', emoji: '🧟', color: '#22c55e' },
      { name: 'Fledermäuse', emoji: '🦇', color: '#38bdf8' },
      { name: 'Spinnen', emoji: '🕷️', color: '#facc15' },
      { name: 'Skelette', emoji: '💀', color: '#f472b6' },
    ],
  },
  christmas: {
    id: 'christmas',
    label: 'Weihnachten',
    emoji: '🎄',
    defaultTitle: 'Weihnachtlicher Spieleabend',
    bg: '#07130e',
    accent: '#e5484d',
    accent2: '#22c55e',
    font: "'Mountains of Christmas', system-ui, sans-serif",
    decor: ['⭐', '🎄', '🎁'],
    ambient: ['❄️', '❅', '❆'],
    confetti: ['🎄', '⭐', '🎁', '❄️', '🍪'],
    teamPresets: [
      { name: 'Rentiere', emoji: '🦌', color: '#f59e0b' },
      { name: 'Wichtel', emoji: '🧝', color: '#22c55e' },
      { name: 'Schneemänner', emoji: '⛄', color: '#e2e8f0' },
      { name: 'Lebkuchen', emoji: '🍪', color: '#fb923c' },
      { name: 'Engel', emoji: '👼', color: '#fde047' },
      { name: 'Weihnachtsmänner', emoji: '🎅', color: '#f43f5e' },
      { name: 'Pinguine', emoji: '🐧', color: '#38bdf8' },
      { name: 'Zuckerstangen', emoji: '🍭', color: '#f472b6' },
    ],
  },
  silvester: {
    id: 'silvester',
    label: 'Silvester',
    emoji: '🎆',
    defaultTitle: 'Silvester-Spieleabend',
    bg: '#070a1a',
    accent: '#f5c451',
    accent2: '#6366f1',
    font: "'Cinzel Decorative', system-ui, sans-serif",
    decor: ['🎆', '✨', '🎇'],
    ambient: ['✨', '·', '✦'],
    confetti: ['🎉', '🥂', '✨', '🎊', '🍀'],
    teamPresets: [
      { name: 'Raketen', emoji: '🚀', color: '#f43f5e' },
      { name: 'Glücksschweine', emoji: '🐷', color: '#f472b6' },
      { name: 'Kleeblätter', emoji: '🍀', color: '#22c55e' },
      { name: 'Sektkorken', emoji: '🍾', color: '#fbbf24' },
      { name: 'Wunderkerzen', emoji: '🎇', color: '#e2e8f0' },
      { name: 'Glückskäfer', emoji: '🐞', color: '#fb923c' },
      { name: 'Schornsteinfeger', emoji: '🎩', color: '#a78bfa' },
      { name: 'Konfetti', emoji: '🎊', color: '#38bdf8' },
    ],
  },
  neutral: {
    id: 'neutral',
    label: 'Neutral',
    emoji: '🎲',
    defaultTitle: 'Spieleabend',
    bg: '#0b1020',
    accent: '#38bdf8',
    accent2: '#8b5cf6',
    font: "'Fredoka', system-ui, sans-serif",
    decor: ['🎲', '🃏', '🏆'],
    ambient: [],
    confetti: ['🎉', '⭐', '🏆', '🎊'],
    teamPresets: [
      { name: 'Füchse', emoji: '🦊', color: '#fb923c' },
      { name: 'Eulen', emoji: '🦉', color: '#a78bfa' },
      { name: 'Haie', emoji: '🦈', color: '#38bdf8' },
      { name: 'Frösche', emoji: '🐸', color: '#22c55e' },
      { name: 'Tiger', emoji: '🐯', color: '#facc15' },
      { name: 'Flamingos', emoji: '🦩', color: '#f472b6' },
      { name: 'Pandas', emoji: '🐼', color: '#e2e8f0' },
      { name: 'Drachen', emoji: '🐉', color: '#f43f5e' },
    ],
  },
};

export const THEME_IDS = Object.keys(THEMES) as ThemeId[];

/** Ältere Speicherstände kennen kein Thema – die waren alle Halloween. */
export function themeOf(s: { theme?: ThemeId }): Theme {
  return THEMES[s.theme ?? 'halloween'] ?? THEMES.halloween;
}

export function eventTitle(s: { theme?: ThemeId; title?: string }): string {
  return s.title?.trim() || themeOf(s).defaultTitle;
}
