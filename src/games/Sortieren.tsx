import type { Content, SortItem } from '../data/content';
import { useContent } from '../data/contentStore';
import { orderLetter, orderMatches, parseOrder, sortierenScores as rawScores } from '../logic/games';
import { update } from '../state/store';
import type { AppState, SortierenState } from '../state/types';
import { CommitInput, pointsLabel, QuestionNav, ScoreList, SubmittedChips, TeamTag, teamStyle, useRevealSound } from '../components/ui';

export function sortierenScores(s: AppState, c: Content): Record<string, number> {
  return rawScores(
    s.g.sortieren,
    c.sortRounds.map((r) => r.items.length),
    s.teams.map((t) => t.id),
  );
}

const set = (fn: (g: SortierenState) => void) => update((d) => fn(d.g.sortieren));

const PARTNERS = ['Partner 1', 'Partner 2'] as const;

/** Bild mit Buchstabe; ohne Bild nur der Text. */
function ItemCard({ item, i, small }: { item: SortItem; i: number; small?: boolean }) {
  return (
    <div className={`sort-card ${small ? 'small' : ''}`}>
      <div className="sort-letter">{orderLetter(i)}</div>
      {item.src ? <img src={item.src} alt="" /> : <div className="sort-text-only">{item.label}</div>}
      {item.src && item.label && <div className="sort-label">{item.label}</div>}
    </div>
  );
}

/** Reihenfolge als Buchstaben; gleiche Positionen wie beim Partner sind markiert. */
function Sequence({ order, other }: { order: number[] | null; other: number[] | null }) {
  if (!order) return <span className="muted">–</span>;
  return (
    <span className="seq">
      {order.map((x, k) => (
        <span key={k} className={`seq-item ${other && other[k] === x ? 'match' : ''}`}>
          {orderLetter(x)}
        </span>
      ))}
    </span>
  );
}

function NoRounds() {
  return <p className="muted">Noch keine Kategorien angelegt – unter 🛠 Inhalte hinzufügen.</p>;
}

export function SortierenHost({ s }: { s: AppState }) {
  const c = useContent();
  const rounds = c.sortRounds;
  const g = s.g.sortieren;
  if (rounds.length === 0) return <NoRounds />;
  const i = Math.min(g.index, rounds.length - 1);
  const round = rounds[i];
  const count = round.items.length;
  const orders = g.orders[i] ?? {};
  const revealed = !!g.revealed[i];
  const example = round.items.map((_, k) => orderLetter(k)).join('');

  const setOrder = (teamId: string, p: 0 | 1, v: string) =>
    set((g) => {
      const row = (g.orders[i] ??= {});
      const pair: [string, string] = row[teamId] ?? ['', ''];
      pair[p] = v;
      if (pair[0] || pair[1]) row[teamId] = pair;
      else delete row[teamId];
    });

  return (
    <div className="game-grid two">
      <section className="panel">
        <QuestionNav
          index={i}
          total={rounds.length}
          label="Kategorie"
          status={(n) => (g.revealed[n] ? 'done' : Object.keys(g.orders[n] ?? {}).length > 0 ? 'partial' : undefined)}
          onChange={(n) => set((g) => void (g.index = n))}
          preview={(n) => (
            <>
              {rounds[n].category} <span className="muted small">({rounds[n].items.map((it) => it.label).join(', ')})</span>
            </>
          )}
        />
        <h2 className="question">{round.category}</h2>
        {round.hint && <p className="muted">{round.hint}</p>}
        <div className="sort-items in-host">
          {round.items.map((it, k) => (
            <ItemCard key={k} item={it} i={k} small />
          ))}
        </div>
        <p className="muted small">
          Beide Partner schreiben getrennt ihre Reihenfolge auf (z. B. <code>{example}</code>). Hier eintragen – Buchstaben oder Zahlen, mit oder ohne
          Leerzeichen. Die Reihenfolgen erscheinen erst nach „Auflösen“ auf dem TV.
        </p>

        <div className="team-inputs">
          {s.teams.map((t) => {
            const raw = orders[t.id] ?? ['', ''];
            const parsed = [parseOrder(raw[0], count), parseOrder(raw[1], count)] as const;
            return (
              <div key={t.id} className="team-input sort-input">
                <TeamTag team={t} />
                {PARTNERS.map((label, p) => (
                  <CommitInput
                    key={p}
                    placeholder={label}
                    value={raw[p]}
                    className={raw[p] && !parsed[p] ? 'invalid' : ''}
                    onCommit={(v) => setOrder(t.id, p as 0 | 1, v.toUpperCase())}
                  />
                ))}
                <span className="hint">
                  {raw.some((v, p) => v && !parsed[p]) ? (
                    <span className="bad">⚠ {count} verschiedene Buchstaben nötig</span>
                  ) : parsed[0] && parsed[1] ? (
                    <span className={revealed ? 'good' : 'muted'}>{orderMatches(parsed[0], parsed[1])} gleich</span>
                  ) : null}
                </span>
              </div>
            );
          })}
        </div>

        <div className="actions">
          <button className={revealed ? '' : 'primary'} onClick={() => set((g) => void (g.revealed[i] = !revealed))}>
            {revealed ? 'Auflösung auf TV ausblenden' : 'Auflösen & auf TV zeigen'}
          </button>
          <button onClick={() => set((g) => void (g.index = i + 1))} disabled={i >= rounds.length - 1}>
            {revealed ? 'Nächste Kategorie →' : 'Kategorie überspringen →'}
          </button>
        </div>
      </section>
      <aside className="panel">
        <ScoreList s={s} values={sortierenScores(s, c)} title="Gleiche Positionen" />
      </aside>
    </div>
  );
}

export function SortierenTv({ s }: { s: AppState }) {
  const c = useContent();
  const rounds = c.sortRounds;
  const g = s.g.sortieren;
  const i = Math.min(g.index, rounds.length - 1);
  const revealed = !!g.revealed[i];
  useRevealSound(revealed);
  const round = rounds[i];
  if (!round) return null;
  const count = round.items.length;
  const orders = g.orders[i] ?? {};
  const parsed = (id: string) => {
    const raw = orders[id] ?? ['', ''];
    return [parseOrder(raw[0], count), parseOrder(raw[1], count)] as const;
  };
  const totals = sortierenScores(s, c);

  return (
    <div className="tv-stack">
      <div className="tv-kicker">
        Kategorie {i + 1} von {rounds.length}
      </div>
      <h1 className="tv-question">{round.category}</h1>
      {round.hint && <p className="tv-sub">{round.hint}</p>}
      <div className={`sort-items ${revealed ? 'compact' : ''}`}>
        {round.items.map((it, k) => (
          <ItemCard key={k} item={it} i={k} small={revealed} />
        ))}
      </div>
      {!revealed ? (
        <>
          <p className="tv-sub">Jeder schreibt für sich seine Reihenfolge auf – nicht abschauen! 🤫</p>
          <SubmittedChips s={s} done={(id) => parsed(id).every(Boolean)} />
        </>
      ) : (
        <div className="tv-rows">
          {s.teams.map((t) => {
            const [a, b] = parsed(t.id);
            const n = orderMatches(a, b);
            return (
              <div key={t.id} className={`tv-row sort-row pop ${n === count ? 'winner' : n === 0 ? 'loser' : ''}`} style={teamStyle(t)}>
                <TeamTag team={t} />
                <Sequence order={a} other={b} />
                <Sequence order={b} other={a} />
                <span className="badge" title={pointsLabel(totals[t.id] ?? 0)}>
                  +{n}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
