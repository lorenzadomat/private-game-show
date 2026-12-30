import type { Content, QuizQuestion } from '../data/content';
import { useContent } from '../data/contentStore';
import { QUIZ_LETTERS, quizScores as rawScores } from '../logic/games';
import { timerIdle, type TimerState } from '../logic/timer';
import { update } from '../state/store';
import type { AppState, QuizState } from '../state/types';
import { QuestionNav, ScoreList, TeamTag, TimerControls, teamStyle, TvTimer, useRevealSound } from '../components/ui';

export function quizScores(s: AppState, c: Content): Record<string, number> {
  return rawScores(
    s.g.quiz,
    c.quizQuestions.map((q) => q.correct),
    s.teams.map((t) => t.id),
  );
}

const set = (fn: (g: QuizState) => void) => update((d) => fn(d.g.quiz));

const DEFAULT_SECONDS = 30;
const durationSec = (g: QuizState) => g.durationSec ?? DEFAULT_SECONDS;
const questionTimer = (g: QuizState): TimerState => g.timer ?? timerIdle(durationSec(g) * 1000);
/** Timer auf die volle Zeit zurück (bei jeder neuen Frage). */
const resetTimer = (g: QuizState) => void (g.timer = timerIdle(durationSec(g) * 1000));

/** „Frage 3 von 10“ – Backup-Fragen zählen nicht mit und heißen „Zusatzfrage“. */
export function quizKicker(questions: QuizQuestion[], i: number): string {
  if (questions[i]?.backup) return 'Zusatzfrage';
  const pos = questions.slice(0, i + 1).filter((q) => !q.backup).length;
  return `Frage ${pos} von ${questions.filter((q) => !q.backup).length}`;
}

export function QuizHost({ s }: { s: AppState }) {
  const c = useContent();
  const questions = c.quizQuestions;
  const g = s.g.quiz;
  if (questions.length === 0) return <p className="muted">Noch keine Quizfragen angelegt – unter 🛠 Inhalte hinzufügen.</p>;
  const i = Math.min(g.index, questions.length - 1);
  const q = questions[i];
  const answers = g.answers[i] ?? {};
  const revealed = !!g.revealed[i];
  const answeredCount = s.teams.filter((t) => answers[t.id] !== undefined).length;

  const goTo = (n: number) =>
    set((g) => {
      g.index = n;
      resetTimer(g);
    });

  const choose = (teamId: string, option: number) =>
    set((g) => {
      const row = (g.answers[i] ??= {});
      // Nochmal auf dieselbe Antwort tippen nimmt die Eingabe zurück.
      if (row[teamId] === option) delete row[teamId];
      else row[teamId] = option;
    });

  return (
    <div className="game-grid two">
      <section className="panel">
        <QuestionNav
          index={i}
          total={questions.length}
          label="Frage"
          status={(n) => (g.revealed[n] ? 'done' : Object.keys(g.answers[n] ?? {}).length > 0 ? 'partial' : undefined)}
          onChange={goTo}
          preview={(n) => (
            <>
              {questions[n].backup && <span className="warn-badge">Backup</span>} {questions[n].question}
              <span className="muted small">
                {' '}
                → {QUIZ_LETTERS[questions[n].correct]}: {questions[n].options[questions[n].correct]}
              </span>
            </>
          )}
        />
        <div className="muted small">
          {quizKicker(questions, i)} {q.backup && <span className="warn-badge">Backup – nur bei Bedarf</span>}
        </div>
        <h2 className="question">{q.question}</h2>
        <ol className="quiz-options">
          {QUIZ_LETTERS.map((letter, o) => (
            <li key={letter} className={o === q.correct ? 'correct' : ''}>
              <b>{letter}</b> {q.options[o] || <span className="muted">(leer)</span>}
              {o === q.correct && <span className="good"> ✓ richtig</span>}
            </li>
          ))}
        </ol>
        {q.note && <div className="muted small">⚠ {q.note}</div>}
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
        <p className="muted small">
          Tipp der Teams vom Zettel antippen – er erscheint sofort auf dem TV. Nochmal antippen nimmt ihn zurück. Welche Antwort richtig ist, zeigt erst „Auflösen“.
        </p>

        <div className="team-inputs">
          {s.teams.map((t) => {
            const chosen = answers[t.id];
            const right = revealed && chosen === q.correct;
            return (
              <div key={t.id} className={`team-input quiz-input ${right ? 'winner' : ''}`}>
                <TeamTag team={t} />
                <div className="quiz-choice">
                  {QUIZ_LETTERS.map((letter, o) => (
                    <button key={letter} className={`small ${chosen === o ? 'primary' : ''}`} onClick={() => choose(t.id, o)}>
                      {letter}
                    </button>
                  ))}
                </div>
                <span className="hint">
                  {chosen === undefined && <span className="muted">noch kein Tipp</span>}
                  {chosen !== undefined && !revealed && <span className="muted">📺 sichtbar</span>}
                  {right && <span className="good">✓ Punkt</span>}
                  {revealed && chosen !== undefined && !right && <span className="bad">✗ falsch</span>}
                </span>
              </div>
            );
          })}
        </div>

        <div className="actions">
          {!revealed ? (
            <button className="primary" onClick={() => set((g) => void (g.revealed[i] = true))}>
              Auflösen ({answeredCount}/{s.teams.length} Tipps)
            </button>
          ) : (
            <button onClick={() => set((g) => void (g.revealed[i] = false))}>Auflösen zurücknehmen</button>
          )}
          <button onClick={() => goTo(i + 1)} disabled={i >= questions.length - 1}>
            {revealed ? 'Nächste Frage →' : 'Frage überspringen →'}
          </button>
        </div>
      </section>
      <aside className="panel">
        <ScoreList s={s} values={quizScores(s, c)} title="Richtige Antworten" />
      </aside>
    </div>
  );
}

