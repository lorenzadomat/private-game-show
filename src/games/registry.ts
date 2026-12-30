import type { ComponentType } from 'react';
import { fmt } from '../components/ui';
import type { Better } from '../logic/scoring';
import type { Content } from '../data/content';
import type { AppState, GameId } from '../state/types';
import { BilderHost, bilderScores, BilderTv } from './Bilder';
import { GleichHost, gleichScores, GleichTv } from './Gleich';
import { MinuteHost, minuteScores, MinuteTv } from './Minute';
import { MuenzenHost, muenzenScores, MuenzenTv } from './Muenzen';
import { PantomimeHost, pantomimeScores, PantomimeTv } from './Pantomime';
import { describePingpong, PingpongHost, pingpongScores, PingpongTv } from './Pingpong';
import { QuizHost, quizScores, QuizTv } from './Quiz';
import { SchaetzenHost, schaetzenScores, SchaetzenTv } from './Schaetzen';
import { SortierenHost, sortierenScores, SortierenTv } from './Sortieren';
import { Top30Host, top30Scores, Top30Tv } from './Top30';
import { waterRoundTitle, WasserHost, wasserScores, WasserTv } from './Wasser';

export interface GameDef {
  id: GameId;
  title: string;
  category: string;
  emoji: string;
  /** Ein Satz für die Spieleauswahl. */
  description: string;
  /** Wie viel Inhalt vorbereitet ist (für die Spieleauswahl), z. B. „10 Fragen“. */
  amount?: (c: Content) => string;
  /** Als Funktion, wenn die Regeln von den Einstellungen abhängen. */
  rules: string[] | ((c: Content) => string[]);
  better: Better;
  /** Ergebnis pro Team, aus dem die Platzierung berechnet wird. */
  scores: (s: AppState, c: Content) => Record<string, number>;
  /** Ergebnis als Text für die Auswertung. */
  describe: (s: AppState, teamId: string, c: Content) => string;
  Host: ComponentType<{ s: AppState }>;
  Tv: ComponentType<{ s: AppState }>;
}

const describeWith = (scores: (s: AppState, c: Content) => Record<string, number>, unit: string) => (s: AppState, id: string, c: Content) =>
  `${fmt(scores(s, c)[id] ?? 0, 1)} ${unit}`;

