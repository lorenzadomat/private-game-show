import { useContent } from '../data/contentStore';
import { parseNumber } from '../logic/games';
import { pauseTimer, startTimer, timeLeft, timerIdle } from '../logic/timer';
import { update, useNow } from '../state/store';
import type { AppState, PantomimeState } from '../state/types';
import { CommitInput, Countdown, ScoreList, TeamTag, teamStyle, useTimerSounds } from '../components/ui';

export function pantomimeScores(s: AppState): Record<string, number> {
  return Object.fromEntries(s.teams.map((t) => [t.id, s.g.pantomime.counts[t.id] ?? 0]));
}

const set = (fn: (g: PantomimeState) => void, key?: string) => update((d) => fn(d.g.pantomime), key);

export function PantomimeHost({ s }: { s: AppState }) {
  const { pantomimeEmergencyTerms } = useContent();
  const g = s.g.pantomime;
  const now = useNow(g.timer.endsAt !== null);
  const left = timeLeft(g.timer, now);
  const running = g.timer.endsAt !== null && left > 0;
  const team = s.teams.find((t) => t.id === g.currentTeamId);

  return (
    <div className="game-grid three">
      <section className="panel">
        <h3>Team auswählen</h3>
        <div className="stack">
          {s.teams.map((t) => (
            <button
              key={t.id}
              className={`team-button ${t.id === g.currentTeamId ? 'active' : ''}`}
              style={teamStyle(t)}
              onClick={() =>
                set((g) => {
                  g.currentTeamId = t.id;
                  g.timer = timerIdle(g.durationSec * 1000);
                  if (!g.played.includes(t.id)) g.played.push(t.id);
                })
              }
            >
              <TeamTag team={t} />
              <span>{g.played.includes(t.id) ? `✓ ${g.counts[t.id] ?? 0}` : ''}</span>
            </button>
          ))}
        </div>
        <label className="field">
          Zeit pro Team (Sekunden)
          <CommitInput
            inputMode="numeric"
            value={String(g.durationSec)}
            onCommit={(v) => {
              const n = parseNumber(v);
              if (n === null) return;
              set((g) => {
                g.durationSec = Math.round(Math.min(600, Math.max(10, n)));
                if (g.timer.endsAt === null) g.timer = timerIdle(g.durationSec * 1000);
              });
            }}
          />
        </label>
      </section>

      <section className="panel center">
        {team ? (
          <>
            <TeamTag team={team} big />
            <Countdown ms={left} />
            <div className="actions">
              {g.timer.endsAt === null ? (
                <button className="primary" onClick={() => set((g) => void (g.timer = startTimer(g.timer, Date.now())))} disabled={left === 0}>
                  ▶ {left === g.timer.durationMs ? 'Start' : 'Weiter'}
                </button>
              ) : running ? (
                <button onClick={() => set((g) => void (g.timer = pauseTimer(g.timer, Date.now())))}>⏸ Pause</button>
              ) : null}
              {/* Nach Ablauf ist Zurücksetzen der nächste Schritt → hervorheben. */}
              <button className={left === 0 ? 'primary' : ''} onClick={() => set((g) => void (g.timer = timerIdle(g.durationSec * 1000)))}>
                ↺ Zeit zurücksetzen
              </button>
            </div>
            <div className="level-big">{g.counts[team.id] ?? 0} erraten</div>
            <div className="muted">⤼ {g.skips[team.id] ?? 0} übersprungen</div>
            <div className="actions">
              <button className="success huge" onClick={() => set((g) => void (g.counts[team.id] = (g.counts[team.id] ?? 0) + 1))}>
                ✓ Erraten
              </button>
              <button className="huge" onClick={() => set((g) => void (g.skips[team.id] = (g.skips[team.id] ?? 0) + 1))}>
                ⤼ Übersprungen
              </button>
              <button
                onClick={() => set((g) => void (g.counts[team.id] = Math.max(0, (g.counts[team.id] ?? 0) - 1)))}
                disabled={!g.counts[team.id]}
              >
                −1
              </button>
            </div>
            <p className="muted small">Übersprungene Begriffe zurück in den Topf legen.</p>
          </>
        ) : (
          <p className="muted">Wähle links das Team, das als Nächstes dran ist.</p>
        )}
      </section>

      <aside className="panel">
        <ScoreList s={s} values={pantomimeScores(s)} title="Erratene Begriffe" />
        <details>
          <summary>Notfallbegriffe ({pantomimeEmergencyTerms.length})</summary>
          <ul className="compact">
            {pantomimeEmergencyTerms.map((term) => (
              <li key={term}>{term}</li>
            ))}
          </ul>
        </details>
      </aside>
    </div>
  );
}

export function PantomimeTv({ s }: { s: AppState }) {
  const g = s.g.pantomime;
  const now = useNow(g.timer.endsAt !== null);
  useTimerSounds(g.timer, now);
  const left = timeLeft(g.timer, now);
  const team = s.teams.find((t) => t.id === g.currentTeamId);

  if (!team) {
    return (
      <div className="tv-stack">
        <p className="tv-sub">Gleich geht’s los – welches Team stellt zuerst dar?</p>
        <TvCounts s={s} />
      </div>
    );
  }
  return (
    <div className="tv-stack">
      <TeamTag team={team} big />
      <Countdown ms={left} className="tv-countdown" />
      {g.timer.endsAt !== null && left === 0 && <div className="tv-alert pop">⏰ Zeit vorbei!</div>}
      <div className="tv-counter" key={g.counts[team.id] ?? 0}>
        <span className="pop">{g.counts[team.id] ?? 0}</span> erraten
      </div>
      <TvCounts s={s} />
    </div>
  );
}

function TvCounts({ s }: { s: AppState }) {
  const g = s.g.pantomime;
  return (
    <div className="chips">
      {s.teams.map((t) => (
        <div key={t.id} className={`chip ${g.played.includes(t.id) ? 'done' : ''}`} style={teamStyle(t)}>
          {t.emoji} {t.name}: {g.played.includes(t.id) ? g.counts[t.id] ?? 0 : '–'}
        </div>
      ))}
    </div>
  );
}
