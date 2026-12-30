import { describe, expect, it } from 'vitest';
import type { Ranking } from '../data/content';
import {
  closestTeams,
  coinRoundPoints,
  countTrue,
  findRank,
  minuteScores,
  muenzenScores,
  nextTurn,
  orderMatches,
  parseNumber,
  parseOrder,
  pingpongScores,
  previewAnswer,
  quizScores,
  rotatedOrder,
  scoreRounds,
  sortierenScores,
  top30Scores,
  updateDisplay,
  usedRanks,
  waterRoundPoints,
  wasserScores,
} from './games';
import { pointsFromPlaces, rankByScore, totalPoints } from './scoring';
import { formatTime, pauseTimer, startTimer, timeLeft, timerIdle } from './timer';

const ids = ['a', 'b', 'c', 'd', 'e', 'f'];

describe('Wertung', () => {
  it('vergibt bei 6 Teams 6 bis 1 Punkte', () => {
    const places = rankByScore({ a: 9, b: 7, c: 5, d: 4, e: 2, f: 0 }, ids, 'high');
    expect(pointsFromPlaces(places, 6)).toEqual({ a: 6, b: 5, c: 4, d: 3, e: 2, f: 1 });
  });

  it('teilt Plätze bei Gleichstand und überspringt den nächsten (Beispiel aus dem Plan)', () => {
    const places = rankByScore({ a: 10, b: 8, c: 8, d: 5, e: 3, f: 1 }, ids, 'high');
    expect(places).toEqual({ a: 1, b: 2, c: 2, d: 4, e: 5, f: 6 });
    expect(pointsFromPlaces(places, 6)).toEqual({ a: 6, b: 5, c: 5, d: 3, e: 2, f: 1 });
  });

  it('nutzt bei 5 Teams 5 Punkte für den Sieg', () => {
    const five = ids.slice(0, 5);
    const places = rankByScore({ a: 1, b: 2, c: 3, d: 4, e: 5 }, five, 'high');
    expect(pointsFromPlaces(places, 5)).toEqual({ e: 5, d: 4, c: 3, b: 2, a: 1 });
  });

  it('kann "kleiner ist besser" werten', () => {
    expect(rankByScore({ a: 3.2, b: 0.5, c: 0.5 }, ['a', 'b', 'c'], 'low')).toEqual({ b: 1, c: 1, a: 3 });
  });

  it('setzt Teams ohne Ergebnis ans Ende', () => {
    expect(rankByScore({ a: 1 }, ['a', 'b'], 'high')).toEqual({ a: 1, b: 2 });
    expect(rankByScore({ a: 1 }, ['a', 'b'], 'low')).toEqual({ a: 1, b: 2 });
  });

  it('summiert die Gesamtwertung', () => {
    const results = { x: { points: { a: 6, b: 5 } }, y: { points: { a: 1, b: 6 } } };
    expect(totalPoints(results, ['a', 'b'], ['x', 'y'])).toEqual({ a: 7, b: 11 });
    // Übersprungene Spiele zählen nicht mit.
    expect(totalPoints(results, ['a', 'b'], ['x'])).toEqual({ a: 6, b: 5 });
  });
});

