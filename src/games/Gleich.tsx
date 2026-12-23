import { useContent } from '../data/contentStore';
import { countTrue } from '../logic/games';
import { update } from '../state/store';
import type { AppState, GleichState } from '../state/types';
import { pointsLabel, QuestionNav, ScoreList, TeamTag, teamStyle, useRevealSound } from '../components/ui';

export function gleichScores(s: AppState): Record<string, number> {
  return countTrue(s.g.gleich.matches, s.teams.map((t) => t.id));
}

const set = (fn: (g: GleichState) => void) => update((d) => fn(d.g.gleich));

export function GleichHost({ s }: { s: AppState }) {
  const { sameThoughtCategories } = useContent();
  const g = s.g.gleich;
  const i = Math.min(g.index, Math.max(0, sameThoughtCategories.length - 1));
  const matches = g.matches[i] ?? {};
  const revealed = !!g.revealed[i];

  return (
    <div className="game-grid two">
      <section className="panel">
        <QuestionNav
          index={i}
          total={sameThoughtCategories.length}
          label="Kategorie"
          status={(n) => (g.revealed[n] ? 'done' : Object.values(g.matches[n] ?? {}).some(Boolean) ? 'partial' : undefined)}
          onChange={(n) => set((g) => void (g.index = n))}
          preview={(n) => sameThoughtCategories[n]}
        />
        <h2 className="question">{sameThoughtCategories[i] ?? 'Noch keine Kategorien – unter 🛠 Inhalte anlegen'}</h2>
        <p className="muted">Beide Partner schreiben getrennt eine Antwort auf. Danach vorlesen lassen und Übereinstimmungen abhaken.</p>
        <div className="toggle-grid">
          {s.teams.map((t) => (
            <button
              key={t.id}
              className={`toggle ${matches[t.id] ? 'on' : ''}`}
              style={teamStyle(t)}
              onClick={() => set((g) => void ((g.matches[i] ??= {})[t.id] = !matches[t.id]))}
            >
              <TeamTag team={t} />
              <span>{matches[t.id] ? '✓ gleich' : '✗ verschieden'}</span>
            </button>
          ))}
        </div>
        <div className="actions">
          <button className={revealed ? '' : 'primary'} onClick={() => set((g) => void (g.revealed[i] = !revealed))}>
            {revealed ? 'Auflösung auf TV ausblenden' : 'Auflösung auf TV zeigen'}
          </button>
          <button onClick={() => set((g) => void (g.index = i + 1))} disabled={i >= sameThoughtCategories.length - 1}>
            {revealed ? 'Nächste Kategorie →' : 'Kategorie überspringen →'}
          </button>
        </div>
      </section>
      <aside className="panel">
        <ScoreList s={s} values={gleichScores(s)} title="Übereinstimmungen" />
      </aside>
    </div>
  );
}

export function GleichTv({ s }: { s: AppState }) {
  const { sameThoughtCategories } = useContent();
  const g = s.g.gleich;
  const i = Math.min(g.index, Math.max(0, sameThoughtCategories.length - 1));
  const matches = g.matches[i] ?? {};
  const revealed = !!g.revealed[i];
  useRevealSound(revealed);
  const scores = gleichScores(s);

  return (
    <div className="tv-stack">
      <div className="tv-kicker">
        Kategorie {i + 1} von {sameThoughtCategories.length}
      </div>
      <h1 className="tv-question big">{sameThoughtCategories[i]}</h1>
      {!revealed ? (
        <p className="tv-sub">Jeder schreibt für sich eine Antwort auf – nicht spicken! 🤫</p>
      ) : (
        <div className="tv-grid">
          {s.teams.map((t) => (
            <div key={t.id} className={`tv-card pop ${matches[t.id] ? 'winner' : 'loser'}`} style={teamStyle(t)}>
              <TeamTag team={t} />
              <div className="tv-card-big">{matches[t.id] ? '✓' : '✗'}</div>
              <div className="muted">{pointsLabel(scores[t.id] ?? 0)}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
