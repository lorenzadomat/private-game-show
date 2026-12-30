import type { Ranking } from '../data/content';
import type { MinuteState, MuenzenState, PingpongState, SortierenState, Top30Answer, Top30Round, WasserState } from '../state/types';
import { rankByScore } from './scoring';

// ---------- Top 30 ----------

/** Nur diese Plätze bringen Punkte; Einträge dahinter zeigen nur, auf welchem Platz man gelandet wäre. */
export const TOP30_SIZE = 30;

export function isScoredRank(rank: number | null): rank is number {
  return rank !== null && rank <= TOP30_SIZE;
}

function rate(text: string, rank: number | null, used: Set<number>): Top30Answer {
  const alreadyUsed = isScoredRank(rank) && used.has(rank);
  return { text, rank, alreadyUsed, points: isScoredRank(rank) && !alreadyUsed ? rank : 0 };
}

export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/&/g, 'und')
    .replace(/[^a-z0-9]/g, '');
}

/** Ein Eintrag kann Alternativschreibweisen haben: "Anzeigename|Alias|Alias". */
export function entryNames(entry: string): string[] {
  return entry.split('|').map((s) => s.trim()).filter(Boolean);
}

export function displayName(entry: string): string {
  return entryNames(entry)[0] ?? entry;
}

/** Platz (1-basiert) eines Eintrags im Ranking oder null. */
export function findRank(ranking: Ranking, text: string): number | null {
  const n = normalize(text);
  if (!n) return null;
  const idx = ranking.entries.findIndex((e) => entryNames(e).some((name) => normalize(name) === n));
  return idx === -1 ? null : idx + 1;
}

/**
 * Wertet alle aufgedeckten Runden eines Rankings in Rundenreihenfolge aus.
 * Wird immer neu berechnet, damit Springen, Zurücknehmen und Korrigieren konsistent bleiben:
 * - Nennen mehrere Teams in derselben Runde denselben Eintrag, bekommt jedes die vollen Punkte.
 * - Ein Eintrag aus einer früheren Runde ist gestrichen und bringt 0 Punkte.
 * - Einträge hinter Platz {@link TOP30_SIZE} bringen 0 Punkte, ihr Platz wird aber angezeigt.
 */
export function scoreRounds(ranking: Ranking, rounds: Top30Round[]): Map<number, Record<string, Top30Answer>> {
  const result = new Map<number, Record<string, Top30Answer>>();
  const used = new Set<number>();
  const sorted = rounds.filter((r) => r.rankingId === ranking.id).sort((a, b) => a.round - b.round);
  for (const round of sorted) {
    const answers: Record<string, Top30Answer> = {};
    const named: number[] = [];
    for (const [teamId, entry] of Object.entries(round.answers)) {
      const rank = entry.rank !== undefined ? entry.rank : findRank(ranking, entry.text);
      answers[teamId] = rate(entry.text, rank, used);
      if (answers[teamId].points > 0) named.push(rank!);
    }
    named.forEach((r) => used.add(r));
    result.set(round.round, answers);
  }
  return result;
}

/** Plätze, die vor `beforeRound` schon genannt wurden. */
export function usedRanks(ranking: Ranking, rounds: Top30Round[], beforeRound: number): Set<number> {
  const used = new Set<number>();
  for (const [round, answers] of scoreRounds(ranking, rounds)) {
    if (round >= beforeRound) continue;
    for (const a of Object.values(answers)) if (a.points > 0) used.add(a.rank!);
  }
  return used;
}

/** Vorschau für die Spielleitung, bevor eine Runde aufgedeckt ist. */
export function previewAnswer(ranking: Ranking, text: string, used: Set<number>): Top30Answer {
  return rate(text, findRank(ranking, text), used);
}

export function top30Scores(rankings: Ranking[], history: Top30Round[], teamIds: string[]): Record<string, number> {
  const scores: Record<string, number> = Object.fromEntries(teamIds.map((id) => [id, 0]));
  for (const ranking of rankings) {
    for (const answers of scoreRounds(ranking, history).values()) {
      for (const id of teamIds) scores[id] += answers[id]?.points ?? 0;
    }
  }
  return scores;
}

// ---------- Tischtennisball ----------

export const PINGPONG_TARGET = 10;

/** Nächstes Team reihum, das Stufe 10 noch nicht geschafft hat. */
export function nextTurn(teamIds: string[], finished: string[], current: string | null): string | null {
  const open = teamIds.filter((id) => !finished.includes(id));
  if (open.length === 0) return null;
  const start = current === null ? -1 : teamIds.indexOf(current);
  for (let step = 1; step <= teamIds.length; step++) {
    const id = teamIds[(start + step + teamIds.length) % teamIds.length];
    if (!finished.includes(id)) return id;
  }
  return null;
}

