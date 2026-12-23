import { timerIdle } from '../logic/timer';
import { THEMES, type ThemeId } from '../theme/themes';
import type { AppState, GameId, GameStates } from './types';

export const ALL_GAMES: GameId[] = ['top30', 'pantomime', 'pingpong', 'schaetzen', 'bilder', 'gleich', 'minute'];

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

export function createInitialState(theme: ThemeId = 'neutral', title = ''): AppState {
  return {
    v: 1,
    theme,
    title,
    teams: THEMES[theme].teamPresets.slice(0, 6).map((t, i) => ({ ...t, id: `t${i + 1}` })),
    order: ALL_GAMES.filter((id) => id !== 'minute'),
    screen: 'setup',
    activeGame: null,
    tvStandings: false,
    results: {},
    g: createGameStates(),
  };
}
