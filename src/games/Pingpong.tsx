import { nextTurn, PINGPONG_TARGET, pingpongFinishedIn, pingpongScores as rawScores } from '../logic/games';
import { rankByScore } from '../logic/scoring';
import { update } from '../state/store';
import type { AppState, PingpongState } from '../state/types';
import { TeamTag, teamStyle } from '../components/ui';

export function pingpongScores(s: AppState) {
  return rawScores(s.g.pingpong, s.teams.map((t) => t.id));
}

/** Zielplatz pro Team (nur Teams im Ziel); Teams aus derselben Runde teilen sich den Platz. */
function finishPlaces(s: AppState): Record<string, number> {
  const g = s.g.pingpong;
  const ids = s.teams.map((t) => t.id);
  const places = rankByScore(rawScores(g, ids), ids, 'high');
  return Object.fromEntries(ids.filter((id) => g.finished.includes(id)).map((id) => [id, places[id]]));
}

export function describePingpong(s: AppState, teamId: string): string {
  const g = s.g.pingpong;
  const n = pingpongFinishedIn(g, teamId);
  return n !== null ? `${finishPlaces(s)[teamId]}. im Ziel (Runde ${n})` : `Stufe ${g.levels[teamId] ?? 1}`;
}

const LEVELS = Array.from({ length: PINGPONG_TARGET }, (_, i) => i + 1);

export function PingpongHost({ s }: { s: AppState }) {
  const g = s.g.pingpong;
  const ids = s.teams.map((t) => t.id);
  const turn = g.turn && ids.includes(g.turn) && !g.finished.includes(g.turn) ? g.turn : nextTurn(ids, g.finished, null);
  const team = s.teams.find((t) => t.id === turn);
  const level = turn ? g.levels[turn] ?? 1 : 0;
  const places = finishPlaces(s);

  const set = (fn: (g: PingpongState) => void) => update((d) => fn(d.g.pingpong));

  const attempt = (ok: boolean) =>
    set((g) => {
      if (!turn) return;
      const attempts = (g.attempts ??= {});
      attempts[turn] = (attempts[turn] ?? 0) + 1;
      if (ok) {
        if (level >= PINGPONG_TARGET) {
          g.finished.push(turn);
          (g.finishedIn ??= {})[turn] = attempts[turn];
        } else g.levels[turn] = level + 1;
      }
      g.turn = nextTurn(ids, g.finished, turn);
    });

  const adjust = (id: string, delta: number) =>
    set((g) => {
      g.levels[id] = Math.min(PINGPONG_TARGET, Math.max(1, (g.levels[id] ?? 1) + delta));
    });

  return (
    <div className="game-grid two">
      <section className="panel center">
        {team ? (
          <>
            <div className="muted">Am Zug · Runde {(g.attempts?.[team.id] ?? 0) + 1}</div>
            <TeamTag team={team} big />
            <div className="level-big">Stufe {level}</div>
            <p className="muted">
              Der Ball muss genau {level}× auf dem Tisch aufkommen{level === PINGPONG_TARGET ? ' – das ist das Ziel!' : '.'}
            </p>
            <div className="actions">
              <button className="success huge" onClick={() => attempt(true)}>
                ✓ Geschafft
              </button>
              <button className="danger huge" onClick={() => attempt(false)}>
                ✗ Nicht geschafft
              </button>
            </div>
          </>
        ) : (
          <h2>🏁 Alle Teams sind im Ziel!</h2>
        )}
      </section>
      <aside className="panel">
        <h3>Teams</h3>
        {s.teams.map((t) => {
          const place = places[t.id];
          return (
            <div key={t.id} className={`score-row ${t.id === turn ? 'current' : ''}`}>
              <button className="link" onClick={() => set((g) => void (g.turn = t.id))} disabled={!!place} title="Dieses Team ist dran">
                <TeamTag team={t} />
              </button>
              {place ? (
                <span className="num" title={`in Runde ${pingpongFinishedIn(g, t.id)}`}>
                  🏁 {place}.
                </span>
              ) : (
                <span className="row tight">
                  <button className="small" onClick={() => adjust(t.id, -1)}>
                    −
                  </button>
                  <span className="num">{g.levels[t.id] ?? 1}</span>
                  <button className="small" onClick={() => adjust(t.id, 1)}>
                    +
                  </button>
                </span>
              )}
            </div>
          );
        })}
        {g.finished.length > 0 && (
          <button
            className="small"
            onClick={() =>
              set((g) => {
                const id = g.finished.pop();
                if (id) delete g.finishedIn?.[id];
              })
            }
          >
            Letzten Zieleinlauf zurücknehmen
          </button>
        )}
      </aside>
    </div>
  );
}

export function PingpongTv({ s }: { s: AppState }) {
  const g = s.g.pingpong;
  const ids = s.teams.map((t) => t.id);
  const turn = g.turn && ids.includes(g.turn) && !g.finished.includes(g.turn) ? g.turn : nextTurn(ids, g.finished, null);
  const current = s.teams.find((t) => t.id === turn);
  const places = finishPlaces(s);

  return (
    <div className="tv-stack">
      {current ? (
        <div className="tv-sub">
          Am Zug: <TeamTag team={current} /> – Ball muss <b>{g.levels[current.id] ?? 1}×</b> aufkommen
        </div>
      ) : (
        <div className="tv-sub">🏁 Alle im Ziel!</div>
      )}
      <div className="ladder">
        {s.teams.map((t) => {
          const level = g.levels[t.id] ?? 1;
          const place = places[t.id];
          const done = !!place;
          return (
            <div key={t.id} className={`ladder-row ${t.id === turn ? 'current' : ''}`} style={teamStyle(t)}>
              <TeamTag team={t} />
              <div className="ladder-steps">
                {LEVELS.map((n) => (
                  <div key={n} className={`step ${done || n < level ? 'done' : ''} ${!done && n === level ? 'now' : ''}`}>
                    {n}
                  </div>
                ))}
              </div>
              <div className="ladder-place">{done ? `🏁 ${place}.` : ''}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
