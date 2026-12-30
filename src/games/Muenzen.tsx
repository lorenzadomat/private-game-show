import { coinRoundPoints, muenzenScores as rawScores, parseNumber, rotatedOrder } from '../logic/games';
import { update } from '../state/store';
import type { AppState, MuenzenState } from '../state/types';
import { CommitInput, pointsLabel, QuestionNav, ScoreList, TeamTag, teamStyle, useRevealSound } from '../components/ui';

export function muenzenScores(s: AppState): Record<string, number> {
  return rawScores(s.g.muenzen, s.teams.map((t) => t.id));
}

const set = (fn: (g: MuenzenState) => void) => update((d) => fn(d.g.muenzen));

/** Ohne Einstellung so viele Runden wie Teams – dann fängt jedes Team genau einmal an. */
export const roundsTotal = (g: MuenzenState, teamCount: number) => Math.max(1, g.roundsCount ?? teamCount);

/** Alles, was Steuerung und TV für die aktuelle Runde brauchen. */
function roundView(s: AppState) {
  const g = s.g.muenzen;
  const ids = s.teams.map((t) => t.id);
  const total = roundsTotal(g, ids.length);
  const r = Math.min(g.round, total - 1);
  const order = rotatedOrder(ids, r);
  const pushed = Math.min(g.pushed[r] ?? 0, order.length);
  const ranking = (g.ranking[r] ?? []).filter((id) => ids.includes(id));
  return { g, ids, total, r, order, pushed, current: order[pushed] ?? null, ranking, evaluated: !!g.evaluated[r] };
}

export function MuenzenHost({ s }: { s: AppState }) {
  const { g, ids, total, r, order, pushed, current, ranking, evaluated } = roundView(s);
  const team = (id: string) => s.teams.find((t) => t.id === id)!;
  const points = coinRoundPoints(ranking, ids);

  const toggleRank = (id: string) =>
    set((g) => {
      const list = (g.ranking[r] ?? []).filter((x) => ids.includes(x));
      g.ranking[r] = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
    });

  return (
    <div className="game-grid two">
      <section className="panel">
        <QuestionNav
          index={r}
          total={total}
          label="Runde"
          status={(n) => (g.evaluated[n] ? 'done' : (g.pushed[n] ?? 0) > 0 || (g.ranking[n] ?? []).length > 0 ? 'partial' : undefined)}
          onChange={(n) => set((g) => void (g.round = n))}
        />

        <h3>1. Stoßen – Runde {r + 1}</h3>
        <p className="muted small">
          Reihenfolge rotiert: jede Runde fängt ein anderes Team an. Liegende Münzen bleiben liegen und dürfen weggeschossen werden.
        </p>
        <ol className="push-order">
          {order.map((id, k) => (
            <li key={id} className={k < pushed ? 'done' : k === pushed ? 'current' : ''}>
              <button className="link" onClick={() => set((g) => void (g.pushed[r] = k))} title="Ab diesem Team weiterstoßen">
                <TeamTag team={team(id)} />
              </button>
              <span className="muted small">{k < pushed ? '✓ gestoßen' : k === pushed ? '▶ am Zug' : ''}</span>
            </li>
          ))}
        </ol>
        <div className="actions">
          <button className="primary" disabled={!current} onClick={() => set((g) => void (g.pushed[r] = pushed + 1))}>
            {current ? `✓ ${team(current).name} hat gestoßen` : 'Alle haben gestoßen'}
          </button>
          <button className="small" disabled={pushed === 0} onClick={() => set((g) => void (g.pushed[r] = pushed - 1))}>
            ↶ Einen zurück
          </button>
        </div>

        <h3 style={{ marginTop: '1.5rem' }}>2. Auswerten</h3>
        <p className="muted small">
          Teams in der Reihenfolge antippen, wie nah ihre Münze an der Kante liegt – <b>die nächste zuerst</b>. Nochmal tippen nimmt sie raus. Nicht
          angetippte Teams: Münze vom Tisch, 0 Punkte.
        </p>
        <div className="toggle-grid">
          {order.map((id) => {
            const place = ranking.indexOf(id) + 1;
            return (
              <button key={id} className={`toggle ${place ? 'on' : ''}`} style={teamStyle(team(id))} onClick={() => toggleRank(id)}>
                <TeamTag team={team(id)} />
                <span>{place ? `${place}. · +${points[id]}` : 'vom Tisch'}</span>
              </button>
            );
          })}
        </div>
        <div className="actions">
          {!evaluated ? (
            <button className="primary" onClick={() => set((g) => void (g.evaluated[r] = true))}>
              Runde werten & auf TV zeigen
            </button>
          ) : (
            <button onClick={() => set((g) => void (g.evaluated[r] = false))}>Wertung zurücknehmen</button>
          )}
          <button className="small" disabled={ranking.length === 0} onClick={() => set((g) => void (g.ranking[r] = []))}>
            Reihenfolge leeren
          </button>
          <button onClick={() => set((g) => void (g.round = r + 1))} disabled={r >= total - 1}>
            Nächste Runde →
          </button>
        </div>

        <label className="field inline">
          Anzahl Runden
          <CommitInput
            inputMode="numeric"
            value={String(total)}
            onCommit={(v) => {
              const n = parseNumber(v);
              if (n !== null) set((g) => void (g.roundsCount = Math.round(Math.min(30, Math.max(1, n)))));
            }}
          />
          <span className="muted small">Standard: so viele wie Teams ({ids.length}), dann fängt jedes Team einmal an.</span>
        </label>
      </section>
      <aside className="panel">
        <ScoreList s={s} values={muenzenScores(s)} title="Punkte gesamt" />
      </aside>
    </div>
  );
}

export function MuenzenTv({ s }: { s: AppState }) {
  const { ids, total, r, order, current, ranking, evaluated } = roundView(s);
  useRevealSound(evaluated);
  const team = (id: string) => s.teams.find((t) => t.id === id)!;
  const totals = muenzenScores(s);
  const points = coinRoundPoints(ranking, ids);

  if (!evaluated) {
    return (
      <div className="tv-stack">
        <div className="tv-kicker">
          Runde {r + 1} von {total}
        </div>
        {current ? (
          <h1 className="tv-question">
            Am Zug: <TeamTag team={team(current)} big />
          </h1>
        ) : (
          <h1 className="tv-question">Alle Münzen liegen – wer ist am nächsten an der Kante?</h1>
        )}
        <div className="chips">
          {order.map((id, k) => (
            <div key={id} className={`chip ${id === current ? 'done pulse' : order.indexOf(current ?? '') > k || !current ? 'off' : ''}`} style={teamStyle(team(id))}>
              {k + 1}. {team(id).emoji} {team(id).name}
            </div>
          ))}
        </div>
      </div>
    );
  }

  const rows = [...ranking, ...order.filter((id) => !ranking.includes(id))];
  return (
    <div className="tv-stack">
      <div className="tv-kicker">
        Runde {r + 1} von {total} · Auswertung
      </div>
      <div className="tv-rows">
        {rows.map((id) => {
          const place = ranking.indexOf(id) + 1;
          return (
            <div key={id} className={`tv-row pop ${place === 1 ? 'winner' : place ? '' : 'loser'}`} style={teamStyle(team(id))}>
              <TeamTag team={team(id)} />
              <span className="num">{place ? `${place}. Platz` : 'vom Tisch'}</span>
              <span className="num muted">{pointsLabel(totals[id] ?? 0)} gesamt</span>
              <span className="badge">{points[id] ? `+${points[id]}` : ''}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