/** Im wievielten Versuch ein Team ins Ziel kam (null = noch nicht im Ziel). Alte Spielstände ohne Versuchszähler: Zielreihenfolge. */
export function pingpongFinishedIn(state: PingpongState, id: string): number | null {
  const idx = state.finished.indexOf(id);
  if (idx < 0) return null;
  return state.finishedIn?.[id] ?? idx + 1;
}

/**
 * Wer im Ziel ist, liegt vorn – je weniger Versuche, desto besser. Teams, die in derselben Runde
 * (mit gleich vielen Versuchen) ins Ziel kommen, teilen sich den Platz; wer anfängt, hat so keinen Vorteil.
 * Danach zählt die erreichte Stufe.
 */
export function pingpongScores(state: PingpongState, teamIds: string[]): Record<string, number> {
  const scores: Record<string, number> = {};
  for (const id of teamIds) {
    const n = pingpongFinishedIn(state, id);
    scores[id] = n !== null ? 10000 - n : state.levels[id] ?? 1;
  }
  return scores;
}

// ---------- Schätzspiel ----------

/** Liest Zahlen in deutscher Schreibweise: "2.962", "384 400", "1,5". */
export function parseNumber(input: string): number | null {
  let s = input.trim().replace(/\s/g, '');
  if (!s) return null;
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '');
  s = s.replace(',', '.');
  if (!/^-?\d*\.?\d+$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/**
 * Passt den Anzeigetext einer Lösung an eine neue Zahl an, z. B. "ca. 2.962 m" → "ca. 3.000 m".
 * Steht die alte Zahl nicht im Text, bleibt er unverändert.
 */
export function updateDisplay(display: string, oldAnswer: number, newAnswer: number, format: (n: number) => string): string {
  const numberPattern = /-?\d[\d.\s]*(,\d+)?/g;
  let replaced = false;
  const next = display.replace(numberPattern, (match) => {
    if (replaced || parseNumber(match.trim()) !== oldAnswer) return match;
    replaced = true;
    const trailing = match.match(/\s*$/)?.[0] ?? '';
    return format(newAnswer) + trailing;
  });
  return next;
}

/** Alle Teams mit der kleinsten Abweichung (bei Gleichstand mehrere). */
export function closestTeams(answer: number, guesses: Record<string, string>): string[] {
  let best = Infinity;
  const diffs: [string, number][] = [];
  for (const [id, raw] of Object.entries(guesses)) {
    const n = parseNumber(raw);
    if (n === null) continue;
    const d = Math.abs(n - answer);
    diffs.push([id, d]);
    best = Math.min(best, d);
  }
  return diffs.filter(([, d]) => Math.abs(d - best) < 1e-9).map(([id]) => id);
}

// ---------- Die perfekte Minute ----------

export function deviationMs(stopMs: number | undefined, targetSec: number): number {
  return stopMs === undefined ? targetSec * 1000 : Math.abs(stopMs - targetSec * 1000);
}

/** Summe der Abweichungen in Sekunden über alle beendeten Runden (kleiner ist besser). */
export function minuteScores(state: MinuteState, targets: number[], teamIds: string[]): Record<string, number> {
  const scores: Record<string, number> = Object.fromEntries(teamIds.map((id) => [id, 0]));
  for (const r of state.finishedRounds) {
    for (const id of teamIds) scores[id] += deviationMs(state.stops[r]?.[id], targets[r]) / 1000;
  }
  return scores;
}

// ---------- Zählspiele (Bilder-Quiz, Gleich gedacht) ----------

export function countTrue(map: Record<string, Record<string, boolean>>, teamIds: string[]): Record<string, number> {
  const scores: Record<string, number> = Object.fromEntries(teamIds.map((id) => [id, 0]));
  for (const entry of Object.values(map)) for (const id of teamIds) if (entry[id]) scores[id] += 1;
  return scores;
}

// ---------- Platzpunkte pro Runde (Münzen stoßen, Blind eingeschenkt) ----------

/** Platz 1 bekommt so viele Punkte, wie es Teams gibt, jeder Platz danach einen weniger; ohne Platz 0. */
export function placePoints(place: number | undefined, teamCount: number): number {
  return place === undefined ? 0 : Math.max(0, teamCount - place + 1);
}

// ---------- Münzen stoßen ----------

/** Stoß-Reihenfolge einer Runde: jede Runde beginnt das nächste Team (Runde 0 = Teamreihenfolge). */
export function rotatedOrder(teamIds: string[], round: number): string[] {
  const n = teamIds.length;
  if (n === 0) return [];
  const start = ((round % n) + n) % n;
  return teamIds.map((_, k) => teamIds[(start + k) % n]);
}

/** Rundenpunkte: `ranking` = Teams nach Nähe zur Kante (nächste zuerst); nicht enthaltene Teams sind vom Tisch. */
export function coinRoundPoints(ranking: string[], teamIds: string[]): Record<string, number> {
  const ranked = ranking.filter((id) => teamIds.includes(id));
  return Object.fromEntries(teamIds.map((id) => [id, placePoints(ranked.includes(id) ? ranked.indexOf(id) + 1 : undefined, teamIds.length)]));
}

export function muenzenScores(state: MuenzenState, teamIds: string[]): Record<string, number> {
  const scores: Record<string, number> = Object.fromEntries(teamIds.map((id) => [id, 0]));
  for (const [round, done] of Object.entries(state.evaluated)) {
    if (!done) continue;
    const points = coinRoundPoints(state.ranking[Number(round)] ?? [], teamIds);
    for (const id of teamIds) scores[id] += points[id];
  }
  return scores;
}

// ---------- Blind eingeschenkt ----------

/** Eine Runde: Zielmenge in Gramm, oder `null` = so voll wie möglich, ohne dass es überläuft. */
export interface WaterRound {
  target: number | null;
}

/**
 * Rundenpunkte: Zielrunde → kleinste Abweichung gewinnt; Vollrunde → meiste Menge gewinnt, übergelaufen = 0 Punkte.
 * Gleichstand teilt sich den Platz. Ohne gültige Zahl gibt es 0 Punkte.
 */
export function waterRoundPoints(
  round: WaterRound,
  values: Record<string, string>,
  overflow: Record<string, boolean>,
  teamIds: string[],
): Record<string, number> {
  const scores: Record<string, number> = {};
  for (const id of teamIds) {
    const n = parseNumber(values[id] ?? '');
    if (n === null) continue;
    if (round.target === null) {
      if (!overflow[id]) scores[id] = n;
    } else scores[id] = Math.abs(n - round.target);
  }
  const valid = teamIds.filter((id) => id in scores);
  const places = rankByScore(scores, valid, round.target === null ? 'high' : 'low');
  return Object.fromEntries(teamIds.map((id) => [id, placePoints(places[id], teamIds.length)]));
}

export function wasserScores(state: WasserState, rounds: WaterRound[], teamIds: string[]): Record<string, number> {
  const scores: Record<string, number> = Object.fromEntries(teamIds.map((id) => [id, 0]));
  rounds.forEach((round, r) => {
    if (!state.revealed[r]) return;
    const points = waterRoundPoints(round, state.values[r] ?? {}, state.overflow[r] ?? {}, teamIds);
    for (const id of teamIds) scores[id] += points[id];
  });
  return scores;
}

// ---------- Gleich sortiert ----------

export const orderLetter = (i: number) => String.fromCharCode(65 + i);

/**
 * Liest eine Reihenfolge wie „B A D C“, „badc“, „B-A-D-C“ oder „2 1 4 3“ → Indizes [1, 0, 3, 2].
 * Gültig nur, wenn jedes der `count` Elemente genau einmal vorkommt.
 */
export function parseOrder(input: string, count: number): number[] | null {
  const s = input.toUpperCase();
  const digits = s.match(/\d/g);
  const letters = s.match(/[A-Z]/g);
  let idx: number[];
  if (digits && !letters) idx = digits.map((d) => Number(d) - 1);
  else if (letters && !digits) idx = letters.map((l) => l.charCodeAt(0) - 65);
  else return null;
  if (idx.length !== count) return null;
  if (new Set(idx).size !== count || idx.some((i) => i < 0 || i >= count)) return null;
  return idx;
}

/** Anzahl der Positionen, an denen beide dasselbe Element haben. */
export function orderMatches(a: number[] | null, b: number[] | null): number {
  if (!a || !b) return 0;
  return a.filter((x, i) => b[i] === x).length;
}

export function sortierenScores(state: SortierenState, itemCounts: number[], teamIds: string[]): Record<string, number> {
  const scores: Record<string, number> = Object.fromEntries(teamIds.map((id) => [id, 0]));
  itemCounts.forEach((count, r) => {
    if (!state.revealed[r]) return;
    for (const id of teamIds) {
      const [a, b] = state.orders[r]?.[id] ?? ['', ''];
      scores[id] += orderMatches(parseOrder(a, count), parseOrder(b, count));
    }
  });
  return scores;
}

// ---------- A, B, C oder D? ----------

export const QUIZ_LETTERS = ['A', 'B', 'C', 'D'] as const;

/** Ein Punkt pro aufgelöster Frage, bei der das Team die richtige Antwort gewählt hat. */
export function quizScores(
  state: { answers: Record<number, Record<string, number>>; revealed: Record<number, boolean> },
  correct: number[],
  teamIds: string[],
): Record<string, number> {
  const right: Record<string, Record<string, boolean>> = {};
  correct.forEach((c, i) => {
    if (!state.revealed[i]) return;
    right[i] = Object.fromEntries(teamIds.map((id) => [id, state.answers[i]?.[id] === c]));
  });
  return countTrue(right, teamIds);
}
