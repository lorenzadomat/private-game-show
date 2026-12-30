import { useEffect, useState, type ReactNode } from 'react';
import { CommitInput, fmt, Picture } from '../components/ui';
import { defaultContent, type Content } from '../data/content';
import { deleteImage, editContent, replaceContent, uploadImage, useContent, useSaveStatus } from '../data/contentStore';
import { displayName, parseNumber, QUIZ_LETTERS, TOP30_SIZE, updateDisplay } from '../logic/games';

type Section = 'top30' | 'wasser' | 'sortieren' | 'quiz' | 'schaetzen' | 'bilder' | 'gleich' | 'pantomime' | 'minute' | 'allgemein';

const SECTIONS: { id: Section; label: string }[] = [
  { id: 'top30', label: '📊 Top 30' },
  { id: 'wasser', label: '💧 Blind eingeschenkt' },
  { id: 'sortieren', label: '🔀 Gleich sortiert' },
  { id: 'quiz', label: '❓ A, B, C oder D?' },
  { id: 'schaetzen', label: '🔢 Schätzspiel' },
  { id: 'bilder', label: '🖼️ Bilder-Quiz' },
  { id: 'gleich', label: '🧠 Gleich gedacht' },
  { id: 'pantomime', label: '🎭 Pantomime' },
  { id: 'minute', label: '⏱️ Perfekte Minute' },
  { id: 'allgemein', label: '⚙️ Allgemein' },
];

