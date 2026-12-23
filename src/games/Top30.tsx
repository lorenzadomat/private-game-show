import type { Content, Ranking } from '../data/content';
import { getContent, useContent } from '../data/contentStore';
import { displayName, isScoredRank, scoreRounds, TOP30_SIZE, top30Scores as rawScores, usedRanks } from '../logic/games';
import { timerIdle, type TimerState } from '../logic/timer';
import { update } from '../state/store';
import type { AppState, Top30Answer, Top30State } from '../state/types';
import {
  CommitInput,
  QuestionNav,
  QuestionOverview,
  ScoreList,
  TeamTag,
  TimerControls,
  teamStyle,
  TvTimer,
  useRevealSound,
} from '../components/ui';

export function top30Scores(s: AppState, c: Content) {
  return rawScores(c.rankings, s.g.top30.history, s.teams.map((t) => t.id));
}

/** Wurde die Rundenzahl nachträglich verkleinert, gilt die letzte noch vorhandene Runde. */
function clampRound(g: Top30State, rounds: number): Top30State {
  return g.round > rounds ? { ...g, round: Math.max(1, rounds) } : g;
}

const set = (fn: (g: Top30State) => void) =>
  update((d) => {
    d.g.top30 = clampRound(d.g.top30, getContent().settings.top30RoundsPerRanking);
    fn(d.g.top30);
  });

function historyIndex(g: Top30State, rankingId: string, round: number) {
  return g.history.findIndex((r) => r.rankingId === rankingId && r.round === round);
}

function answeredCount(g: Top30State, rankingId: string, round: number) {
  const r = g.history[historyIndex(g, rankingId, round)];
  return r ? Object.keys(r.answers).length : 0;
}

/** Ausgewertete Antworten der aktuellen Runde (nur die schon eingetragenen). */
function currentAnswers(g: Top30State, ranking: Ranking): Record<string, Top30Answer> {
  return scoreRounds(ranking, g.history).get(g.round) ?? {};
}

/** Anzahl gespielter (mindestens angefangener) Runden eines Rankings. */
function playedRounds(g: Top30State, rankingId: string, rounds: number) {
  return Array.from({ length: rounds }, (_, i) => answeredCount(g, rankingId, i + 1)).filter((n) => n > 0).length;
}

const DEFAULT_SECONDS = 60;

function durationSec(g: Top30State) {
  return g.durationSec ?? DEFAULT_SECONDS;
}

function roundTimer(g: Top30State): TimerState {
  return g.timer ?? timerIdle(durationSec(g) * 1000);
}

/** Timer auf die volle Zeit zurück (bei neuer Runde / neuem Ranking). */
function resetTimer(g: Top30State) {
  g.timer = timerIdle(durationSec(g) * 1000);
}

function openRanking(g: Top30State, rankingId: string, rounds: number, teamCount: number) {
  resetTimer(g);
  const firstOpen = Array.from({ length: rounds }, (_, i) => i + 1).find((r) => answeredCount(g, rankingId, r) < teamCount);
  g.rankingId = rankingId;
  g.round = firstOpen ?? rounds;
}

