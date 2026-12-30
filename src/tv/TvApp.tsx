import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { unlockAudio } from '../components/audio';
import { StandingsTable, useStandings } from '../components/Standings';
import { pointsLabel, TeamTag, teamStyle } from '../components/ui';
import { useContent } from '../data/contentStore';
import { games } from '../games/registry';
import { useAppState } from '../state/store';
import { eventTitle, themeOf, type Theme } from '../theme/themes';
import type { AppState, GameId } from '../state/types';

/** Ausdehnung des Inhalts relativ zu `root` – ohne Transformationen (Animationen) und ohne Deko. */
function contentExtent(root: HTMLElement): { top: number; bottom: number; left: number; right: number } {
  let top = 0;
  let bottom = 0;
  let left = 0;
  let right = 0;
  for (const el of root.querySelectorAll<HTMLElement>('*')) {
    // Der Rahmen selbst ist immer bildschirmhoch; gemessen wird, was darin steht.
    if (el.closest('[aria-hidden], .tv-arm') || el.classList.contains('tv-frame') || !el.offsetParent) continue;
    let x = 0;
    let y = 0;
    for (let e: HTMLElement | null = el; e && e !== root; e = e.offsetParent as HTMLElement | null) {
      x += e.offsetLeft;
      y += e.offsetTop;
    }
    top = Math.min(top, y);
    left = Math.min(left, x);
    bottom = Math.max(bottom, y + el.offsetHeight);
    right = Math.max(right, x + el.offsetWidth);
  }
  return { top, bottom, left, right };
}

/**
 * Verkleinert die ganze TV-Ansicht (über --fit), bis alles auf den Bildschirm passt –
 * z. B. bei vielen Teams, langen Titeln oder ungewöhnlichen Seitenverhältnissen.
 */
