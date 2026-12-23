import type { Content } from '../data/content';
import { useContent } from '../data/contentStore';
import { closestTeams, countTrue, parseNumber } from '../logic/games';
import { timerIdle, type TimerState } from '../logic/timer';
import { update } from '../state/store';
import type { AppState, SchaetzenState } from '../state/types';
import { CommitInput, fmt, QuestionNav, ScoreList, TeamTag, TimerControls, teamStyle, TvTimer, useRevealSound } from '../components/ui';

export function schaetzenScores(s: AppState, c: Content): Record<string, number> {
  const g = s.g.schaetzen;
  const won: Record<string, Record<string, boolean>> = {};
  c.estimateQuestions.forEach((q, i) => {
    if (!g.revealed[i]) return;
    won[i] = Object.fromEntries(closestTeams(q.answer, g.guesses[i] ?? {}).map((id) => [id, true]));
  });
  return countTrue(won, s.teams.map((t) => t.id));
}

const set = (fn: (g: SchaetzenState) => void) => update((d) => fn(d.g.schaetzen));

const DEFAULT_SECONDS = 30;
const durationSec = (g: SchaetzenState) => g.durationSec ?? DEFAULT_SECONDS;
const questionTimer = (g: SchaetzenState): TimerState => g.timer ?? timerIdle(durationSec(g) * 1000);
/** Timer auf die volle Zeit zurück (bei jeder neuen Frage). */
const resetTimer = (g: SchaetzenState) => void (g.timer = timerIdle(durationSec(g) * 1000));

function NoQuestions() {
  return <p className="muted">Noch keine Schätzfragen angelegt – unter 🛠 Inhalte hinzufügen.</p>;
}

export function SchaetzenHost({ s }: { s: AppState }) {
  const c = useContent();
  const questions = c.estimateQuestions;
  const g = s.g.schaetzen;
  if (questions.length === 0) return <NoQuestions />;
  const i = Math.min(g.index, questions.length - 1);
  const q = questions[i];
  const guesses = g.guesses[i] ?? {};
  const revealed = !!g.revealed[i];
  const winners = revealed ? closestTeams(q.answer, guesses) : [];

  return (
    <div className="game-grid two">
      <section className="panel">
        <QuestionNav
          index={i}
          total={questions.length}
          label="Frage"
          status={(n) => (g.revealed[n] ? 'done' : Object.values(g.guesses[n] ?? {}).some((v) => v.trim()) ? 'partial' : undefined)}
          onChange={(n) =>
            set((g) => {
              g.index = n;
              resetTimer(g);
            })
          }
          preview={(n) => (
            <>
              {questions[n].question}
              <span className="muted small"> → {questions[n].display || fmt(questions[n].answer)}</span>
            </>
          )}
        />
        <h2 className="question">{q.question}</h2>
        <div className="solution">
          Lösung: <b>{q.display || fmt(q.answer, 3)}</b>
          {q.note && <div className="muted small">⚠ {q.note}</div>}
        </div>
        <TimerControls
          timer={questionTimer(g)}
          durationSec={durationSec(g)}
          onTimer={(t) => set((g) => void (g.timer = t))}
          onDuration={(sec) =>
            set((g) => {
              g.durationSec = sec;
              if (questionTimer(g).endsAt === null) resetTimer(g);
            })
          }
        />
        <p className="muted small">Schätzung mit Enter bestätigen – sie erscheint sofort auf dem TV. Wer am nächsten dran ist, zeigt erst „Aufdecken“.</p>

        <div className="team-inputs">
          {s.teams.map((t) => {
            const raw = guesses[t.id] ?? '';
            const n = parseNumber(raw);
            return (
              <div key={t.id} className={`team-input ${winners.includes(t.id) ? 'winner' : ''}`}>
                <TeamTag team={t} />
                <CommitInput
                  inputMode="decimal"
                  placeholder="Schätzung"
                  value={raw}
                  onCommit={(v) =>
                    set((g) => {
                      const row = (g.guesses[i] ??= {});
                      if (v) row[t.id] = v;
                      else delete row[t.id];
                    })
                  }
                />
                <span className="hint">
                  {raw && n === null && <span className="bad">⚠ keine Zahl</span>}
                  {raw && n !== null && !revealed && <span className="muted">📺 sichtbar</span>}
                  {revealed && n !== null && `Δ ${fmt(Math.abs(n - q.answer), 2)}`}
                  {winners.includes(t.id) && <span className="good"> ✓ Punkt</span>}
                </span>
              </div>
            );
          })}
        </div>

        <div className="actions">
          {!revealed ? (
            <button className="primary" onClick={() => set((g) => void (g.revealed[i] = true))}>
              Aufdecken & auswerten
            </button>
          ) : (
            <button onClick={() => set((g) => void (g.revealed[i] = false))}>Aufdecken zurücknehmen</button>
          )}
          <button
            onClick={() =>
              set((g) => {
                g.index = i + 1;
                resetTimer(g);
              })
            }
            disabled={i >= questions.length - 1}
          >
            {revealed ? 'Nächste Frage →' : 'Frage überspringen →'}
          </button>
        </div>
      </section>
      <aside className="panel">
        <ScoreList s={s} values={schaetzenScores(s, c)} title="Gewonnene Fragen" />
      </aside>
    </div>
  );
}

export function SchaetzenTv({ s }: { s: AppState }) {
  const c = useContent();
  const questions = c.estimateQuestions;
  const g = s.g.schaetzen;
  const i = Math.min(g.index, questions.length - 1);
  const q = questions[i];
  const guesses = g.guesses[i] ?? {};
  const revealed = !!g.revealed[i];
  useRevealSound(revealed);
  if (!q) return null;
  const winners = revealed ? closestTeams(q.answer, guesses) : [];

  const rows = s.teams.map((t) => ({ t, raw: guesses[t.id] ?? '', n: parseNumber(guesses[t.id] ?? '') }));
  // Erst nach dem Aufdecken nach Nähe zur Lösung sortieren.
  if (revealed) rows.sort((a, b) => (a.n === null ? 1 : b.n === null ? -1 : Math.abs(a.n - q.answer) - Math.abs(b.n - q.answer)));

  return (
    <div className="tv-stack">
      <div className="tv-kicker">
        Frage {i + 1} von {questions.length}
      </div>
      <h1 className="tv-question">{q.question}</h1>
      {!revealed && <TvTimer timer={questionTimer(g)} />}
      {revealed ? <div className="tv-answer pop">{q.display || fmt(q.answer, 3)}</div> : <p className="tv-sub">Schreibt eure Schätzung verdeckt auf!</p>}
      <div className="tv-rows">
        {rows.map(({ t, raw, n }) => (
          <div
            key={t.id}
            className={`tv-row ${revealed ? (winners.includes(t.id) ? 'winner' : 'loser') : n === null ? 'waiting' : ''}`}
            style={teamStyle(t)}
          >
            <TeamTag team={t} />
            <span key={n ?? raw} className={`num ${n !== null ? 'pop' : 'muted'}`}>
              {n !== null ? fmt(n, 2) : raw ? 'keine Zahl' : '…'}
            </span>
            <span className="num muted">{revealed && n !== null ? `Δ ${fmt(Math.abs(n - q.answer), 2)}` : ''}</span>
            <span className="badge">{winners.includes(t.id) ? '+1' : ''}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