export function Top30Host({ s }: { s: AppState }) {
  const c = useContent();
  const rounds = c.settings.top30RoundsPerRanking;
  const g = clampRound(s.g.top30, rounds);
  const ranking = c.rankings.find((r) => r.id === g.rankingId);
  if (!ranking) return <RankingPicker s={s} />;

  const answers = currentAnswers(g, ranking);
  const usedBefore = usedRanks(ranking, g.history, g.round);
  const usedAll = usedRanks(ranking, g.history, Infinity);
  const isLastRound = g.round >= rounds;
  const anyAnswer = Object.keys(answers).length > 0;

  /** Trägt die Antwort eines Teams ein (oder löscht sie bei leerem Text) – sofort auf dem TV sichtbar. */
  const commit = (teamId: string, text: string) =>
    set((g) => {
      let idx = historyIndex(g, ranking.id, g.round);
      if (idx === -1) {
        if (!text) return;
        g.history.push({ rankingId: ranking.id, round: g.round, answers: {} });
        idx = g.history.length - 1;
      }
      const r = g.history[idx];
      if (text) r.answers[teamId] = { text };
      else delete r.answers[teamId];
      if (Object.keys(r.answers).length === 0) g.history.splice(idx, 1);
    });

  const correctRank = (teamId: string, rank: number | null) =>
    set((g) => {
      const r = g.history[historyIndex(g, ranking.id, g.round)];
      if (r?.answers[teamId]) r.answers[teamId].rank = rank;
    });

  const goRound = (round: number) =>
    set((g) => {
      g.round = round;
      resetTimer(g);
    });
  const closeRanking = () =>
    set((g) => {
      g.rankingId = null;
      resetTimer(g);
    });
  const revealed = !!g.revealed?.includes(ranking.id);
  const toggleReveal = () =>
    set((g) => {
      const list = (g.revealed ??= []);
      if (list.includes(ranking.id)) list.splice(list.indexOf(ranking.id), 1);
      else list.push(ranking.id);
    });

  return (
    <div className="game-grid two">
      <section className="panel">
        <div className="row spread">
          <h2 className="question">{ranking.title}</h2>
          <div className="row">
            {!ranking.verified && (
              <span className="warn-badge" title={ranking.source}>
                ⚠ Liste ungeprüft
              </span>
            )}
            <button className="small" onClick={closeRanking}>
              Ranking wechseln
            </button>
          </div>
        </div>
        <QuestionNav
          index={g.round - 1}
          total={rounds}
          label="Runde"
          status={(i) => {
            const n = answeredCount(g, ranking.id, i + 1);
            return n >= s.teams.length ? 'done' : n > 0 ? 'partial' : undefined;
          }}
          onChange={(i) => goRound(i + 1)}
        />
        <QuestionOverview
          title="Alle Rankings"
          total={c.rankings.length}
          index={c.rankings.indexOf(ranking)}
          status={(i) => {
            const played = playedRounds(g, c.rankings[i].id, rounds);
            return played >= rounds ? 'done' : played > 0 ? 'partial' : undefined;
          }}
          preview={(i) => (
            <>
              {c.rankings[i].title || 'Ohne Titel'}
              <span className="muted small"> · {c.rankings[i].entries.length} Einträge</span>
            </>
          )}
        />
        <RoundTimer g={g} />
        <p className="muted small">Eintrag mit Enter bestätigen (oder aus der Liste wählen) – er erscheint sofort mit Punkten auf dem TV.</p>

        <datalist id="top30-entries">
          {ranking.entries.map((e, i) => (usedBefore.has(i + 1) ? null : <option key={i} value={displayName(e)} />))}
        </datalist>

        <div className="team-inputs">
          {s.teams.map((t) => {
            const a = answers[t.id];
            return (
              <div key={t.id} className={`team-input ${a && a.points > 0 ? 'winner' : ''}`}>
                <TeamTag team={t} />
                <CommitInput list="top30-entries" placeholder="Genannter Eintrag" value={a?.text ?? ''} commitOnPick onCommit={(v) => commit(t.id, v)} />
                <span className="hint">
                  {a && <AnswerHint answer={a} />}
                  {a && (
                    <select
                      value={a.rank ?? ''}
                      onChange={(e) => correctRank(t.id, e.target.value === '' ? null : Number(e.target.value))}
                      title="Platz korrigieren (z. B. bei anderer Schreibweise)"
                    >
                      <option value="">nicht in der Liste</option>
                      {ranking.entries.map((e, i) => (
                        <option key={i} value={i + 1}>
                          {i + 1}. {displayName(e)}
                        </option>
                      ))}
                    </select>
                  )}
                </span>
              </div>
            );
          })}
        </div>

        <div className="actions">
          {!isLastRound ? (
            <button className={anyAnswer ? 'primary' : ''} onClick={() => goRound(g.round + 1)}>
              {anyAnswer ? 'Nächste Runde →' : 'Runde überspringen →'}
            </button>
          ) : (
            <button className="primary" onClick={closeRanking}>
              Ranking abschließen → nächstes wählen
            </button>
          )}
          <button className={isLastRound && !revealed ? 'primary' : ''} onClick={toggleReveal} title="Zeigt auf dem TV alle 30 Plätze mit Namen">
            {revealed ? '🙈 Komplette Liste auf TV verbergen' : '📺 Komplette Top 30 auf TV zeigen'}
          </button>
          {anyAnswer && (
            <button
              className="small"
              onClick={() => {
                if (confirm(`Alle Einträge von Runde ${g.round} löschen?`)) set((g) => void g.history.splice(historyIndex(g, ranking.id, g.round), 1));
              }}
            >
              Runde leeren
            </button>
          )}
        </div>
      </section>

      <aside className="panel">
        <ScoreList s={s} values={top30Scores(s, c)} title="Ranking-Punkte" />
        <h3>Liste (nur für dich)</h3>
        <div className="muted small">Quelle: {ranking.source}</div>
        <ol className="ranking-list">
          {ranking.entries.map((e, i) => (
            <li key={i} className={`${usedAll.has(i + 1) ? 'used' : ''} ${isScoredRank(i + 1) ? '' : 'outside'} ${i === TOP30_SIZE ? 'cut' : ''}`}>
              {displayName(e)}
            </li>
          ))}
        </ol>
      </aside>
    </div>
  );
}

