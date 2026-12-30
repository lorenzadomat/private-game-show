import { timerIdle } from '../logic/timer';
import { THEMES, type ThemeId } from '../theme/themes';
import type { AppState, GameId, GameStates } from './types';

export const ALL_GAMES: GameId[] = ['top30', 'muenzen', 'wasser', 'sortieren', 'quiz', 'pantomime', 'pingpong', 'schaetzen', 'bilder', 'gleich', 'minute'];

/** Spiele, die ein neuer Abend standardmäßig enthält; die übrigen lassen sich im Setup dazunehmen. */
export const DEFAULT_ORDER: GameId[] = ['top30', 'muenzen', 'wasser', 'sortieren'];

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
    muenzen: { round: 0, pushed: {}, ranking: {}, evaluated: {} },
    wasser: { round: 0, values: {}, overflow: {}, revealed: {} },
    sortieren: { index: 0, orders: {}, revealed: {} },
    quiz: { index: 0, answers: {}, revealed: {} },
  };
}

export function createInitialState(theme: ThemeId = 'neutral', title = ''): AppState {
  return {
    v: 1,
    theme,
    title,
    teams: THEMES[theme].teamPresets.slice(0, 6).map((t, i) => ({ ...t, id: `t${i + 1}` })),
    order: [...DEFAULT_ORDER],
    screen: 'setup',
    activeGame: null,
    tvStandings: false,
    results: {},
    g: createGameStates(),
  };
}
