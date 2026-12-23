import { TEAM_PRESETS } from '../state/initial';
import { resetAll, update } from '../state/store';
import type { AppState } from '../state/types';
import { GameOrder } from './GameOrder';
import { openTvWindow } from './tvWindow';

/** Kontrast einer Teamfarbe zum dunklen TV-Hintergrund (WCAG-Verhältnis). */
function contrastOnTv(hex: string): number {
  const channel = (i: number) => {
    const c = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const lum = 0.2126 * channel(0) + 0.7152 * channel(1) + 0.0722 * channel(2);
  const bg = 0.004; // --bg #0c0912
  return (lum + 0.05) / (bg + 0.05);
}

export function Setup({ s, onStart }: { s: AppState; onStart: () => void }) {
  const addTeam = () =>
    update((d) => {
      // Möglichst eine Vorlage, deren Name, Emoji und Farbe noch frei sind – mindestens aber der Name.
      const preset =
        TEAM_PRESETS.find((p) => !d.teams.some((t) => t.name === p.name || t.emoji === p.emoji || t.color === p.color)) ??
        TEAM_PRESETS.find((p) => !d.teams.some((t) => t.name === p.name)) ??
        TEAM_PRESETS[0];
      d.teams.push({ ...preset, id: `t${Date.now()}` });
    });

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
        <h2>Teams ({s.teams.length})</h2>
        <p className="muted small">Geplant sind 5 bis 6 Zweierteams. Der Sieger eines Spiels bekommt so viele Punkte, wie es Teams gibt.</p>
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
              {contrastOnTv(t.color) < 3 && <span className="bad small team-edit-note">⚠ Diese Farbe ist auf dem dunklen TV kaum zu erkennen – lieber eine hellere wählen.</span>}
            </div>
          ))}
        </div>
        <button onClick={addTeam} disabled={s.teams.length >= 8}>
          + Team hinzufügen
        </button>
      </section>

      <section className="panel">
        <h2>Spiele & Reihenfolge</h2>
        <GameOrder s={s} />
      </section>

      <section className="panel">
        <div className="actions">
          <button className="primary huge" onClick={onStart}>
            Los geht’s → Wertung
          </button>
          <button
            className="danger"
            onClick={() => {
              if (confirm('Wirklich alles zurücksetzen? Teams, Spielstände und Wertung gehen verloren.')) resetAll();
            }}
          >
            Alles zurücksetzen
          </button>
        </div>
      </section>
    </div>
  );
}
