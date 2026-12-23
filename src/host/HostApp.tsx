import { useState } from 'react';
import { StandingsTable } from '../components/Standings';
import { games } from '../games/registry';
import { ALL_GAMES } from '../state/initial';
import { getState, undo, update, useAppState, useUndoCount } from '../state/store';
import type { AppState, GameId, Screen } from '../state/types';
import { themeOf } from '../theme/themes';
import { ContentEditor } from './ContentEditor';
import { GameOrder } from './GameOrder';
import { GameScreen } from './GameScreen';
import { Setup } from './Setup';
import { openTvWindow } from './tvWindow';

/** Was die Spielleitung gerade ansieht – unabhängig davon, was der Fernseher zeigt. */
/** Host-eigene Seiten (Setup, Inhalte) schalten den Fernseher nie um. */
type HostScreen = Screen | 'content';
const hostOnly = (screen: HostScreen): screen is 'setup' | 'content' => screen === 'setup' || screen === 'content';

interface View {
  screen: HostScreen;
  game: GameId | null;
}

export type Navigate = (screen: HostScreen, game?: GameId | null) => void;

const FOLLOW_KEY = 'gameshow-tv-follows';
const VIEW_KEY = 'gameshow-host-view';

// Die Einstellung gilt für alle Steuerungs-Tabs; die eigene Ansicht nur für diesen Tab (übersteht aber ein Neuladen).
function readFollow(): boolean {
  try {
    return localStorage.getItem(FOLLOW_KEY) !== 'false';
  } catch {
    return true;
  }
}

function readView(s: AppState): View {
  try {
    const saved = JSON.parse(sessionStorage.getItem(VIEW_KEY) ?? 'null') as View | null;
    if (saved?.screen) return saved;
  } catch {
    // egal
  }
  return { screen: s.screen, game: s.activeGame };
}

function showOnTv(screen: Screen, game: GameId | null) {
  update((d) => {
    d.screen = screen;
    d.activeGame = screen === 'game' ? game : null;
    d.tvStandings = false;
  });
}

const tvKey = (screen: Screen, game: GameId | null) => (screen === 'game' ? `game:${game}` : screen);