function RoundTimer({ g }: { g: Top30State }) {
  return (
    <TimerControls
      timer={roundTimer(g)}
      durationSec={durationSec(g)}
      onTimer={(t) => set((g) => void (g.timer = t))}
      onDuration={(sec) =>
        set((g) => {
          g.durationSec = sec;
          if (roundTimer(g).endsAt === null) resetTimer(g);
        })
      }
    />
  );
}

function AnswerHint({ answer }: { answer: Top30Answer }) {
  if (answer.rank === null) return <span className="bad">✗ nicht in der Liste</span>;
  if (!isScoredRank(answer.rank)) return <span className="bad">✗ Platz {answer.rank} – nicht in den Top {TOP30_SIZE} → 0</span>;
  if (answer.alreadyUsed) return <span className="bad">⚠ Platz {answer.rank} schon genannt → 0</span>;
  return (
    <span className="good">
      ✓ Platz {answer.rank} → {answer.points} P.
    </span>
  );
}

function RankingPicker({ s }: { s: AppState }) {
  const c = useContent();
  const g = s.g.top30;
  const rounds = c.settings.top30RoundsPerRanking;
  return (
    <div className="game-grid two">
      <section className="panel">
        <h2>Ranking wählen</h2>
        <p className="muted">
          Pro Ranking {rounds} Runden, gespielt werden 2 bis 3 Rankings. Gespielte Rankings lassen sich wieder öffnen, um Runden anzusehen oder zu
          korrigieren. Rankings bearbeiten unter <b>🛠 Inhalte</b>.
        </p>
        <div className="stack">
          {c.rankings.length === 0 && <p className="muted">Noch keine Rankings angelegt.</p>}
          {c.rankings.map((r) => {
            const played = playedRounds(g, r.id, rounds);
            return (
              <button key={r.id} className="ranking-choice" onClick={() => set((g) => openRanking(g, r.id, rounds, s.teams.length))}>
                <span>
                  {played >= rounds ? '✓ ' : ''}
                  {r.title || 'Ohne Titel'}
                </span>
                <span className="muted small">
                  {r.entries.length} Einträge · {played > 0 ? `${played}/${rounds} Runden gespielt` : 'noch nicht gespielt'}
                  {!r.verified && ' · ⚠ ungeprüft'}
                </span>
              </button>
            );
          })}
        </div>
      </section>
      <aside className="panel">
        <ScoreList s={s} values={top30Scores(s, c)} title="Ranking-Punkte" />
      </aside>
    </div>
  );
}

