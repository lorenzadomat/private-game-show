export type Better = 'high' | 'low';

/**
 * Ermittelt Platzierungen aus Spielergebnissen ("Standard Competition Ranking"):
 * Gleichstand teilt sich den Platz, der nächste Platz wird übersprungen (1, 2, 2, 4).
 */
export function rankByScore(
  scores: Record<string, number>,
  teamIds: string[],
  better: Better,
): Record<string, number> {
  const missing = better === 'high' ? -Infinity : Infinity;
  const value = (id: string) => scores[id] ?? missing;
  const sorted = [...teamIds].sort((a, b) => {
    const x = value(a);
    const y = value(b);
    if (x === y) return 0;
    return (better === 'high' ? x > y : x < y) ? -1 : 1;
  });
  const places: Record<string, number> = {};
  sorted.forEach((id, i) => {
    const prev = sorted[i - 1];
    places[id] = i > 0 && value(prev) === value(id) ? places[prev] : i + 1;
  });
  return places;
}

/** Sieger bekommt so viele Punkte wie es Teams gibt, jeder Platz danach einen weniger. */
export function pointsForPlace(place: number, teamCount: number): number {
  return Math.max(0, teamCount - place + 1);
}

export function pointsFromPlaces(places: Record<string, number>, teamCount: number): Record<string, number> {
  const points: Record<string, number> = {};
  for (const [id, place] of Object.entries(places)) points[id] = pointsForPlace(place, teamCount);
  return points;
}

/** Gesamtpunkte, nur über die Spiele in `gameIds` (übersprungene Spiele zählen nicht). */
export function totalPoints(
  results: Partial<Record<string, { points: Record<string, number> }>>,
  teamIds: string[],
  gameIds: string[],
): Record<string, number> {
  const totals: Record<string, number> = Object.fromEntries(teamIds.map((id) => [id, 0]));
  for (const gameId of gameIds) {
    const result = results[gameId];
    if (!result) continue;
    for (const id of teamIds) totals[id] += result.points[id] ?? 0;
  }
  return totals;
}
