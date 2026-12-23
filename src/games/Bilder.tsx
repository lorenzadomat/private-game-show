import { editContent, useContent } from '../data/contentStore';
import { countTrue, parseNumber } from '../logic/games';
import { isExpired, startTimer, timeLeft, timerIdle } from '../logic/timer';
import { update, useNow } from '../state/store';
import type { AppState, BilderState } from '../state/types';
import { CommitInput, Countdown, Picture, QuestionNav, ScoreList, TeamTag, teamStyle, useRevealSound, useTimerSounds } from '../components/ui';

export function bilderScores(s: AppState): Record<string, number> {
  return countTrue(s.g.bilder.correct, s.teams.map((t) => t.id));
}

const set = (fn: (g: BilderState) => void) => update((d) => fn(d.g.bilder));
const key = (img: number, q: number) => `${img}.${q}`;

/** Wurde das aktuelle Bild unter 🛠 Inhalte gelöscht, gilt das letzte noch vorhandene. */
function clampImage(g: BilderState, count: number): BilderState {
  return g.imageIdx >= count ? { ...g, imageIdx: Math.max(0, count - 1) } : g;
}

export function BilderHost({ s }: { s: AppState }) {
  const c = useContent();
  const { pictureRounds } = c;
  const PICTURE_SECONDS = c.settings.pictureSeconds;
  const g = clampImage(s.g.bilder, pictureRounds.length);
  const round = pictureRounds[g.imageIdx] ?? { src: '', questions: [] };
  const now = useNow(g.phase === 'showing');
  const left = timeLeft(g.timer, now);
  const k = key(g.imageIdx, g.questionIdx);
  const correct = g.correct[k] ?? {};
  const lastQuestion = g.questionIdx >= round.questions.length - 1;

  const goToImage = (n: number) =>
    set((g) => {
      g.imageIdx = n;
      g.phase = 'idle';
      g.questionIdx = 0;
      g.answerShown = false;
      g.pictureShown = false;
      g.timer = timerIdle(PICTURE_SECONDS * 1000);
    });

  const showPicture = () =>
    set((g) => {
      g.phase = 'showing';
      g.answerShown = false;
      g.pictureShown = false;
      g.timer = startTimer(timerIdle(PICTURE_SECONDS * 1000), Date.now());
    });

  const imageStatus = (n: number) => {
    const answered = pictureRounds[n].questions.filter((_, q) => key(n, q) in g.correct).length;
    return answered === 0 ? undefined : answered >= pictureRounds[n].questions.length ? 'done' : 'partial';
  };

  const askQuestion = (n: number) =>
    set((g) => {
      g.phase = 'question';
      g.questionIdx = n;
      g.answerShown = false;
      g.pictureShown = false;
    });

  return (
    <div className="game-grid two">
      <section className="panel">
        <QuestionNav
          index={g.imageIdx}
          total={pictureRounds.length}
          label="Bild"
          status={imageStatus}
          onChange={goToImage}
          preview={(n) => (
            <div className="qoverview-picture">
              <Picture src={pictureRounds[n].src} className="qoverview-thumb" />
              <ul>
                {pictureRounds[n].questions.map((q, qi) => (
                  <li key={qi}>
                    {q.question || <span className="muted">(keine Frage)</span>}
                    {q.answer && <span className="muted small"> → {q.answer}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}
        />

        <div className="picture-row">
          <Picture src={round.src} className="thumb" />
          <div className="stack">
            {g.phase === 'idle' && (
              <>
                <button className="primary huge" onClick={showPicture}>
                  ▶ Bild {PICTURE_SECONDS} s auf TV zeigen
                </button>
                <button className="small" onClick={() => askQuestion(0)}>
                  Ohne Bild direkt zu den Fragen
                </button>
                <label className="field">
                  Anzeigedauer (Sekunden)
                  <CommitInput
                    inputMode="numeric"
                    value={String(PICTURE_SECONDS)}
                    onCommit={(v) => {
                      const n = parseNumber(v);
                      if (n !== null) editContent((d) => void (d.settings.pictureSeconds = Math.round(Math.min(300, Math.max(3, n)))));
                    }}
                  />
                </label>
              </>
            )}
            {g.phase === 'showing' && (
              <>
                <Countdown ms={left} />
                <button className={left === 0 ? 'primary' : ''} onClick={() => askQuestion(0)}>
                  {left === 0 ? 'Frage 1 stellen →' : 'Bild sofort ausblenden & Frage 1 stellen'}
                </button>
              </>
            )}
            {g.phase === 'question' && (
              <>
                <div className="muted">Bild ist ausgeblendet.</div>
                <button className="small" onClick={showPicture}>
                  ↺ Bild nochmal {PICTURE_SECONDS} s zeigen
                </button>
              </>
            )}
          </div>
        </div>

        <div className="question-list">
          {round.questions.map((question, n) => (
            <div key={n} className={`question-item ${g.phase === 'question' && n === g.questionIdx ? 'active' : ''}`}>
              <div>
                <b>Frage {n + 1}:</b> {question.question}
              </div>
              <div className="row spread">
                <div className="solution">Antwort: {question.answer}</div>
                {!(g.phase === 'question' && n === g.questionIdx) && (
                  <button className="small" onClick={() => askQuestion(n)}>
                    {key(g.imageIdx, n) in g.correct ? '✓ ' : ''}Diese Frage auf TV stellen
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {g.phase === 'question' && (
          <>
            <h3>Frage {g.questionIdx + 1}: Wer lag richtig?</h3>
            <div className="toggle-grid">
              {s.teams.map((t) => (
                <button
                  key={t.id}
                  className={`toggle ${correct[t.id] ? 'on' : ''}`}
                  style={teamStyle(t)}
                  onClick={() => set((g) => void ((g.correct[k] ??= {})[t.id] = !correct[t.id]))}
                >
                  <TeamTag team={t} />
                  <span>{correct[t.id] ? '✓ richtig' : '✗ falsch'}</span>
                </button>
              ))}
            </div>
            <div className="actions">
              <button
                className={g.answerShown ? '' : 'primary'}
                onClick={() =>
                  set((g) => {
                    g.answerShown = !g.answerShown;
                    g.pictureShown = false;
                  })
                }
              >
                {g.answerShown ? 'Antwort auf TV ausblenden' : 'Antwort auf TV zeigen'}
              </button>
              {g.answerShown && (
                <button className={g.pictureShown ? 'primary' : ''} onClick={() => set((g) => void (g.pictureShown = !g.pictureShown))}>
                  {g.pictureShown ? '🖼️ Bild auf TV ausblenden' : '🖼️ Bild nochmal auf TV zeigen'}
                </button>
              )}
              {!lastQuestion ? (
                <button onClick={() => askQuestion(g.questionIdx + 1)}>Frage {g.questionIdx + 2} stellen →</button>
              ) : (
                <button onClick={() => goToImage(g.imageIdx + 1)} disabled={g.imageIdx >= pictureRounds.length - 1}>
                  Nächstes Bild →
                </button>
              )}
            </div>
          </>
        )}
      </section>
      <aside className="panel">
        <ScoreList s={s} values={bilderScores(s)} title="Richtige Antworten" />
      </aside>
    </div>
  );
}

export function BilderTv({ s }: { s: AppState }) {
  const c = useContent();
  const { pictureRounds } = c;
  const PICTURE_SECONDS = c.settings.pictureSeconds;
  const g = clampImage(s.g.bilder, pictureRounds.length);
  const round = pictureRounds[g.imageIdx] ?? { src: '', questions: [] };
  const now = useNow(g.phase === 'showing');
  useTimerSounds(g.timer, now);
  useRevealSound(g.answerShown);
  const left = timeLeft(g.timer, now);
  const correct = g.correct[key(g.imageIdx, g.questionIdx)] ?? {};

  if (g.phase === 'idle') {
    return (
      <div className="tv-stack">
        <div className="tv-kicker">
          Bild {g.imageIdx + 1} von {pictureRounds.length}
        </div>
        <h1 className="tv-question big">Gut hinschauen! 👀</h1>
        <p className="tv-sub">Das Bild ist gleich {PICTURE_SECONDS} Sekunden zu sehen. Die Fragen kommen erst danach.</p>
      </div>
    );
  }

  if (g.phase === 'showing') {
    if (isExpired(g.timer, now)) {
      return (
        <div className="tv-stack">
          <h1 className="tv-question big pop">Bild weg! 🙈</h1>
          <p className="tv-sub">Was habt ihr euch gemerkt?</p>
        </div>
      );
    }
    return (
      <div className="tv-picture">
        <Picture src={round.src} className="tv-image" />
        <Countdown ms={left} className="tv-countdown overlay" />
      </div>
    );
  }

  const q = round.questions[g.questionIdx] ?? { question: '', answer: '' };
  if (g.answerShown && g.pictureShown) {
    return (
      <div className="tv-picture with-caption">
        <Picture src={round.src} className="tv-image" />
        <div className="tv-picture-caption pop">
          <span className="muted">{q.question}</span> <b>{q.answer}</b>
        </div>
      </div>
    );
  }
  return (
    <div className="tv-stack">
      <div className="tv-kicker">
        Bild {g.imageIdx + 1} · Frage {g.questionIdx + 1} von {round.questions.length}
      </div>
      <h1 className="tv-question">{q.question}</h1>
      {g.answerShown ? (
        <>
          <div className="tv-answer pop">{q.answer}</div>
          <div className="chips">
            {s.teams.map((t) => (
              <div key={t.id} className={`chip ${correct[t.id] ? 'done' : 'off'}`} style={teamStyle(t)}>
                {t.emoji} {t.name} {correct[t.id] ? '✓' : '✗'}
              </div>
            ))}
          </div>
        </>
      ) : (
        <p className="tv-sub">Schreibt eure Antwort verdeckt auf!</p>
      )}
    </div>
  );
}
