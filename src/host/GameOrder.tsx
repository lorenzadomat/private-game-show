import { games } from '../games/registry';
import { ALL_GAMES } from '../state/initial';
import { update } from '../state/store';
import type { AppState, GameId } from '../state/types';

/**
 * Reihenfolge der Spiele bearbeiten – jederzeit, auch mitten im Abend.
 * Rausgenommene Spiele behalten ihren Spielstand und lassen sich wieder dazunehmen.
 */
/** Nimmt ein Spiel aus der Reihenfolge und merkt sich, wo es stand. */
export function skipGame(d: AppState, id: GameId) {
  const i = d.order.indexOf(id);
  if (i < 0) return;
  d.order.splice(i, 1);
  (d.skippedAt ??= {})[id] = i;
}

/** Nimmt ein Spiel wieder auf – an der Stelle, an der es stand, sonst ans Ende. */
export function restoreGame(d: AppState, id: GameId) {
  const i = d.skippedAt?.[id];
  d.order.splice(i === undefined ? d.order.length : Math.min(i, d.order.length), 0, id);
  delete d.skippedAt?.[id];
}

export function GameOrder({ s, onOpen, selectedOnly }: { s: AppState; onOpen?: (id: GameId) => void; selectedOnly?: boolean }) {
  // Im Setup übernimmt die Spieleauswahl das Dazunehmen – dort nur die Reihenfolge.
  const excluded = selectedOnly ? [] : ALL_GAMES.filter((id) => !s.order.includes(id));

  const move = (i: number, delta: number) =>
    update((d) => {
      const j = i + delta;
      [d.order[i], d.order[j]] = [d.order[j], d.order[i]];
    });

  return (
    <div className="stack">
      {s.order.length === 0 && <p className="muted small">Noch kein Spiel ausgewählt.</p>}
      {s.order.map((id, i) => (
        <div key={id} className={`order-row ${s.screen === 'game' && s.activeGame === id ? 'live' : ''}`}>
          <span className="num">{i + 1}.</span>
          <span className="grow">
            {games[id].emoji} {games[id].title} <span className="muted small">({games[id].category})</span>
            {s.results[id] && <span className="good small"> ✓ gewertet</span>}
            {s.screen === 'game' && s.activeGame === id && <span className="small"> 📺 läuft</span>}
          </span>
          {onOpen && (
            <button className="small" onClick={() => onOpen(id)}>
              Öffnen
            </button>
          )}
          <button className="small" disabled={i === 0} onClick={() => move(i, -1)} title="Nach vorne">
            ↑
          </button>
          <button className="small" disabled={i === s.order.length - 1} onClick={() => move(i, 1)} title="Nach hinten">
            ↓
          </button>
          <button className="small" onClick={() => update((d) => skipGame(d, id))} title="Spiel überspringen (zählt nicht in die Wertung)">
            Überspringen
          </button>
        </div>
      ))}
      {excluded.map((id) => (
        <div key={id} className="order-row excluded">
          <span className="num">–</span>
          <span className="grow">
            {games[id].emoji} {games[id].title} <span className="muted small">({games[id].category})</span>
            {s.results[id] && <span className="muted small"> · Wertung vorhanden, zählt nicht</span>}
          </span>
          <button className="small" onClick={() => update((d) => restoreGame(d, id))}>
            + Wieder dazunehmen
          </button>
        </div>
      ))}
    </div>
  );
}