function useFitToScreen(ref: RefObject<HTMLElement>, deps: unknown[]) {
  const [size, setSize] = useState(0);
  useEffect(() => {
    const onResize = () => setSize((n) => n + 1);
    window.addEventListener('resize', onResize);
    void document.fonts?.ready.then(onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    let fit = 1;
    root.style.setProperty('--fit', '1');
    for (let i = 0; i < 6; i++) {
      const { top, bottom, left, right } = contentExtent(root);
      // Der untere Innenabstand des Rahmens soll frei bleiben (Inhalt nicht bis an die Bildschirmkante).
      const frame = root.querySelector<HTMLElement>('.tv-frame');
      const padBottom = frame ? parseFloat(getComputedStyle(frame).paddingBottom) : 0;
      const over = Math.max((bottom - top) / (root.clientHeight - padBottom), (right - left) / root.clientWidth);
      if (over <= 1) break;
      fit = Math.max(0.5, (fit / over) * 0.98);
      root.style.setProperty('--fit', String(fit));
      if (fit === 0.5) break;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, size]);
}

export function TvApp() {
  const s = useAppState();
  const c = useContent();
  const [armed, setArmed] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useFitToScreen(ref, [s, c]);

  const arm = () => {
    unlockAudio();
    void document.documentElement.requestFullscreen?.().catch(() => undefined);
    setArmed(true);
  };

  let content;
  if (s.screen === 'game' && s.activeGame && !s.tvStandings) content = <TvGame s={s} id={s.activeGame} />;
  else if (s.screen === 'setup') content = <TvWelcome s={s} />;
  else if (s.screen === 'finale') content = <TvFinale s={s} />;
  else content = <TvStandings s={s} />;

  const theme = themeOf(s);
  return (
    <div className="tv" ref={ref} onClick={armed ? undefined : arm}>
      <div className="tv-bg" aria-hidden>
        {theme.decor.map((d, i) => (
          <span key={`${theme.id}-${i}`}>{d}</span>
        ))}
      </div>
      <Ambient theme={theme} />
      {content}
      {!armed && <div className="tv-arm">🔊 Einmal klicken: Vollbild + Ton aktivieren</div>}
    </div>
  );
}

/** Leise rieselnder Schnee / Funkeln, je nach Thema. Feste Positionen, damit es nicht bei jedem Neuzeichnen springt. */
function Ambient({ theme }: { theme: Theme }) {
  if (theme.ambient.length === 0) return null;
  return (
    <div className="tv-ambient" aria-hidden>
      {Array.from({ length: 18 }, (_, i) => (
        <span
          key={`${theme.id}-${i}`}
          style={{
            left: `${(i * 37 + 5) % 100}%`,
            fontSize: `${0.8 + ((i * 7) % 5) * 0.3}em`,
            animationDuration: `${9 + ((i * 5) % 7)}s`,
            animationDelay: `${-((i * 2.3) % 12).toFixed(1)}s`,
          }}
        >
          {theme.ambient[i % theme.ambient.length]}
        </span>
      ))}
    </div>
  );
}

function TvGame({ s, id }: { s: AppState; id: GameId }) {
  const def = games[id];
  const index = s.order.indexOf(id);
  return (
    <div className="tv-frame">
      <header className="tv-header">
        <span className="tv-title">
          {def.emoji} {def.title}
        </span>
        <span className="tv-meta">
          {index >= 0 ? `Spiel ${index + 1} von ${s.order.length} · ` : ''}
          {def.category}
        </span>
      </header>
      <main className="tv-body" key={id}>
        <def.Tv s={s} />
      </main>
    </div>
  );
}

function TvWelcome({ s }: { s: AppState }) {
  return (
    <div className="tv-frame center">
      <h1 className="tv-hero">{eventTitle(s)}</h1>
      <p className="tv-sub">
        {s.order.length} Spiele · {s.teams.length} Teams · ein Gesamtsieger
      </p>
      <div className="tv-grid">
        {s.teams.map((t, i) => (
          <div key={t.id} className="tv-card pop" style={{ ...teamStyle(t), animationDelay: `${i * 100}ms` }}>
            <div className="tv-card-big">{t.emoji}</div>
            <div className="tv-card-name">{t.name}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TvStandings({ s }: { s: AppState }) {
  const played = s.order.filter((id) => s.results[id]).length;
  const next = s.order.find((id) => !s.results[id]);
  return (
    <div className="tv-frame">
      <header className="tv-header">
        <span className="tv-title">📋 Gesamtwertung</span>
        <span className="tv-meta">
          {played} von {s.order.length} Spielen
          {next && s.screen !== 'game' ? ` · als Nächstes: ${games[next].emoji} ${games[next].title}` : ''}
        </span>
      </header>
      <main className="tv-body">
        <StandingsTable s={s} big />
      </main>
    </div>
  );
}

function TvFinale({ s }: { s: AppState }) {
  const rows = useStandings(s);
  // Alle Teams auf Platz 1–3 aufs Podest (bei Gleichstand auch mehrere pro Platz): Sieger in die Mitte,
  // die übrigen abwechselnd links/rechts daneben – so steht z. B. bei zwei Zweiten je einer neben dem Sieger.
  const onPlace = (p: number) => rows.filter((r) => r.place === p);
  const left: typeof rows = [];
  const right: typeof rows = [];
  for (const r of [...onPlace(2), ...onPlace(3)]) (left.length <= right.length ? left : right).push(r);
  const podium = [...left.reverse(), ...onPlace(1), ...right];
  const confetti = themeOf(s).confetti;
  return (
    <div className="tv-frame center">
      <div className="confetti" aria-hidden>
        {Array.from({ length: 24 }, (_, i) => (
          <span key={i} style={{ left: `${(i * 41 + 3) % 100}%`, animationDelay: `${((i * 1.7) % 4).toFixed(2)}s` }}>
            {confetti[i % confetti.length]}
          </span>
        ))}
      </div>
      <h1 className="tv-hero">🏆 Siegerehrung</h1>
      <div className="podium">
        {podium.map(({ team, place, total }) => (
          <div key={team.id} className={`podium-step p${place}`} style={teamStyle(team)}>
            <div className="podium-team">
              <div className="tv-card-big">{team.emoji}</div>
              <TeamTag team={team} big />
              <div className="podium-points">{pointsLabel(total)}</div>
            </div>
            <div className="podium-block">{place}</div>
          </div>
        ))}
      </div>
      <div className="chips">
        {rows.filter((r) => r.place > 3).map(({ team, place, total }) => (
          <div key={team.id} className="chip done" style={teamStyle(team)}>
            {place}. {team.emoji} {team.name} · {total}
          </div>
        ))}
      </div>
    </div>
  );
}
