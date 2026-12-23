import { timerIdle } from '../logic/timer';
import type { AppState, GameId, GameStates, Team } from './types';

export const ALL_GAMES: GameId[] = ['top30', 'pantomime', 'pingpong', 'schaetzen', 'bilder', 'gleich', 'minute'];

export const TEAM_PRESETS: Omit<Team, 'id'>[] = [
  { name: 'Kürbisköpfe', emoji: '🎃', color: '#ff7a1a' },
  { name: 'Vampire', emoji: '🧛', color: '#e11d48' },
  { name: 'Hexen', emoji: '🧙', color: '#a855f7' },
  { name: 'Geister', emoji: '👻', color: '#e2e8f0' },
  { name: 'Zombies', emoji: '🧟', color: '#22c55e' },
  { name: 'Fledermäuse', emoji: '🦇', color: '#38bdf8' },
  { name: 'Spinnen', emoji: '🕷️', color: '#facc15' },
  { name: 'Skelette', emoji: '💀', color: '#f472b6' },
];

export function createGameStates(): GameStates {
  return {
    top30: { rankingId: null, round: 1, history: [] },
    pantomime: { durationSec: 60, currentTeamId: null, timer: timerIdle(60_000), counts: {}, skips: {}, played: [] },
    pingpong: { levels: {}, finished: [], turn: null, attempts: {}, finishedIn: {} },
    schaetzen: { index: 0, guesses: {}, revealed: {} },
    bilder: {
      imageIdx: 0,
      phase: 'idle',
      questionIdx: 0,
      answerShown: false,
      timer: timerIdle(30_000),
      correct: {},
    },
    gleich: { index: 0, matches: {}, revealed: {} },
    minute: { roundIdx: 0, phase: 'idle', startedAt: null, stops: {}, finishedRounds: [] },
  };
}

export function createInitialState(): AppState {
  return {
    v: 1,
    teams: TEAM_PRESETS.slice(0, 6).map((t, i) => ({ ...t, id: `t${i + 1}` })),
    order: ALL_GAMES.filter((id) => id !== 'minute'),
    screen: 'setup',
    activeGame: null,
    tvStandings: false,
    results: {},
    g: createGameStates(),
  };
}