export function Top30Tv({ s }: { s: AppState }) {
  const c = useContent();
  const g = clampRound(s.g.top30, c.settings.top30RoundsPerRanking);
  const ranking = c.rankings.find((r) => r.id === g.rankingId);
  const answers = ranking ? currentAnswers(g, ranking) : {};
  useRevealSound(Object.keys(answers).length);
  const scores = top30Scores(s, c);

  if (!ranking) {
    return (
      <div className="tv-stack">
        <p className="tv-sub">Das nächste Ranking wird gewählt …</p>
        <TvScores s={s} scores={scores} />
      </div>
    );
  }

  return (
    <div className="top30-tv">
      <div className="top30-main">
        <div className="tv-kicker">
          Runde {g.round} von {c.settings.top30RoundsPerRanking}
        </div>
        <TvTimer timer={roundTimer(g)} />
        <h1 className="tv-question">{ranking.title}</h1>
        <div className="tv-rows">
          {s.teams.map((t) => {
            const a = answers[t.id];
            if (!a) {
              return (
                <div key={t.id} className="tv-row waiting" style={teamStyle(t)}>
                  <TeamTag team={t} />
                  <span className="answer-text muted">…</span>
                  <span />
                  <span />
                </div>
              );
            }
            return (
              <div key={`${t.id}-${a.text}`} className={`tv-row pop ${a.points > 0 ? 'winner' : 'loser'}`} style={teamStyle(t)}>
                <TeamTag team={t} />
                <span className="answer-text">{a.text}</span>
                <span className="num muted">{a.rank === null ? 'nicht dabei' : !isScoredRank(a.rank) ? `#${a.rank} – knapp daneben` : a.alreadyUsed ? `#${a.rank} schon weg` : `#${a.rank}`}</span>
                <span className="badge">+{a.points}</span>
              </div>
            );
          })}
        </div>
        <TvScores s={s} scores={scores} />
      </div>
      <Board ranking={ranking} g={g} s={s} revealed={!!g.revealed?.includes(ranking.id)} />
    </div>
  );
}

/**
 * Die Top 30 (Einträge dahinter erscheinen nicht); gefüllt ist, was bis zur aktuellen Runde genannt wurde, in der Farbe des Teams.
 * Aufgedeckt (`revealed`) stehen auch die nicht genannten Einträge da.
 */
function Board({ ranking, g, s, revealed }: { ranking: Ranking; g: Top30State; s: AppState; revealed: boolean }) {
  const owners = new Map<number, string[]>();
  for (const [round, answers] of scoreRounds(ranking, g.history)) {
    if (round > g.round) continue;
    for (const [teamId, a] of Object.entries(answers)) {
      if (a.rank === null || a.alreadyUsed) continue;
      owners.set(a.rank, [...(owners.get(a.rank) ?? []), teamId]);
    }
  }
  return (
    <div className="board">
      {ranking.entries.slice(0, TOP30_SIZE).map((e, i) => {
        const teamIds = owners.get(i + 1);
        const team = teamIds && s.teams.find((t) => t.id === teamIds[0]);
        return (
          <div
            key={i}
            className={`slot ${team ? 'filled' : revealed ? 'revealed' : ''}`}
            // Beim Aufdecken von Platz 30 nach oben bis Platz 1.
            style={team ? teamStyle(team) : revealed ? { animationDelay: `${(TOP30_SIZE - 1 - i) * 70}ms` } : undefined}
          >
            <span className="slot-no">{i + 1}</span>
            <span className="slot-name">
              {team ? `${teamIds.map((id) => s.teams.find((t) => t.id === id)?.emoji).join('')} ${displayName(e)}` : revealed ? displayName(e) : ''}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function TvScores({ s, scores }: { s: AppState; scores: Record<string, number> }) {
  return (
    <div className="chips">
      {s.teams.map((t) => (
        <div key={t.id} className="chip done" style={teamStyle(t)}>
          {t.emoji} {t.name}: {scores[t.id] ?? 0}
        </div>
      ))}
    </div>
  );
}