function move<T>(list: T[], i: number, delta: number) {
  const j = i + delta;
  if (j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
}

export function ContentEditor() {
  const c = useContent();
  const [section, setSection] = useState<Section>('top30');

  return (
    <div className="content-editor">
      <div className="row spread">
        <h1>🛠 Inhalte</h1>
        <SaveIndicator />
      </div>
      <p className="muted small">
        Alles wird automatisch gespeichert (im Projektordner unter <code>data/</code>) und ist nach einem Neustart wieder da. Änderungen gelten sofort –
        auch im laufenden Spiel. Wer mitten im Spiel Fragen löscht oder verschiebt, verschiebt damit auch schon eingetragene Antworten.
      </p>
      <div className="section-tabs">
        {SECTIONS.map((sec) => (
          <button key={sec.id} className={`tab ${section === sec.id ? 'active' : ''}`} onClick={() => setSection(sec.id)}>
            {sec.label}
          </button>
        ))}
      </div>
      {section === 'top30' && <RankingsEditor c={c} />}
      {section === 'wasser' && <WaterEditor c={c} />}
      {section === 'sortieren' && <SortEditor c={c} />}
      {section === 'quiz' && <QuizEditor c={c} />}
      {section === 'schaetzen' && <EstimateEditor c={c} />}
      {section === 'bilder' && <PictureEditor c={c} />}
      {section === 'gleich' && (
        <Panel title="Kategorien" hint="Eine Kategorie pro Zeile, in Spielreihenfolge.">
          <LinesEditor value={c.sameThoughtCategories} onChange={(v) => editContent((d) => void (d.sameThoughtCategories = v))} rows={14} numbered />
        </Panel>
      )}
      {section === 'pantomime' && (
        <Panel title="Notfallbegriffe" hint="Ein Begriff pro Zeile. Die Teams schreiben ihre eigenen Begriffe auf Zettel – diese hier sind die Reserve.">
          <LinesEditor value={c.pantomimeEmergencyTerms} onChange={(v) => editContent((d) => void (d.pantomimeEmergencyTerms = v))} rows={14} />
        </Panel>
      )}
      {section === 'minute' && (
        <Panel title="Zielzeiten" hint="Eine Runde pro Zahl, in Sekunden, mit Komma getrennt (z. B. 30, 60, 90).">
          <CommitInput
            value={c.minuteTargets.join(', ')}
            onCommit={(v) =>
              editContent(
                (d) =>
                  void (d.minuteTargets = v
                    .split(/[,;\s]+/)
                    .map((x) => parseNumber(x))
                    .filter((x): x is number => x !== null && x > 0)),
              )
            }
          />
        </Panel>
      )}
      {section === 'allgemein' && <GeneralEditor c={c} />}
    </div>
  );
}

function SaveIndicator() {
  const { status, error } = useSaveStatus();
  if (status === 'error') return <span className="bad small">⚠ {error}</span>;
  if (status === 'saved') return <span className="good small">✓ Gespeichert</span>;
  return <span className="muted small">Speichert …</span>;
}

function Panel({ title, hint, children, actions }: { title: string; hint?: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="panel">
      <div className="row spread">
        <h2>{title}</h2>
        {actions}
      </div>
      {hint && <p className="muted small">{hint}</p>}
      {children}
    </section>
  );
}

/** Textfeld „ein Eintrag pro Zeile“. Leere Zeilen werden ignoriert, Tippen wird nicht gestört. */
function LinesEditor({ value, onChange, rows = 10, numbered }: { value: string[]; onChange: (v: string[]) => void; rows?: number; numbered?: boolean }) {
  const [text, setText] = useState(value.join('\n'));
  const parse = (t: string) =>
    t
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

  // Von außen geändert (z. B. anderes Ranking gewählt)? Dann übernehmen.
  useEffect(() => {
    if (parse(text).join('\n') !== value.join('\n')) setText(value.join('\n'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <div className={numbered ? 'lines-editor numbered' : 'lines-editor'}>
      <textarea
        rows={rows}
        value={text}
        spellCheck={false}
        onChange={(e) => {
          setText(e.target.value);
          const next = parse(e.target.value);
          if (next.join('\n') !== value.join('\n')) onChange(next);
        }}
      />
      {numbered && (
        <ol className="lines-preview">
          {value.map((v, i) => (
            <li key={i}>{displayName(v)}</li>
          ))}
        </ol>
      )}
      <div className="muted small">{value.length} Einträge</div>
    </div>
  );
}

// ---------- Top 30 ----------

function RankingsEditor({ c }: { c: Content }) {
  const [selected, setSelected] = useState(0);
  const idx = Math.min(selected, c.rankings.length - 1);
  const r = c.rankings[idx];
  const edit = (fn: (r: Content['rankings'][number]) => void) => editContent((d) => fn(d.rankings[idx]));

  return (
    <div className="editor-grid">
      <section className="panel">
        <h2>Rankings</h2>
        <div className="stack">
          {c.rankings.map((rk, i) => (
            <button key={rk.id} className={`ranking-choice ${i === idx ? 'active' : ''}`} onClick={() => setSelected(i)}>
              <span>{rk.title || 'Ohne Titel'}</span>
              <span className="muted small">
                {rk.entries.length} Einträge {rk.verified ? '· ✓ geprüft' : '· ⚠ ungeprüft'}
              </span>
            </button>
          ))}
        </div>
        <button
          onClick={() => {
            editContent((d) => void d.rankings.push({ id: `r${Date.now()}`, title: 'Neues Ranking', source: '', verified: false, entries: [] }));
            setSelected(c.rankings.length);
          }}
        >
          + Ranking hinzufügen
        </button>
      </section>

      {r ? (
        <Panel
          title="Ranking bearbeiten"
          actions={
            <div className="row tight">
              <button className="small" disabled={idx === 0} onClick={() => (editContent((d) => move(d.rankings, idx, -1)), setSelected(idx - 1))}>
                ↑
              </button>
              <button
                className="small"
                disabled={idx === c.rankings.length - 1}
                onClick={() => (editContent((d) => move(d.rankings, idx, 1)), setSelected(idx + 1))}
              >
                ↓
              </button>
              <button
                className="small danger"
                onClick={() => {
                  if (confirm(`Ranking „${r.title}“ löschen?`)) editContent((d) => void d.rankings.splice(idx, 1));
                }}
              >
                Löschen
              </button>
            </div>
          }
        >
          <label className="field">
            Titel (so steht es auf dem TV)
            <input value={r.title} onChange={(e) => edit((r) => void (r.title = e.target.value))} />
          </label>
          <label className="field">
            Quelle (nur für dich)
            <input value={r.source} onChange={(e) => edit((r) => void (r.source = e.target.value))} />
          </label>
          <label className="row tight field-inline">
            <input type="checkbox" checked={r.verified} onChange={(e) => edit((r) => void (r.verified = e.target.checked))} />
            Liste ist gegen die Quelle geprüft
          </label>
          <div className="field">
            <span>
              Einträge – Platz 1 zuerst, einer pro Zeile. Andere Schreibweisen mit <code>|</code> anhängen, z. B. <code>München|Muenchen</code>.
            </span>
            <LinesEditor value={r.entries} onChange={(v) => edit((r) => void (r.entries = v))} rows={30} numbered />
            <span className="muted small">
              Nur die ersten {TOP30_SIZE} Plätze bringen Punkte. Weitere Einträge sind optional: Nennt ein Team so einen, sieht man, auf welchem
              Platz es gelandet wäre.
            </span>
            {r.entries.length < TOP30_SIZE && (
              <span className="bad small">
                Hinweis: Die Liste hat nur {r.entries.length} statt mindestens {TOP30_SIZE} Einträge.
              </span>
            )}
          </div>
        </Panel>
      ) : (
        <section className="panel muted">Noch keine Rankings.</section>
      )}
    </div>
  );
}

// ---------- Schätzspiel ----------

function EstimateEditor({ c }: { c: Content }) {
  return (
    <Panel
      title={`Schätzfragen (${c.estimateQuestions.length})`}
      hint="„Anzeige“ ist, wie die Lösung auf dem TV erscheint (leer = die Zahl). Der Hinweis ist nur für dich sichtbar."
      actions={<button onClick={() => editContent((d) => void d.estimateQuestions.push({ question: '', answer: 0, display: '' }))}>+ Frage</button>}
    >
      <div className="stack">
        {c.estimateQuestions.map((q, i) => (
          <div key={i} className="edit-card">
            <div className="edit-card-head">
              <b>Frage {i + 1}</b>
              <ItemActions list="estimateQuestions" i={i} total={c.estimateQuestions.length} />
            </div>
            <input
              placeholder="Frage"
              value={q.question}
              onChange={(e) => editContent((d) => void (d.estimateQuestions[i].question = e.target.value))}
            />
            <div className="edit-row">
              <label className="field">
                Lösung (Zahl)
                <CommitInput
                  inputMode="decimal"
                  value={String(q.answer)}
                  onCommit={(v) => {
                    const n = parseNumber(v);
                    if (n === null) return;
                    editContent((d) => {
                      const eq = d.estimateQuestions[i];
                      // Steht die alte Zahl in der Anzeige, wird sie mitgeändert – sonst zeigte der TV die alte Lösung.
                      eq.display = updateDisplay(eq.display, eq.answer, n, (x) => fmt(x, 3));
                      eq.answer = n;
                    });
                  }}
                />
              </label>
              <label className="field">
                Anzeige auf dem TV
                <input
                  placeholder={fmt(q.answer, 3)}
                  value={q.display}
                  onChange={(e) => editContent((d) => void (d.estimateQuestions[i].display = e.target.value))}
                />
              </label>
              <label className="field grow">
                Hinweis (nur für dich)
                <input value={q.note ?? ''} onChange={(e) => editContent((d) => void (d.estimateQuestions[i].note = e.target.value || undefined))} />
              </label>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

// ---------- A, B, C oder D? ----------

function QuizEditor({ c }: { c: Content }) {
  return (
    <Panel
      title={`Quizfragen (${c.quizQuestions.length})`}
      hint="Vier Antworten pro Frage; den Punkt vor die richtige setzen. Der Hinweis ist nur für dich sichtbar. Backup-Fragen am besten ans Ende schieben."
      actions={<button onClick={() => editContent((d) => void d.quizQuestions.push({ question: '', options: ['', '', '', ''], correct: 0 }))}>+ Frage</button>}
    >
      <div className="stack">
        {c.quizQuestions.map((q, i) => (
          <div key={i} className="edit-card">
            <div className="edit-card-head">
              <b>Frage {i + 1}</b>
              <label className="field inline">
                <input type="checkbox" checked={!!q.backup} onChange={(e) => editContent((d) => void (d.quizQuestions[i].backup = e.target.checked || undefined))} />
                Backup (nur bei Bedarf, zählt auf dem TV nicht mit)
              </label>
              <ItemActions list="quizQuestions" i={i} total={c.quizQuestions.length} />
            </div>
            <input placeholder="Frage" value={q.question} onChange={(e) => editContent((d) => void (d.quizQuestions[i].question = e.target.value))} />
            <div className="quiz-edit-options">
              {QUIZ_LETTERS.map((letter, o) => (
                <label key={letter} className={`quiz-edit-option ${q.correct === o ? 'correct' : ''}`}>
                  <input
                    type="radio"
                    name={`quiz-correct-${i}`}
                    checked={q.correct === o}
                    onChange={() => editContent((d) => void (d.quizQuestions[i].correct = o))}
                    title="Richtige Antwort"
                  />
                  <b>{letter}</b>
                  <input
                    placeholder={`Antwort ${letter}`}
                    value={q.options[o] ?? ''}
                    onChange={(e) => editContent((d) => void (d.quizQuestions[i].options[o] = e.target.value))}
                  />
                </label>
              ))}
            </div>
            <label className="field">
              Hinweis (nur für dich)
              <input value={q.note ?? ''} onChange={(e) => editContent((d) => void (d.quizQuestions[i].note = e.target.value || undefined))} />
            </label>
          </div>
        ))}
      </div>
    </Panel>
  );
}

/** ↑ ↓ ✕ für Einträge in einer Liste des Inhalts. */
function ItemActions({
  list,
  i,
  total,
  onRemove,
}: {
  list: 'estimateQuestions' | 'pictureRounds' | 'waterRounds' | 'sortRounds' | 'quizQuestions';
  i: number;
  total: number;
  onRemove?: () => void;
}) {
  return (
    <div className="row tight">
      <button className="small" disabled={i === 0} onClick={() => editContent((d) => move(d[list] as unknown[], i, -1))}>
        ↑
      </button>
      <button className="small" disabled={i === total - 1} onClick={() => editContent((d) => move(d[list] as unknown[], i, 1))}>
        ↓
      </button>
      <button
        className="small danger"
        onClick={() => {
          if (!confirm(`Eintrag ${i + 1} löschen?`)) return;
          onRemove?.();
          editContent((d) => void (d[list] as unknown[]).splice(i, 1));
        }}
      >
        ✕
      </button>
    </div>
  );
}

// ---------- Bilder-Quiz ----------

function PictureEditor({ c }: { c: Content }) {
  return (
    <Panel
      title={`Bilder (${c.pictureRounds.length})`}
      hint="Bild hochladen (oder per Drag & Drop auf die Karte ziehen) und die Fragen dazu eintragen. Die Fragen werden erst gestellt, nachdem das Bild ausgeblendet ist."
      actions={
        <button onClick={() => editContent((d) => void d.pictureRounds.push({ src: '', questions: [{ question: '', answer: '' }, { question: '', answer: '' }] }))}>
          + Bild
        </button>
      }
    >
      <div className="stack">
        {c.pictureRounds.map((_, i) => (
          <PictureCard key={i} i={i} c={c} />
        ))}
      </div>
    </Panel>
  );
}

function PictureCard({ i, c }: { i: number; c: Content }) {
  const p = c.pictureRounds[i];
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [over, setOver] = useState(false);

  const upload = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) return setError('Bitte eine Bilddatei wählen.');
    setBusy(true);
    setError('');
    try {
      const url = await uploadImage(file);
      const old = p.src;
      editContent((d) => void (d.pictureRounds[i].src = url));
      if (old) void deleteImage(old);
    } catch (e) {
      setError(`Hochladen fehlgeschlagen: ${e instanceof Error ? e.message : e}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className={`edit-card picture-card ${over ? 'drop' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        void upload(e.dataTransfer.files[0]);
      }}
    >
      <div className="edit-card-head">
        <b>Bild {i + 1}</b>
        <ItemActions list="pictureRounds" i={i} total={c.pictureRounds.length} onRemove={() => void deleteImage(p.src)} />
      </div>
      <div className="picture-edit">
        <div className="stack">
          <Picture src={p.src} className="thumb" />
          <label className={`button-like small ${busy ? 'disabled' : ''}`}>
            {busy ? 'Lädt hoch …' : p.src ? 'Bild ersetzen' : 'Bild hochladen'}
            <input type="file" accept="image/*" hidden disabled={busy} onChange={(e) => void upload(e.target.files?.[0])} />
          </label>
          {p.src && (
            <button
              className="small"
              onClick={() => {
                void deleteImage(p.src);
                editContent((d) => void (d.pictureRounds[i].src = ''));
              }}
            >
              Bild entfernen
            </button>
          )}
          {error && <span className="bad small">{error}</span>}
        </div>
        <div className="stack grow">
          {p.questions.map((q, n) => (
            <div key={n} className="edit-row">
              <label className="field grow">
                Frage {n + 1}
                <input
                  placeholder="z. B. Wie spät ist es auf der Uhr?"
                  value={q.question}
                  onChange={(e) => editContent((d) => void (d.pictureRounds[i].questions[n].question = e.target.value))}
                />
              </label>
              <label className="field">
                Antwort
                <input value={q.answer} onChange={(e) => editContent((d) => void (d.pictureRounds[i].questions[n].answer = e.target.value))} />
              </label>
              <button className="small" title="Frage löschen" onClick={() => editContent((d) => void d.pictureRounds[i].questions.splice(n, 1))}>
                ✕
              </button>
            </div>
          ))}
          <button className="small" onClick={() => editContent((d) => void d.pictureRounds[i].questions.push({ question: '', answer: '' }))}>
            + Frage
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------- Blind eingeschenkt ----------

function WaterEditor({ c }: { c: Content }) {
  return (
    <Panel
      title={`Runden (${c.waterRounds.length})`}
      hint="Pro Runde eine Zielmenge in Gramm – oder „so voll wie möglich“: dann gewinnt die größte Menge, übergelaufen zählt 0."
      actions={<button onClick={() => editContent((d) => void d.waterRounds.push({ target: 200 }))}>+ Runde</button>}
    >
      <div className="stack">
        {c.waterRounds.map((r, i) => (
          <div key={i} className="edit-card">
            <div className="edit-card-head">
              <b>Runde {i + 1}</b>
              <ItemActions list="waterRounds" i={i} total={c.waterRounds.length} />
            </div>
            <div className="edit-row">
              <label className="field">
                Art
                <select
                  value={r.target === null ? 'max' : 'target'}
                  onChange={(e) => editContent((d) => void (d.waterRounds[i].target = e.target.value === 'max' ? null : 200))}
                >
                  <option value="target">Zielmenge treffen</option>
                  <option value="max">So voll wie möglich</option>
                </select>
              </label>
              {r.target !== null && (
                <label className="field">
                  Zielmenge (Gramm)
                  <CommitInput
                    inputMode="decimal"
                    value={String(r.target)}
                    onCommit={(v) => {
                      const n = parseNumber(v);
                      if (n !== null && n > 0) editContent((d) => void (d.waterRounds[i].target = n));
                    }}
                  />
                </label>
              )}
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

// ---------- Gleich sortiert ----------

/** Bild hochladen (auch per Drag & Drop), ersetzen oder entfernen. */
function ImageSlot({ src, onChange }: { src: string; onChange: (url: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [over, setOver] = useState(false);

  const upload = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) return setError('Bitte eine Bilddatei wählen.');
    setBusy(true);
    setError('');
    try {
      const url = await uploadImage(file);
      onChange(url);
      if (src) void deleteImage(src);
    } catch (e) {
      setError(`Hochladen fehlgeschlagen: ${e instanceof Error ? e.message : e}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className={`image-slot stack ${over ? 'drop' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        void upload(e.dataTransfer.files[0]);
      }}
    >
      {src ? <Picture src={src} className="thumb small-thumb" /> : <div className="picture-missing small-thumb">ohne Bild: nur Text</div>}
      <div className="row tight">
        <label className={`button-like small ${busy ? 'disabled' : ''}`}>
          {busy ? 'Lädt hoch …' : src ? 'Ersetzen' : 'Bild hochladen'}
          <input type="file" accept="image/*" hidden disabled={busy} onChange={(e) => void upload(e.target.files?.[0])} />
        </label>
        {src && (
          <button
            className="small"
            onClick={() => {
              void deleteImage(src);
              onChange('');
            }}
          >
            Entfernen
          </button>
        )}
      </div>
      {error && <span className="bad small">{error}</span>}
    </div>
  );
}

function SortEditor({ c }: { c: Content }) {
  return (
    <Panel
      title={`Kategorien (${c.sortRounds.length})`}
      hint="Pro Kategorie mehrere Bilder (meist 4). Auf dem TV bekommen sie die Buchstaben A, B, C … – in dieser Reihenfolge. Ohne Bild wird nur der Text gezeigt."
      actions={
        <button
          onClick={() =>
            editContent((d) => void d.sortRounds.push({ category: '', hint: 'Platz 1 = am liebsten', items: [1, 2, 3, 4].map(() => ({ label: '', src: '' })) }))
          }
        >
          + Kategorie
        </button>
      }
    >
      <div className="stack">
        {c.sortRounds.map((r, i) => (
          <div key={i} className="edit-card">
            <div className="edit-card-head">
              <b>Kategorie {i + 1}</b>
              <ItemActions list="sortRounds" i={i} total={c.sortRounds.length} onRemove={() => r.items.forEach((it) => void deleteImage(it.src))} />
            </div>
            <div className="edit-row">
              <label className="field grow">
                Kategorie (so steht es auf dem TV)
                <input
                  placeholder="z. B. Urlaubsorte"
                  value={r.category}
                  onChange={(e) => editContent((d) => void (d.sortRounds[i].category = e.target.value))}
                />
              </label>
              <label className="field grow">
                Wonach sortiert wird
                <input
                  placeholder="z. B. Platz 1 = da will ich am liebsten hin"
                  value={r.hint}
                  onChange={(e) => editContent((d) => void (d.sortRounds[i].hint = e.target.value))}
                />
              </label>
            </div>
            <div className="sort-edit-items">
              {r.items.map((it, k) => (
                <div key={k} className="sort-edit-item">
                  <div className="row spread">
                    <b>{String.fromCharCode(65 + k)}</b>
                    <div className="row tight">
                      <button className="small" disabled={k === 0} onClick={() => editContent((d) => move(d.sortRounds[i].items, k, -1))}>
                        ←
                      </button>
                      <button className="small" disabled={k === r.items.length - 1} onClick={() => editContent((d) => move(d.sortRounds[i].items, k, 1))}>
                        →
                      </button>
                      <button
                        className="small danger"
                        disabled={r.items.length <= 2}
                        onClick={() => {
                          void deleteImage(it.src);
                          editContent((d) => void d.sortRounds[i].items.splice(k, 1));
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                  <ImageSlot src={it.src} onChange={(url) => editContent((d) => void (d.sortRounds[i].items[k].src = url))} />
                  <input
                    placeholder="Beschriftung"
                    value={it.label}
                    onChange={(e) => editContent((d) => void (d.sortRounds[i].items[k].label = e.target.value))}
                  />
                </div>
              ))}
              {r.items.length < 9 && (
                <button className="small" onClick={() => editContent((d) => void d.sortRounds[i].items.push({ label: '', src: '' }))}>
                  + Bild
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

// ---------- Allgemein ----------

function GeneralEditor({ c }: { c: Content }) {
  const num = (v: string, min: number, max: number) => {
    const n = parseNumber(v);
    return n === null ? null : Math.round(Math.min(max, Math.max(min, n)));
  };
  return (
    <Panel title="Allgemein">
      <div className="edit-row">
        <label className="field">
          Runden pro Top-30-Ranking
          <CommitInput
            inputMode="numeric"
            value={String(c.settings.top30RoundsPerRanking)}
            onCommit={(v) => {
              const n = num(v, 1, 10);
              if (n !== null) editContent((d) => void (d.settings.top30RoundsPerRanking = n));
            }}
          />
        </label>
        <label className="field">
          Bilder-Quiz: Sekunden pro Bild
          <CommitInput
            inputMode="numeric"
            value={String(c.settings.pictureSeconds)}
            onCommit={(v) => {
              const n = num(v, 3, 300);
              if (n !== null) editContent((d) => void (d.settings.pictureSeconds = n));
            }}
          />
        </label>
      </div>
      <p className="muted small">Die Zeit pro Team bei der Pantomime stellst du direkt im Spiel ein.</p>
      <div className="actions">
        <button
          className="danger"
          onClick={() => {
            if (confirm('Alle Inhalte auf die Vorlage zurücksetzen? Eigene Fragen, Rankings und Bild-Zuordnungen gehen verloren.')) replaceContent(defaultContent());
          }}
        >
          Alle Inhalte auf Vorlage zurücksetzen
        </button>
      </div>
    </Panel>
  );
}