describe('Top 30', () => {
  const ranking: Ranking = {
    id: 'r',
    title: 'Test',
    source: '',
    verified: true,
    entries: ['Berlin', 'Hamburg', 'München', 'Frankfurt am Main|Frankfurt'],
  };

  it('findet Einträge unabhängig von Schreibweise und Aliasen', () => {
    expect(findRank(ranking, 'muenchen')).toBe(3);
    expect(findRank(ranking, ' MÜNCHEN ')).toBe(3);
    expect(findRank(ranking, 'Frankfurt')).toBe(4);
    expect(findRank(ranking, 'Köln')).toBeNull();
    expect(findRank(ranking, '')).toBeNull();
  });

  const round = (n: number, answers: Record<string, string>, overrides: Record<string, number | null> = {}) => ({
    rankingId: 'r',
    round: n,
    answers: Object.fromEntries(
      Object.entries(answers).map(([id, text]) => [id, id in overrides ? { text, rank: overrides[id] } : { text }]),
    ),
  });

  it('gibt bei doppelter Nennung in einer Runde allen die vollen Punkte', () => {
    const scored = scoreRounds(ranking, [round(1, { a: 'Hamburg', b: 'hamburg', c: 'Köln' })]).get(1)!;
    expect(scored.a.points).toBe(2);
    expect(scored.b.points).toBe(2);
    expect(scored.c.points).toBe(0);
  });

  it('gibt für Einträge aus früheren Runden 0 Punkte', () => {
    const rounds = [round(1, { a: 'München' }), round(2, { b: 'München' })];
    expect(scoreRounds(ranking, rounds).get(2)!.b).toMatchObject({ rank: 3, points: 0, alreadyUsed: true });
    expect(usedRanks(ranking, rounds, 2)).toEqual(new Set([3]));
    expect(top30Scores([ranking], rounds, ['a', 'b'])).toEqual({ a: 3, b: 0 });
  });

  it('bleibt konsistent, wenn Runden in anderer Reihenfolge aufgedeckt oder zurückgenommen werden', () => {
    // Runde 2 zuerst aufgedeckt, Runde 1 danach: Runde 1 zählt trotzdem als die frühere.
    const rounds = [round(2, { b: 'München' }), round(1, { a: 'München' })];
    expect(top30Scores([ranking], rounds, ['a', 'b'])).toEqual({ a: 3, b: 0 });
    // Runde 1 zurückgenommen: München in Runde 2 zählt wieder voll.
    expect(top30Scores([ranking], [rounds[0]], ['a', 'b'])).toEqual({ a: 0, b: 3 });
  });

  it('übernimmt Korrekturen der Spielleitung', () => {
    const rounds = [round(1, { a: 'Frankfurt (Main)', b: 'Berlin' }, { a: 4, b: null })];
    expect(top30Scores([ranking], rounds, ['a', 'b'])).toEqual({ a: 4, b: 0 });
    expect(previewAnswer(ranking, 'Berlin', new Set([1]))).toMatchObject({ rank: 1, points: 0, alreadyUsed: true });
  });

  it('zeigt Plätze hinter den Top 30 an, gibt dafür aber keine Punkte', () => {
    const long: Ranking = { ...ranking, entries: Array.from({ length: 40 }, (_, i) => `Stadt ${i + 1}`) };
    const rounds = [round(1, { a: 'Stadt 31', b: 'Stadt 30' }), round(2, { a: 'Stadt 31', b: 'Stadt 40' })];
    const scored = scoreRounds(long, rounds);
    expect(scored.get(1)!.a).toMatchObject({ rank: 31, points: 0, alreadyUsed: false });
    expect(scored.get(1)!.b).toMatchObject({ rank: 30, points: 30 });
    expect(scored.get(2)!.a).toMatchObject({ rank: 31, points: 0, alreadyUsed: false });
    expect(usedRanks(long, rounds, Infinity)).toEqual(new Set([30]));
    expect(top30Scores([long], rounds, ['a', 'b'])).toEqual({ a: 0, b: 30 });
  });
});