export const games: Record<GameId, GameDef> = {
  top30: {
    id: 'top30',
    title: 'Top 30',
    category: 'Wissen',
    emoji: '📊',
    description: 'Teams nennen Einträge aus einem Ranking – je weiter unten, desto mehr Punkte.',
    amount: (c) => `${c.rankings.length} Rankings`,
    rules: [
      'Jedes Team schreibt verdeckt einen Eintrag aus dem Ranking auf.',
      'Punkte = Platz im Ranking: Platz 30 bringt 30 Punkte, nicht in der Liste 0.',
      'Genannte Einträge sind danach gestrichen.',
    ],
    better: 'high',
    scores: top30Scores,
    describe: describeWith(top30Scores, 'Ranking-Punkte'),
    Host: Top30Host,
    Tv: Top30Tv,
  },
  muenzen: {
    id: 'muenzen',
    title: 'Münzen stoßen',
    description: 'Münzen reihum über den Tisch stoßen – am nächsten an der Kante gewinnt, Wegschießen erlaubt.',
    category: 'Geschicklichkeit',
    emoji: '🪙',
    rules: [
      'Jedes Team hat eine markierte Münze und stößt sie über den Tisch – so nah wie möglich an die Kante.',
      'Die Reihenfolge rotiert: jede Runde fängt ein anderes Team an. Fremde Münzen dürfen weggeschossen werden.',
      'Nach jeder Runde: nächste Münze an der Kante = meiste Punkte. Runtergefallen = 0 Punkte.',
    ],
    better: 'high',
    scores: (s) => muenzenScores(s),
    describe: describeWith((s) => muenzenScores(s), 'Punkte'),
    Host: MuenzenHost,
    Tv: MuenzenTv,
  },
  wasser: {
    id: 'wasser',
    title: 'Blind eingeschenkt',
    description: 'Mit verbundenen Augen eine Zielmenge einschenken – oder so voll wie möglich, ohne Überlaufen.',
    category: 'Fingerspitzengefühl',
    emoji: '💧',
    rules: (c) => [
      'Augen verbunden, allein einschenken – pro Runde ist der andere Partner dran.',
      `Runden: ${c.waterRounds.map(waterRoundTitle).join(' · ') || '–'}`,
      'Pro Runde Platzpunkte, die zusammengezählt werden. Übergelaufen = 0 Punkte.',
    ],
    better: 'high',
    scores: wasserScores,
    describe: describeWith(wasserScores, 'Punkte'),
    Host: WasserHost,
    Tv: WasserTv,
  },
  sortieren: {
    id: 'sortieren',
    title: 'Gleich sortiert',
    description: 'Beide Partner bringen dieselben Bilder getrennt in eine Reihenfolge – Punkt pro gleicher Position.',
    category: 'Teamgeist',
    emoji: '🔀',
    rules: [
      'Zu jeder Kategorie gibt es mehrere Bilder (A, B, C …).',
      'Beide Partner schreiben getrennt ihre Reihenfolge auf – ohne Absprache.',
      'Jede Position, an der beide dasselbe haben, bringt einen Punkt.',
    ],
    better: 'high',
    scores: sortierenScores,
    describe: describeWith(sortierenScores, 'gleich'),
    Host: SortierenHost,
    Tv: SortierenTv,
  },
  quiz: {
    id: 'quiz',
    title: 'A, B, C oder D?',
    category: 'Quiz',
    emoji: '❓',
    description: 'Quizfragen mit vier Antworten – eine davon ist richtig.',
    amount: (c) => {
      const backup = c.quizQuestions.filter((q) => q.backup).length;
      return `${c.quizQuestions.length - backup} Fragen${backup ? ` + ${backup} Backup` : ''}`;
    },
    rules: (c) => [
      `${c.quizQuestions.filter((q) => !q.backup).length} Fragen mit je vier Antworten (A, B, C, D) – genau eine ist richtig.`,
      'Jedes Team schreibt verdeckt seinen Buchstaben auf einen Zettel.',
      'Jede richtige Antwort ist ein Punkt.',
    ],
    better: 'high',
    scores: quizScores,
    describe: describeWith(quizScores, 'richtig'),
    Host: QuizHost,
    Tv: QuizTv,
  },
  pantomime: {
    id: 'pantomime',
    title: 'Pantomime',
    category: 'Kreativität',
    emoji: '🎭',
    description: 'Begriffe pantomimisch darstellen, der Partner rät gegen die Uhr.',
    rules: ['Eine Person stellt dar, die andere rät.', 'Alle Begriffe liegen in einem gemeinsamen Topf.', 'Gezählt werden die erratenen Begriffe.'],
    better: 'high',
    scores: pantomimeScores,
    describe: describeWith(pantomimeScores, 'erraten'),
    Host: PantomimeHost,
    Tv: PantomimeTv,
  },
  pingpong: {
    id: 'pingpong',
    title: 'Tischtennisball',
    category: 'Geschicklichkeit',
    emoji: '🏓',
    description: 'Den Ball so oft aufspringen lassen, wie es die Stufe verlangt – bis Stufe 10.',
    rules: [
      'Der Ball muss genau so oft auf dem Tisch aufkommen wie eure Stufe.',
      'Geschafft: nächste Runde eine Stufe höher. Sonst: Stufe wiederholen.',
      'Wer zuerst Stufe 10 schafft, gewinnt. Schaffen es mehrere in derselben Runde, teilen sie sich den Platz.',
    ],
    better: 'high',
    scores: pingpongScores,
    describe: describePingpong,
    Host: PingpongHost,
    Tv: PingpongTv,
  },
  schaetzen: {
    id: 'schaetzen',
    title: 'Schätzspiel',
    category: 'Quiz',
    emoji: '🔢',
    description: 'Zahlenfragen schätzen – wer am nächsten dran ist, holt den Punkt.',
    amount: (c) => `${c.estimateQuestions.length} Fragen`,
    rules: (c) => [`${c.estimateQuestions.length} Fragen mit Zahlenantwort.`, 'Alle schreiben verdeckt eine Zahl auf.', 'Wer am nächsten dran ist, bekommt den Punkt.'],
    better: 'high',
    scores: schaetzenScores,
    describe: describeWith(schaetzenScores, 'gewonnen'),
    Host: SchaetzenHost,
    Tv: SchaetzenTv,
  },
  bilder: {
    id: 'bilder',
    title: 'Bilder-Quiz',
    category: 'Gedächtnis',
    emoji: '🖼️',
    description: 'Ein Bild kurz einprägen, danach Fragen zu Details beantworten.',
    amount: (c) => `${c.pictureRounds.length} Bilder`,
    rules: (c) => [`Jedes Bild ist ${c.settings.pictureSeconds} Sekunden zu sehen.`, 'Danach kommen 2 Fragen zum Bild.', 'Jede richtige Antwort ist ein Punkt.'],
    better: 'high',
    scores: bilderScores,
    describe: describeWith(bilderScores, 'richtig'),
    Host: BilderHost,
    Tv: BilderTv,
  },
  gleich: {
    id: 'gleich',
    title: 'Gleich gedacht',
    category: 'Teamgeist',
    emoji: '🧠',
    description: 'Beide Partner schreiben zu einer Kategorie dasselbe auf – oder eben nicht.',
    amount: (c) => `${c.sameThoughtCategories.length} Kategorien`,
    rules: ['Eine Kategorie wird vorgelesen.', 'Beide Partner schreiben getrennt eine Antwort auf.', 'Gleiche Antwort = ein Punkt.'],
    better: 'high',
    scores: gleichScores,
    describe: describeWith(gleichScores, 'gleich'),
    Host: GleichHost,
    Tv: GleichTv,
  },
  minute: {
    id: 'minute',
    title: 'Die perfekte Minute',
    category: 'Zeitgefühl',
    emoji: '⏱️',
    description: 'Ohne Uhr im Kopf die Zeit abzählen und im richtigen Moment „Stopp“ rufen.',
    amount: (c) => `${c.minuteTargets.length} Runden`,
    rules: ['Handys und Uhren weg.', 'Auf das Startsignal zählen alle im Kopf und rufen „Stopp“.', 'Die kleinste Abweichung gewinnt.'],
    better: 'low',
    scores: minuteScores,
    describe: describeWith(minuteScores, 's Abweichung'),
    Host: MinuteHost,
    Tv: MinuteTv,
  },
};