export function QuizTv({ s }: { s: AppState }) {
  const c = useContent();
  const questions = c.quizQuestions;
  const g = s.g.quiz;
  const i = Math.min(g.index, questions.length - 1);
  const q = questions[i];
  const answers = g.answers[i] ?? {};
  const revealed = !!g.revealed[i];
  useRevealSound(revealed);
  if (!q) return null;
  const missing = s.teams.filter((t) => answers[t.id] === undefined);

  return (
    <div className="tv-stack">
      <div className="tv-kicker">
        {quizKicker(questions, i)}
      </div>
      <h1 className="tv-question">{q.question}</h1>
      {!revealed && <TvTimer timer={questionTimer(g)} />}
      <div className="tv-quiz">
        {QUIZ_LETTERS.map((letter, o) => {
          const teams = s.teams.filter((t) => answers[t.id] === o);
          const state = revealed ? (o === q.correct ? 'correct pop' : 'wrong') : '';
          return (
            <div key={letter} className={`tv-quiz-option ${state}`}>
              <div className="tv-quiz-label">
                <span className="tv-quiz-letter">{letter}</span>
                <span className="tv-quiz-text">{q.options[o]}</span>
                {revealed && o === q.correct && <span className="tv-quiz-check">✓</span>}
              </div>
              <div className="tv-quiz-teams">
                {teams.map((t) => (
                  <span key={t.id} className="chip done pop" style={teamStyle(t)}>
                    {t.emoji} {t.name}
                    {revealed && o === q.correct && ' +1'}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      {!revealed &&
        (missing.length > 0 ? (
          <div className="chips">
            <span className="tv-sub small">Fehlt noch:</span>
            {missing.map((t) => (
              <span key={t.id} className="chip" style={teamStyle(t)}>
                {t.emoji} {t.name} …
              </span>
            ))}
          </div>
        ) : (
          <p className="tv-sub">Alle Tipps sind da – gleich wird aufgelöst!</p>
        ))}
    </div>
  );
}
