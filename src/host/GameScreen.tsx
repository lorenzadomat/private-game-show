import { useState } from 'react';
import { games } from '../games/registry';
import { pointsForPlace, rankByScore } from '../logic/scoring';
import { createGameStates } from '../state/initial';
import { batch, update } from '../state/store';
import type { AppState, GameId, GameStates } from '../state/types';
import { TeamTag } from '../components/ui';
import { useContent } from '../data/contentStore';
import { skipGame } from './GameOrder';
import type { Navigate } from './HostApp';

function resetGame<K extends keyof GameStates>(g: GameStates, id: K) {
  g[id] = createGameStates()[id];
}

export function GameScreen({ s, id, navigate }: { s: AppState; id: GameId; navigate: Navigate }) {
  const def = games[id];
  const c = useContent();
  const rules = typeof def.rules === 'function' ? def.rules(c) : def.rules;
  const [finalizing, setFinalizing] = useState(false);
  const done = !!s.results[id];
  const inTournament = s.order.includes(id);

  const skip = () => {
    const rest = s.order.filter((g) => g !== id);
    const next = rest.slice(Math.max(0, s.order.indexOf(id))).find((g) => !s.results[g]) ?? rest.find((g) => !s.results[g]);
    batch(() => {
      update((d) => skipGame(d, id));
      if (next) navigate('game', next);
      else navigate('overview');
    });
  };

  return (
    <div className="game-screen">
      <div className="game-head">
        <h1>
          {def.emoji} {def.title} <span className="muted">· {def.category}</span>
        </h1>
        <div className="actions">
          {done && <span className="good">✓ gewertet</span>}
          {!inTournament && <span className="warn-badge">übersprungen – zählt nicht</span>}
          <button className="primary" onClick={() => setFinalizing((f) => !f)}>
            {finalizing ? 'Auswertung schließen' : done ? 'Wertung ändern' : 'Spiel beenden & werten'}
          </button>
          <button
            className="small"
            onClick={() => {
              if (!confirm(`„${def.title}“ komplett neu starten? Spielstand und Wertung dieses Spiels werden gelöscht.`)) return;
              update((d) => {
                resetGame(d.g, id);
                delete d.results[id];
              });
              setFinalizing(false);
            }}
          >
            Spiel neu starten
          </button>
          {inTournament ? (
            <button className="small" onClick={skip} title="Aus dem Turnier nehmen; Spielstand bleibt erhalten">
              Spiel überspringen →
            </button>
          ) : (
            <button className="small" onClick={() => update((d) => void d.order.push(id))}>
              Wieder ins Turnier nehmen
            </button>
          )}
        </div>
      </div>
      <ul className="rules">
        {rules.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
      {finalizing && (
        <Finalize
          s={s}
          id={id}
          onClose={() => setFinalizing(false)}
          onSaved={() => {
            setFinalizing(false);
            navigate('overview');
          }}
        />
      )}
      <def.Host s={s} />
    </div>
  );
}

function Finalize({ s, id, onClose, onSaved }: { s: AppState; id: GameId; onClose: () => void; onSaved: () => void }) {
  const def = games[id];
  const c = useContent();
  const ids = s.teams.map((t) => t.id);
  const computed = rankByScore(def.scores(s, c), ids, def.better);
  const [places, setPlaces] = useState<Record<string, number>>(() => s.results[id]?.places ?? computed);
  const n = s.teams.length;
  // Nach berechneter Platzierung sortiert, damit die Zeilen beim Korrigieren nicht springen.
  const sorted = [...s.teams].sort((a, b) => computed[a.id] - computed[b.id]);

  const save = () =>
    batch(() => {
      update((d) => {
        d.results[id] = {
          places: Object.fromEntries(ids.map((tid) => [tid, places[tid] ?? n])),
          points: Object.fromEntries(ids.map((tid) => [tid, pointsForPlace(places[tid] ?? n, n)])),
        };
      });
      onSaved();
    });

  return (
    <section className="panel finalize">
      <h2>Auswertung</h2>
      <p className="muted small">Die Plätze sind aus dem Spielstand berechnet. Bei Bedarf hier korrigieren; gleiche Plätze bekommen gleich viele Punkte.</p>
      <table className="standings">
        <thead>
          <tr>
            <th className="left">Team</th>
            <th className="left">Ergebnis</th>
            <th>Platz</th>
            <th>Punkte</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((t) => (
            <tr key={t.id}>
              <td className="left">
                <TeamTag team={t} />
              </td>
              <td className="left muted">{def.describe(s, t.id, c)}</td>
              <td>
                <input
                  className="place-input"
                  type="number"
                  min={1}
                  max={n}
                  value={places[t.id] ?? ''}
                  onChange={(e) => setPlaces((p) => ({ ...p, [t.id]: Math.min(n, Math.max(1, Number(e.target.value) || 1)) }))}
                />
              </td>
              <td className="num total">{pointsForPlace(places[t.id] ?? n, n)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="actions">
        <button onClick={() => setPlaces(computed)}>Neu berechnen</button>
        {s.results[id] && (
          <button
            className="danger"
            onClick={() => {
              update((d) => void delete d.results[id]);
              onClose();
            }}
          >
            Wertung löschen
          </button>
        )}
        <button className="primary" onClick={save}>
          Wertung übernehmen → Gesamtwertung
        </button>
      </div>
    </section>
  );
}
