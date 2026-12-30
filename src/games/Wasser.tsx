import type { Content, WaterRoundContent } from '../data/content';
import { useContent } from '../data/contentStore';
import { parseNumber, waterRoundPoints, wasserScores as rawScores } from '../logic/games';
import { update } from '../state/store';
import type { AppState, WasserState } from '../state/types';
import { CommitInput, fmt, pointsLabel, QuestionNav, ScoreList, TeamTag, teamStyle, useRevealSound } from '../components/ui';

export function wasserScores(s: AppState, c: Content): Record<string, number> {
  return rawScores(s.g.wasser, c.waterRounds, s.teams.map((t) => t.id));
}

const set = (fn: (g: WasserState) => void) => update((d) => fn(d.g.wasser));

export function waterRoundTitle(round: WaterRoundContent): string {
  return round.target === null ? 'So voll wie möglich – ohne Überlaufen!' : `Genau ${fmt(round.target)} g`;
}

/** Text neben dem Wert: Abweichung bzw. übergelaufen. */
function detail(round: WaterRoundContent, n: number | null, overflow: boolean): string {
  if (n === null) return '';
  if (round.target === null) return overflow ? '💦 übergelaufen' : '';
  const d = n - round.target;
  return `Δ ${d > 0 ? '+' : ''}${fmt(d, 1)} g`;
}

function NoRounds() {
  return <p className="muted">Noch keine Runden angelegt – unter 🛠 Inhalte hinzufügen.</p>;
}

export function WasserHost({ s }: { s: AppState }) {
  const c = useContent();
  const rounds = c.waterRounds;
  const g = s.g.wasser;
  if (rounds.length === 0) return <NoRounds />;
  const r = Math.min(g.round, rounds.length - 1);
  const round = rounds[r];
  const values = g.values[r] ?? {};
  const overflow = g.overflow[r] ?? {};
  const revealed = !!g.revealed[r];
  const points = waterRoundPoints(round, values, overflow, s.teams.map((t) => t.id));

  return (
    <div className="game-grid two">
      <section className="panel">
        <QuestionNav
          index={r}
          total={rounds.length}
          label="Runde"
          status={(n) => (g.revealed[n] ? 'done' : Object.values(g.values[n] ?? {}).some((v) => v.trim()) ? 'partial' : undefined)}
          onChange={(n) => set((g) => void (g.round = n))}
          preview={(n) => waterRoundTitle(rounds[n])}
        />
        <h2 className="question">{waterRoundTitle(round)}</h2>
        <p className="muted small">
          Augen verbunden, allein einschenken – pro Runde ist der andere Partner dran. Waage mit dem leeren Glas auf 0 stellen, dann wiegen und
          eintragen (Enter = nächstes Team). 1 ml Wasser ≈ 1 g.
        </p>

        <div className="team-inputs">
          {s.teams.map((t) => {
            const raw = values[t.id] ?? '';
            const n = parseNumber(raw);
            return (
              <div key={t.id} className={`team-input ${revealed && points[t.id] === s.teams.length ? 'winner' : ''}`}>
                <TeamTag team={t} />
                <CommitInput
                  inputMode="decimal"
                  placeholder="Gramm"
                  value={raw}
                  onCommit={(v) =>
                    set((g) => {
                      const row = (g.values[r] ??= {});
                      if (v) row[t.id] = v;
                      else delete row[t.id];
                    })
                  }
                />
                <span className="hint">
                  {raw && n === null && <span className="bad">⚠ keine Zahl</span>}
                  {round.target === null && (
                    <label className="row tight">
                      <input
                        type="checkbox"
                        checked={!!overflow[t.id]}
                        onChange={(e) => set((g) => void ((g.overflow[r] ??= {})[t.id] = e.target.checked))}
                      />
                      übergelaufen
                    </label>
                  )}
                  {round.target !== null && <span className="muted">{detail(round, n, false)}</span>}
                  {revealed && <span className="good">+{points[t.id]}</span>}
                </span>
              </div>
            );
          })}
        </div>

        <div className="actions">
          {!revealed ? (
            <button className="primary" onClick={() => set((g) => void (g.revealed[r] = true))}>
              Runde auswerten & auf TV zeigen
            </button>
          ) : (
            <button onClick={() => set((g) => void (g.revealed[r] = false))}>Auswertung zurücknehmen</button>
          )}
          <button onClick={() => set((g) => void (g.round = r + 1))} disabled={r >= rounds.length - 1}>
            Nächste Runde →
          </button>
        </div>
        <p className="muted small">Platzpunkte pro Runde: Platz 1 = {s.teams.length} Punkte, jeder Platz danach einen weniger. Übergelaufen oder nichts eingetragen = 0.</p>
      </section>
      <aside className="panel">
        <ScoreList s={s} values={wasserScores(s, c)} title="Punkte gesamt" />
      </aside>
    </div>
  );
}

export function WasserTv({ s }: { s: AppState }) {
  const c = useContent();
  const rounds = c.waterRounds;
  const g = s.g.wasser;
  const r = Math.min(g.round, rounds.length - 1);
  const revealed = !!g.revealed[r];
  useRevealSound(revealed);
  const round = rounds[r];
  if (!round) return null;
  const values = g.values[r] ?? {};
  const overflow = g.overflow[r] ?? {};
  const points = waterRoundPoints(round, values, overflow, s.teams.map((t) => t.id));
  const totals = wasserScores(s, c);

  const rows = s.teams.map((t) => ({ t, n: parseNumber(values[t.id] ?? '') }));
  if (revealed) rows.sort((a, b) => points[b.t.id] - points[a.t.id]);

  return (
    <div className="tv-stack">
      <div className="tv-kicker">
        Runde {r + 1} von {rounds.length}
      </div>
      <h1 className="tv-question big">{waterRoundTitle(round)}</h1>
      <div className="tv-rows">
        {rows.map(({ t, n }) => (
          <div
            key={t.id}
            className={`tv-row ${revealed ? (points[t.id] === s.teams.length ? 'winner' : points[t.id] === 0 ? 'loser' : '') : n === null ? 'waiting' : ''}`}
            style={teamStyle(t)}
          >
            <TeamTag team={t} />
            <span key={n ?? ''} className={`num ${n !== null ? 'pop' : 'muted'}`}>
              {/* Nach dem Auflösen verdrängt „gesamt“ den Hinweis – dann hier zeigen, sonst wirkt die Menge wie der Bestwert. */}
              {revealed && overflow[t.id] ? '💦 übergelaufen' : n !== null ? `${fmt(n, 1)} g` : '…'}
            </span>
            <span className="num muted">{revealed ? `${pointsLabel(totals[t.id] ?? 0)} gesamt` : detail(round, n, !!overflow[t.id])}</span>
            <span className="badge">{revealed ? `+${points[t.id]}` : ''}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