export function HostApp() {
  const s = useAppState();
  const undoCount = useUndoCount();
  const [view, setViewState] = useState<View>(() => readView(s));
  const setView = (v: View) => {
    setViewState(v);
    try {
      sessionStorage.setItem(VIEW_KEY, JSON.stringify(v));
    } catch {
      // egal
    }
  };
  const [follow, setFollowState] = useState(readFollow);

  const setFollow = (on: boolean) => {
    setFollowState(on);
    try {
      localStorage.setItem(FOLLOW_KEY, String(on));
    } catch {
      // egal
    }
  };

  // Setup und Inhalte schalten den Fernseher nie um – so lässt sich mitten im Spiel umplanen.
  const navigate: Navigate = (screen, game = null) => {
    setView({ screen, game });
    if (follow && !hostOnly(screen)) showOnTv(screen, game);
  };

  // Macht das Rückgängig einen TV-Wechsel rückgängig, geht die Steuerung mit (sonst zeigen beide etwas anderes).
  const onUndo = () => {
    const before = tvKey(s.screen, s.activeGame);
    undo();
    const after = getState();
    if (follow && tvKey(after.screen, after.activeGame) !== before) setView({ screen: after.screen, game: after.activeGame });
  };

  const isView = (screen: HostScreen, game: GameId | null = null) => view.screen === screen && (screen !== 'game' || view.game === game);
  const isLive = (screen: HostScreen, game: GameId | null = null) => s.screen === screen && (screen !== 'game' || s.activeGame === game);
  const viewIsLive = hostOnly(view.screen) || isLive(view.screen, view.game);

  const tvOptions: { key: string; label: string }[] = [
    { key: 'setup', label: '👋 Willkommen' },
    { key: 'overview', label: '📋 Gesamtwertung' },
    ...[...s.order, ...ALL_GAMES.filter((id) => !s.order.includes(id))].map((id) => {
      const i = s.order.indexOf(id);
      return { key: `game:${id}`, label: `${i >= 0 ? `${i + 1}. ` : ''}${games[id].emoji} ${games[id].title}${i < 0 ? ' (übersprungen)' : ''}` };
    }),
    { key: 'finale', label: '🏆 Siegerehrung' },
  ];

  const onTvSelect = (key: string) => {
    if (key.startsWith('game:')) showOnTv('game', key.slice(5) as GameId);
    else showOnTv(key as Screen, null);
  };

  const tab = (screen: HostScreen, game: GameId | null, label: string) => (
    <button key={screen === 'game' ? `game:${game}` : screen} className={`tab ${isView(screen, game) ? 'active' : ''}`} onClick={() => navigate(screen, game)}>
      {label}
      {!hostOnly(screen) && isLive(screen, game) && <span className="live-dot" title="Läuft gerade auf dem TV" />}
    </button>
  );

  return (
    <div className="host">
      <div className="host-top">
        <header className="host-bar">
          <div className="brand">
            {themeOf(s).emoji} Spieleabend
          </div>
          <nav>
            {tab('setup', null, '⚙️ Setup')}
            {tab('content', null, '🛠 Inhalte')}
            {tab('overview', null, '📋 Wertung')}
            {s.order.map((id, i) => tab('game', id, `${i + 1}. ${games[id].emoji} ${games[id].title}${s.results[id] ? ' ✓' : ''}`))}
            {tab('finale', null, '🏆 Finale')}
          </nav>
          <div className="bar-actions">
            <button onClick={onUndo} disabled={undoCount === 0} title="Letzte Änderung rückgängig machen">
              ↶ Rückgängig
            </button>
          </div>
        </header>

        <div className={`tv-bar ${viewIsLive ? '' : 'diverged'}`}>
          <label className="row tight">
            <span>📺 Auf dem TV:</span>
            <select value={tvKey(s.screen, s.activeGame)} onChange={(e) => onTvSelect(e.target.value)}>
              {tvOptions.map((o) => (
                <option key={o.key} value={o.key}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
          {!viewIsLive && !hostOnly(view.screen) && (
            <button className="primary small" onClick={() => !hostOnly(view.screen) && showOnTv(view.screen, view.game)}>
              Diese Ansicht auf den TV
            </button>
          )}
          {s.screen === 'game' && (
            <button className={`small ${s.tvStandings ? 'primary' : ''}`} onClick={() => update((d) => void (d.tvStandings = !d.tvStandings))}>
              {s.tvStandings ? 'Wertung ausblenden' : 'Wertung einblenden'}
            </button>
          )}
          <label className="row tight small" title="Aus: Du kannst in Ruhe vorbereiten, der TV bleibt, wo er ist.">
            <input type="checkbox" checked={follow} onChange={(e) => setFollow(e.target.checked)} />
            TV folgt meiner Auswahl
          </label>
          <span className="grow" />
          <button className="small" onClick={openTvWindow}>
            TV-Fenster öffnen
          </button>
        </div>
      </div>

      <main className="host-main">
        {view.screen === 'setup' && <Setup s={s} onStart={() => navigate('overview')} />}
        {view.screen === 'content' && <ContentEditor />}
        {view.screen === 'overview' && <Overview s={s} navigate={navigate} />}
        {view.screen === 'game' && view.game && <GameScreen key={view.game} s={s} id={view.game} navigate={navigate} />}
        {view.screen === 'finale' && <Finale s={s} />}
      </main>
    </div>
  );
}

function Overview({ s, navigate }: { s: AppState; navigate: Navigate }) {
  const next = s.order.find((id) => !s.results[id]);
  const played = s.order.filter((id) => s.results[id]).length;
  return (
    <div className="overview">
      <section className="panel">
        <h2>
          Gesamtwertung{' '}
          <span className="muted">
            · {played} von {s.order.length} Spielen gewertet
          </span>
        </h2>
        <StandingsTable s={s} />
      </section>
      <div className="actions">
        {next ? (
          <button className="primary huge" onClick={() => navigate('game', next)}>
            Nächstes offenes Spiel: {games[next].emoji} {games[next].title} →
          </button>
        ) : (
          <button className="primary huge" onClick={() => navigate('finale')}>
            🏆 Zur Siegerehrung
          </button>
        )}
      </div>
      <section className="panel">
        <h2>Spiele</h2>
        <p className="muted small">
          Jedes Spiel lässt sich jederzeit öffnen, verschieben oder überspringen. Übersprungene Spiele zählen nicht in die Wertung.
        </p>
        <GameOrder s={s} onOpen={(id) => navigate('game', id)} />
      </section>
    </div>
  );
}

function Finale({ s }: { s: AppState }) {
  return (
    <div className="overview">
      <section className="panel">
        <h2>🏆 Siegerehrung</h2>
        <StandingsTable s={s} />
      </section>
    </div>
  );
}
