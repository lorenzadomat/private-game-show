import type { CSSProperties } from 'react';
import { useContent } from '../data/contentStore';
import { games } from '../games/registry';
import { ALL_GAMES } from '../state/initial';
import { batch, resetAll, update } from '../state/store';
import type { AppState, GameId } from '../state/types';
import { THEME_IDS, THEMES, themeOf, type ThemeId } from '../theme/themes';
import { GameOrder, restoreGame, skipGame } from './GameOrder';
import { openTvWindow } from './tvWindow';

/** Kontrast einer Teamfarbe zum TV-Hintergrund des Themas (WCAG-Verhältnis). */
function contrastOn(hex: string, bgHex: string): number {
  const lum = (h: string) => {
    const channel = (i: number) => {
      const c = parseInt(h.slice(1 + i * 2, 3 + i * 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * channel(0) + 0.7152 * channel(1) + 0.0722 * channel(2);
  };
  return (lum(hex) + 0.05) / (lum(bgHex) + 0.05);
}

export function Setup({ s, onStart }: { s: AppState; onStart: () => void }) {
  const theme = themeOf(s);
  const presets = theme.teamPresets;

  const addTeam = () =>
    update((d) => {
      // Möglichst eine Vorlage, deren Name, Emoji und Farbe noch frei sind – mindestens aber der Name.
      const preset =
        presets.find((p) => !d.teams.some((t) => t.name === p.name || t.emoji === p.emoji || t.color === p.color)) ??
        presets.find((p) => !d.teams.some((t) => t.name === p.name)) ??
        presets[0];
      d.teams.push({ ...preset, id: `t${Date.now()}` });
    });

  const setTheme = (id: ThemeId) => update((d) => void (d.theme = id));

  // Namen, Emojis und Farben der Teams durch die Vorlagen des Themas ersetzen (Teams und Punkte bleiben).
  const applyTeamPresets = () =>
    update((d) => {
      d.teams.forEach((t, i) => Object.assign(t, presets[i % presets.length]));
    });
  const teamsMatchTheme = s.teams.every((t, i) => t.name === presets[i % presets.length].name);

  return (
    <div className="setup">
      <section className="panel">
        <h2>📺 Fernseher</h2>
        <ol className="compact">
          <li>
            Fernseher per HDMI anschließen und als <b>erweiterten Bildschirm</b> einrichten (nicht spiegeln).
          </li>
          <li>
            <button className="primary" onClick={openTvWindow}>
              TV-Fenster öffnen
            </button>{' '}
            und das Fenster auf den Fernseher ziehen.
          </li>
          <li>Im TV-Fenster einmal klicken: Vollbild und Ton werden aktiviert.</li>
        </ol>
        <p className="muted small">Das Setup lässt sich jederzeit öffnen – der Fernseher zeigt dabei unverändert weiter, was gerade läuft.</p>
      </section>

      <section className="panel">
        <h2>🎨 Thema des Abends</h2>
        <p className="muted small">Bestimmt Hintergrund, Farben, Schrift und Deko – auf dem TV und hier in der Steuerung. Wechselt sofort.</p>
        <div className="theme-picker">
          {THEME_IDS.map((id) => {
            const t = THEMES[id];
            const style = { '--card-bg': t.bg, '--card-font': t.font, '--card-accent': t.accent } as CSSProperties;
            return (
              <button key={id} className={`theme-card ${theme.id === id ? 'selected' : ''}`} style={style} onClick={() => setTheme(id)} aria-pressed={theme.id === id}>
                <span className="theme-emoji">{t.emoji}</span>
                <span className="theme-name">{t.label}</span>
                <span className="swatches" aria-hidden>
                  <i style={{ background: t.accent }} />
                  <i style={{ background: t.accent2 }} />
                  {t.decor.slice(0, 2).map((d, i) => (
                    <span key={i} className="small">
                      {d}
                    </span>
                  ))}
                </span>
              </button>
            );
          })}
        </div>
        <label className="stack" style={{ marginTop: '0.8rem' }}>
          <span className="small">Titel auf dem Willkommensbildschirm</span>
          <input
            value={s.title ?? ''}
            maxLength={48}
            placeholder={theme.defaultTitle}
            onChange={(e) => update((d) => void (d.title = e.target.value), 'event-title')}
          />
        </label>
      </section>

      <section className="panel">
        <h2>Teams ({s.teams.length})</h2>
        <p className="muted small">Geplant sind 7 bis 8 Zweierteams. Der Sieger eines Spiels bekommt so viele Punkte, wie es Teams gibt.</p>
        {!teamsMatchTheme && (
          <p className="small">
            <button className="small" onClick={applyTeamPresets}>
              {theme.emoji} Teamnamen zum Thema „{theme.label}“ übernehmen
            </button>{' '}
            <span className="muted">ersetzt Namen, Emojis und Farben – Punkte bleiben.</span>
          </p>
        )}
        <div className="stack">
          {s.teams.map((t, i) => (
            <div key={t.id} className="team-edit">
              <input
                className="emoji-input"
                value={t.emoji}
                onChange={(e) => update((d) => void (d.teams[i].emoji = e.target.value), `team-emoji-${t.id}`)}
                // Leer gelassen → auf dem TV wäre nur ein leerer Rahmen zu sehen.
                onBlur={() => !t.emoji.trim() && update((d) => void (d.teams[i].emoji = '⭐'), `team-emoji-${t.id}`)}
              />
              <input
                value={t.name}
                maxLength={24}
                onChange={(e) => update((d) => void (d.teams[i].name = e.target.value), `team-name-${t.id}`)}
                onBlur={() => !t.name.trim() && update((d) => void (d.teams[i].name = `Team ${i + 1}`), `team-name-${t.id}`)}
              />
              <input type="color" value={t.color} onChange={(e) => update((d) => void (d.teams[i].color = e.target.value), `team-color-${t.id}`)} />
              <button className="small" disabled={s.teams.length <= 2} onClick={() => update((d) => void d.teams.splice(i, 1))}>
                Entfernen
              </button>
              {contrastOn(t.color, theme.bg) < 3 && <span className="bad small team-edit-note">⚠ Diese Farbe ist auf dem dunklen TV kaum zu erkennen – lieber eine hellere wählen.</span>}
            </div>
          ))}
        </div>
        <button onClick={addTeam} disabled={s.teams.length >= 8}>
          + Team hinzufügen
        </button>
      </section>

      <section className="panel">
        <h2>
          🎲 Spieleauswahl{' '}
          <span className="muted">
            · {s.order.length} von {ALL_GAMES.length} ausgewählt
          </span>
        </h2>
        <GameLibrary s={s} />
      </section>

      <section className="panel">
        <h2>Reihenfolge</h2>
        <p className="muted small">Lässt sich auch mitten im Abend noch ändern (unter „Wertung“).</p>
        <GameOrder s={s} selectedOnly />
      </section>

      <section className="panel">
        <div className="actions">
          <button className="primary huge" onClick={onStart} disabled={s.order.length === 0}>
            Los geht’s → Wertung
          </button>
          <button
            className="danger"
            onClick={() => {
              if (confirm('Neuen Abend beginnen? Teams, Spielstände und Wertung werden zurückgesetzt. Thema und Titel bleiben.')) resetAll();
            }}
          >
            Alles zurücksetzen
          </button>
        </div>
      </section>
    </div>
  );
}

/** Alle verfügbaren Spiele zum An- und Abwählen. Abgewählte Spiele behalten ihren Spielstand. */
function GameLibrary({ s }: { s: AppState }) {
  const c = useContent();
  const toggle = (id: GameId) => update((d) => (d.order.includes(id) ? skipGame(d, id) : restoreGame(d, id)));
  const selectAll = () => batch(() => ALL_GAMES.filter((id) => !s.order.includes(id)).forEach((id) => update((d) => restoreGame(d, id))));
  const selectNone = () => batch(() => [...s.order].forEach((id) => update((d) => skipGame(d, id))));

  return (
    <>
      <p className="muted small">
        Antippen zum Aus- oder Abwählen. Neue Spiele kommen ans Ende der Reihenfolge. Abgewählte Spiele zählen nicht in die Wertung, ihr Spielstand bleibt aber
        erhalten.
      </p>
      <div className="game-library">
        {ALL_GAMES.map((id) => {
          const g = games[id];
          const selected = s.order.includes(id);
          return (
            <button key={id} className={`game-card ${selected ? 'selected' : ''}`} onClick={() => toggle(id)} aria-pressed={selected}>
              <span className="game-emoji">{g.emoji}</span>
              <span className="grow">
                <div className="game-title">{g.title}</div>
                <div className="game-desc">{g.description}</div>
                <div className="game-meta">
                  {g.category}
                  {g.amount && ` · ${g.amount(c)}`}
                  {s.results[id] && <span className={selected ? 'good' : ''}> · gewertet</span>}
                </div>
              </span>
              <span className="check">{selected ? '✓' : '○'}</span>
            </button>
          );
        })}
      </div>
      <div className="actions" style={{ marginTop: '0.6rem' }}>
        <button className="small" onClick={selectAll} disabled={s.order.length === ALL_GAMES.length}>
          Alle auswählen
        </button>
        <button className="small" onClick={selectNone} disabled={s.order.length === 0}>
          Keine
        </button>
      </div>
    </>
  );
}
