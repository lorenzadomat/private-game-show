import type { TimerState } from '../logic/timer';
import type { ThemeId } from '../theme/themes';

export type GameId = 'top30' | 'pantomime' | 'pingpong' | 'schaetzen' | 'bilder' | 'gleich' | 'minute' | 'muenzen' | 'wasser' | 'sortieren' | 'quiz';
export type Screen = 'setup' | 'overview' | 'game' | 'finale';

export interface Team {
  id: string;
  name: string;
  emoji: string;
  color: string;
}

export interface GameResult {
  places: Record<string, number>;
  points: Record<string, number>;
}

export interface Top30Answer {
  text: string;
  rank: number | null;
  points: number;
  /** Eintrag wurde in einer früheren Runde schon genannt → 0 Punkte. */
  alreadyUsed: boolean;
}

export interface Top30Round {
  rankingId: string;
  round: number;
  /** Was das Team genannt hat; `rank` nur gesetzt, wenn die Spielleitung den Platz korrigiert hat. */
  answers: Record<string, { text: string; rank?: number | null }>;
}

export interface Top30State {
  rankingId: string | null;
  round: number;
  /** Eingetragene Antworten; was hier steht, ist auf dem TV zu sehen. */
  history: Top30Round[];
  /** Rundentimer; Dauer in Sekunden einstellbar. */
  durationSec?: number;
  timer?: TimerState;
  /** Rankings, deren komplette Top 30 auf dem TV aufgedeckt ist. */
  revealed?: string[];
}

export interface PantomimeState {
  durationSec: number;
  currentTeamId: string | null;
  timer: TimerState;
  counts: Record<string, number>;
  skips: Record<string, number>;
  played: string[];
}

export interface PingpongState {
  levels: Record<string, number>;
  finished: string[];
  turn: string | null;
  /** Bisherige Versuche pro Team (= gespielte Runden). */
  attempts?: Record<string, number>;
  /** Im wievielten Versuch das Team ins Ziel kam – gleicher Versuch = gleicher Platz. */
  finishedIn?: Record<string, number>;
}

export interface SchaetzenState {
  index: number;
  guesses: Record<number, Record<string, string>>;
  revealed: Record<number, boolean>;
  /** Timer pro Frage; Dauer in Sekunden einstellbar. */
  durationSec?: number;
  timer?: TimerState;
}

export interface BilderState {
  imageIdx: number;
  phase: 'idle' | 'showing' | 'question';
  questionIdx: number;
  answerShown: boolean;
  /** Nach der Auflösung: Bild ohne Zeitlimit nochmal auf dem TV (mit der Antwort darunter). */
  pictureShown?: boolean;
  timer: TimerState;
  /** Schlüssel "bild.frage" → Team → richtig */
  correct: Record<string, Record<string, boolean>>;
}

export interface GleichState {
  index: number;
  matches: Record<number, Record<string, boolean>>;
  revealed: Record<number, boolean>;
}

export interface MinuteState {
  roundIdx: number;
  phase: 'idle' | 'running' | 'done';
  startedAt: number | null;
  /** Runde → Team → gestoppte Zeit in ms */
  stops: Record<number, Record<string, number>>;
  finishedRounds: number[];
}

export interface MuenzenState {
  round: number;
  /** Anzahl Runden; ohne Angabe so viele wie Teams (jedes Team fängt einmal an). */
  roundsCount?: number;
  /** Runde → wie viele Teams der Stoß-Reihenfolge schon gestoßen haben. */
  pushed: Record<number, number>;
  /** Runde → Teams nach Nähe zur Kante, nächste zuerst. Fehlende Teams: Münze vom Tisch. */
  ranking: Record<number, string[]>;
  evaluated: Record<number, boolean>;
}

export interface WasserState {
  round: number;
  /** Runde → Team → gewogene Menge (Text wie eingegeben). */
  values: Record<number, Record<string, string>>;
  /** Runde → Team → übergelaufen (nur in der Runde „so voll wie möglich“). */
  overflow: Record<number, Record<string, boolean>>;
  revealed: Record<number, boolean>;
}

export interface SortierenState {
  index: number;
  /** Kategorie → Team → [Reihenfolge Partner 1, Reihenfolge Partner 2] wie eingegeben, z. B. "BADC". */
  orders: Record<number, Record<string, [string, string]>>;
  revealed: Record<number, boolean>;
}

export interface QuizState {
  index: number;
  /** Frage → Team → gewählte Antwort (0 = A … 3 = D); was hier steht, ist auf dem TV zu sehen. */
  answers: Record<number, Record<string, number>>;
  revealed: Record<number, boolean>;
  /** Timer pro Frage; Dauer in Sekunden einstellbar. */
  durationSec?: number;
  timer?: TimerState;
}

export interface GameStates {
  top30: Top30State;
  pantomime: PantomimeState;
  pingpong: PingpongState;
  schaetzen: SchaetzenState;
  bilder: BilderState;
  gleich: GleichState;
  minute: MinuteState;
  muenzen: MuenzenState;
  wasser: WasserState;
  sortieren: SortierenState;
  quiz: QuizState;
}

export interface AppState {
  v: 1;
  /** Optik des Abends (fehlt in alten Speicherständen → Halloween). */
  theme?: ThemeId;
  /** Eigener Titel für den Willkommensbildschirm; leer = Titel des Themas. */
  title?: string;
  teams: Team[];
  /** Ausgewählte Spiele in Spielreihenfolge. */
  order: GameId[];
  screen: Screen;
  activeGame: GameId | null;
  /** Blendet auf dem TV die Gesamtwertung über das laufende Spiel. */
  tvStandings: boolean;
  results: Partial<Record<GameId, GameResult>>;
  /** Position, an der ein übersprungenes Spiel stand – dorthin kommt es beim Wieder-Dazunehmen zurück. */
  skippedAt?: Partial<Record<GameId, number>>;
  g: GameStates;
}
