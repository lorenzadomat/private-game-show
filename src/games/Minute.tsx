import type { Content } from '../data/content';
import { useContent } from '../data/contentStore';
import { deviationMs, minuteScores as rawScores } from '../logic/games';
import { formatTime } from '../logic/timer';
import { update, useNow } from '../state/store';
import type { AppState, MinuteState } from '../state/types';
import { fmt, QuestionNav, ScoreList, TeamTag, teamStyle, useRevealSound } from '../components/ui';

export function minuteScores(s: AppState, c: Content) {
  return rawScores(s.g.minute, c.minuteTargets, s.teams.map((t) => t.id));
}

const set = (fn: (g: MinuteState) => void) => update((d) => fn(d.g.minute));
const sec = (ms: number) => `${fmt(ms / 1000, 1)} s`;

export function MinuteHost({ s }: { s: AppState }) {
  const c = useContent();
  const { minuteTargets } = c;
  const g = s.g.minute;
  const r = g.roundIdx;
  const target = minuteTargets[r];
  const stops = g.stops[r] ?? {};
  const now = useNow(g.phase === 'running', 50);
  const elapsed = g.startedAt !== null && g.phase === 'running' ? now - g.startedAt : 0;
  const allStopped = s.teams.every((t) => stops[t.id] !== undefined);

  const finish = () =>
    set((g) => {
      g.phase = 'done';
      if (!g.finishedRounds.includes(r)) g.finishedRounds.push(r);
    });

  return (
    <div className="game-grid two">
      <section className="panel">
        <QuestionNav
          index={r}
          total={minuteTargets.length}
          label="Runde"
          status={(n) => (g.finishedRounds.includes(n) ? 'done' : undefined)}
          onChange={(n) =>
            set((g) => {
              g.roundIdx = n;
              g.phase = g.finishedRounds.includes(n) ? 'done' : 'idle';
              g.startedAt = null;
            })
          }
        />
        <h2 className="question">Zielzeit: {target} Sekunden</h2>
        <p className="muted">Handys und Uhren weg. Wer glaubt, die Zeit ist um, ruft „Stopp“ – dann das Team antippen.</p>

        {g.phase === 'idle' && (
          <button
            className="primary huge"
            onClick={() =>
              set((g) => {
                g.phase = 'running';
                g.startedAt = Date.now();
                g.stops[r] = {};
              })
            }
          >
            ▶ Start
          </button>
        )}

        {g.phase === 'running' && (
          <>
            <div className="muted">Läuft seit {formatTime(elapsed)} (nur hier sichtbar)</div>
            <div className="toggle-grid">
              {s.teams.map((t) => (
                <button
                  key={t.id}
                  className={`toggle ${stops[t.id] !== undefined ? 'on' : ''}`}
                  style={teamStyle(t)}
                  disabled={stops[t.id] !== undefined}
                  onClick={() =>
                    set((g) => {
                      if (g.startedAt === null) return;
                      (g.stops[r] ??= {})[t.id] = Date.now() - g.startedAt;
                    })
                  }
                >
                  <TeamTag team={t} />
                  <span>{stops[t.id] !== undefined ? sec(stops[t.id]) : 'STOPP'}</span>
                </button>
              ))}
            </div>
            <div className="actions">
              <button className={allStopped ? 'primary' : ''} onClick={finish}>
                Runde auflösen
              </button>
            </div>
          </>
        )}

        {g.phase === 'done' && (
          <>
            <MinuteResults s={s} round={r} />
            <div className="actions">
              <button
                onClick={() =>
                  set((g) => {
                    g.phase = 'idle';
                    g.finishedRounds = g.finishedRounds.filter((n) => n !== r);
                  })
                }
              >
                Runde wiederholen
              </button>
              <button
                className="primary"
                disabled={r >= minuteTargets.length - 1}
                onClick={() =>
                  set((g) => {
                    g.roundIdx = r + 1;
                    g.phase = 'idle';
                    g.startedAt = null;
                  })
                }
              >
                Nächste Runde →
              </button>
            </div>
          </>
        )}
      </section>
      <aside className="panel">
        <ScoreList
          s={s}
          title="Abweichung gesamt (kleiner ist besser)"
          values={Object.fromEntries(Object.entries(minuteScores(s, c)).map(([id, v]) => [id, `${fmt(v, 1)} s`]))}
        />
        <p className="muted small">Teams ohne „Stopp“ bekommen die volle Zielzeit als Abweichung.</p>
      </aside>
    </div>
  );
}

function MinuteResults({ s, round }: { s: AppState; round: number }) {
  const { minuteTargets } = useContent();
  const g = s.g.minute;
  const target = minuteTargets[round];
  const stops = g.stops[round] ?? {};
  const rows = s.teams
    .map((t) => ({ t, stop: stops[t.id], dev: deviationMs(stops[t.id], target) }))
    .sort((a, b) => a.dev - b.dev);
  const best = rows[0]?.dev;
  return (
    <div className="tv-rows">
      {rows.map(({ t, stop, dev }) => (
        <div key={t.id} className={`tv-row ${dev === best ? 'winner' : ''}`} style={teamStyle(t)}>
          <TeamTag team={t} />
          <span className="num">{stop === undefined ? 'kein Stopp' : sec(stop)}</span>
          <span className="num muted">Δ {sec(dev)}</span>
        </div>
      ))}
    </div>
  );
}

export function MinuteTv({ s }: { s: AppState }) {
  const c = useContent();
  const { minuteTargets } = c;
  const g = s.g.minute;
  const r = g.roundIdx;
  const stops = g.stops[r] ?? {};
  useRevealSound(g.phase === 'done');

  return (
    <div className="tv-stack">
      <div className="tv-kicker">
        Runde {r + 1} von {minuteTargets.length}
      </div>
      <h1 className="tv-question big">Zielzeit: {minuteTargets[r]} Sekunden</h1>
      {g.phase === 'idle' && <p className="tv-sub">Handys und Uhren weg! Auf das Startsignal zählt jeder im Kopf.</p>}
      {g.phase === 'running' && (
        <>
          <div className="tv-alert pulse">⏱️ Läuft … zählt mit!</div>
          <div className="chips">
            {s.teams.map((t) => (
              <div key={t.id} className={`chip ${stops[t.id] !== undefined ? 'done' : ''}`} style={teamStyle(t)}>
                {t.emoji} {t.name} {stops[t.id] !== undefined ? '✋ Stopp' : '…'}
              </div>
            ))}
          </div>
        </>
      )}
      {g.phase === 'done' && <MinuteResults s={s} round={r} />}
    </div>
  );
}