describe('Tischtennisball', () => {
  it('geht reihum und überspringt fertige Teams', () => {
    expect(nextTurn(['a', 'b', 'c'], [], null)).toBe('a');
    expect(nextTurn(['a', 'b', 'c'], [], 'c')).toBe('a');
    expect(nextTurn(['a', 'b', 'c'], ['b'], 'a')).toBe('c');
    expect(nextTurn(['a', 'b', 'c'], ['a', 'b', 'c'], 'a')).toBeNull();
  });

  it('gibt Teams, die in derselben Runde ins Ziel kommen, denselben Platz', () => {
    const state = { levels: { a: 10, b: 10, c: 10, d: 6 }, finished: ['a', 'b', 'c'], turn: 'd', finishedIn: { a: 12, b: 12, c: 13 } };
    const scores = pingpongScores(state, ['a', 'b', 'c', 'd']);
    expect(rankByScore(scores, ['a', 'b', 'c', 'd'], 'high')).toEqual({ a: 1, b: 1, c: 3, d: 4 });
  });

  it('wertet Zielreihenfolge vor Stufe', () => {
    const scores = pingpongScores({ levels: { a: 10, b: 10, c: 7 }, finished: ['b', 'a'], turn: 'c' }, ['a', 'b', 'c']);
    expect(rankByScore(scores, ['a', 'b', 'c'], 'high')).toEqual({ b: 1, a: 2, c: 3 });
  });
});

describe('Schätzspiel', () => {
  it('liest deutsche Zahlen', () => {
    expect(parseNumber('2.962')).toBe(2962);
    expect(parseNumber('384 400')).toBe(384400);
    expect(parseNumber('1,5')).toBe(1.5);
    expect(parseNumber('2.5')).toBe(2.5);
    expect(parseNumber('abc')).toBeNull();
    expect(parseNumber('')).toBeNull();
  });

  it('ändert die Zahl im Anzeigetext mit', () => {
    const f = (n: number) => new Intl.NumberFormat('de-DE').format(n);
    expect(updateDisplay('2.962 m', 2962, 3000, f)).toBe('3.000 m');
    expect(updateDisplay('ca. 384.400 km', 384400, 400000, f)).toBe('ca. 400.000 km');
    expect(updateDisplay('206', 206, 42, f)).toBe('42');
    expect(updateDisplay('82 Jahre', 82, 83, f)).toBe('83 Jahre');
    expect(updateDisplay('irgendwas', 5, 6, f)).toBe('irgendwas');
    expect(updateDisplay('', 5, 6, f)).toBe('');
  });

  it('findet das nächstliegende Team, bei Gleichstand mehrere', () => {
    expect(closestTeams(206, { a: '200', b: '220', c: '' })).toEqual(['a']);
    expect(closestTeams(100, { a: '90', b: '110', c: '50' })).toEqual(['a', 'b']);
  });
});

describe('Zählspiele und Perfekte Minute', () => {
  it('zählt Treffer', () => {
    expect(countTrue({ '0': { a: true, b: false }, '1': { a: true } }, ['a', 'b'])).toEqual({ a: 2, b: 0 });
  });

  it('summiert Abweichungen nur über beendete Runden', () => {
    const scores = minuteScores(
      { roundIdx: 1, phase: 'idle', startedAt: null, stops: { 0: { a: 31_000, b: 25_000 }, 1: { a: 1000 } }, finishedRounds: [0] },
      [30, 60],
      ['a', 'b', 'c'],
    );
    expect(scores).toEqual({ a: 1, b: 5, c: 30 });
  });
});

describe('Timer', () => {
  it('läuft, pausiert und formatiert', () => {
    const t = startTimer(timerIdle(60_000), 1000);
    expect(timeLeft(t, 31_000)).toBe(30_000);
    const p = pauseTimer(t, 31_000);
    expect(timeLeft(p, 999_999)).toBe(30_000);
    expect(timeLeft(t, 100_000)).toBe(0);
    expect(formatTime(59_100)).toBe('1:00');
    expect(formatTime(9_000)).toBe('0:09');
  });
});

describe('Münzen stoßen', () => {
  it('rotiert die Reihenfolge, jede Runde fängt das nächste Team an', () => {
    expect(rotatedOrder(['a', 'b', 'c'], 0)).toEqual(['a', 'b', 'c']);
    expect(rotatedOrder(['a', 'b', 'c'], 1)).toEqual(['b', 'c', 'a']);
    expect(rotatedOrder(['a', 'b', 'c'], 2)).toEqual(['c', 'a', 'b']);
    expect(rotatedOrder(['a', 'b', 'c'], 3)).toEqual(['a', 'b', 'c']);
  });

  it('gibt Platzpunkte, Münzen vom Tisch bekommen 0', () => {
    expect(coinRoundPoints(['c', 'a'], ['a', 'b', 'c', 'd'])).toEqual({ c: 4, a: 3, b: 0, d: 0 });
  });

  it('zählt nur gewertete Runden', () => {
    const state = { round: 1, pushed: {}, ranking: { 0: ['a', 'b'], 1: ['b', 'a'] }, evaluated: { 0: true, 1: false } };
    expect(muenzenScores(state, ['a', 'b'])).toEqual({ a: 2, b: 1 });
    expect(muenzenScores({ ...state, evaluated: { 0: true, 1: true } }, ['a', 'b'])).toEqual({ a: 3, b: 3 });
  });
});

describe('Blind eingeschenkt', () => {
  const teams = ['a', 'b', 'c', 'd'];

  it('Zielrunde: kleinste Abweichung gewinnt, Gleichstand teilt den Platz', () => {
    const points = waterRoundPoints({ target: 200 }, { a: '195', b: '205', c: '230', d: '' }, {}, teams);
    expect(points).toEqual({ a: 4, b: 4, c: 2, d: 0 });
  });

  it('Vollrunde: meiste Menge gewinnt, übergelaufen gibt 0 Punkte', () => {
    const points = waterRoundPoints({ target: null }, { a: '310', b: '325', c: '330', d: '290' }, { c: true }, teams);
    expect(points).toEqual({ b: 4, a: 3, d: 2, c: 0 });
  });

  it('summiert nur ausgewertete Runden', () => {
    const state = { round: 0, values: { 0: { a: '200', b: '150' }, 1: { a: '10', b: '100' } }, overflow: {}, revealed: { 0: true } };
    expect(wasserScores(state, [{ target: 200 }, { target: null }], ['a', 'b'])).toEqual({ a: 2, b: 1 });
  });
});

describe('Gleich sortiert', () => {
  it('liest Reihenfolgen als Buchstaben oder Zahlen', () => {
    expect(parseOrder('B A D C', 4)).toEqual([1, 0, 3, 2]);
    expect(parseOrder('badc', 4)).toEqual([1, 0, 3, 2]);
    expect(parseOrder('2-1-4-3', 4)).toEqual([1, 0, 3, 2]);
  });

  it('lehnt unvollständige oder doppelte Reihenfolgen ab', () => {
    expect(parseOrder('ABC', 4)).toBeNull();
    expect(parseOrder('AABC', 4)).toBeNull();
    expect(parseOrder('ABCE', 4)).toBeNull();
    expect(parseOrder('A1BC', 4)).toBeNull();
  });

  it('zählt gleiche Positionen', () => {
    expect(orderMatches([0, 1, 2, 3], [0, 1, 3, 2])).toBe(2);
    expect(orderMatches([0, 1, 2, 3], null)).toBe(0);
  });

  it('wertet nur aufgelöste Kategorien', () => {
    const state = { index: 0, orders: { 0: { a: ['ABCD', 'ABCD'] as [string, string] }, 1: { a: ['AB', 'BA'] as [string, string] } }, revealed: { 0: true } };
    expect(sortierenScores(state, [4, 2], ['a', 'b'])).toEqual({ a: 4, b: 0 });
  });
});

describe('A, B, C oder D?', () => {
  it('zählt nur richtige Tipps in aufgelösten Fragen', () => {
    const state = {
      answers: { 0: { a: 1, b: 2 }, 1: { a: 0, b: 0 }, 2: { a: 3, b: 3 } },
      revealed: { 0: true, 1: true },
    };
    expect(quizScores(state, [1, 0, 3], ['a', 'b', 'c'])).toEqual({ a: 2, b: 1, c: 0 });
  });
});
