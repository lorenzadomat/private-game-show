import type { ComponentType } from 'react';
import { fmt } from '../components/ui';
import type { Better } from '../logic/scoring';
import type { Content } from '../data/content';
import type { AppState, GameId } from '../state/types';
import { BilderHost, bilderScores, BilderTv } from './Bilder';
import { GleichHost, gleichScores, GleichTv } from './Gleich';
import { MinuteHost, minuteScores, MinuteTv } from './Minute';
import { PantomimeHost, pantomimeScores, PantomimeTv } from './Pantomime';
import { describePingpong, PingpongHost, pingpongScores, PingpongTv } from './Pingpong';
import { SchaetzenHost, schaetzenScores, SchaetzenTv } from './Schaetzen';
import { Top30Host, top30Scores, Top30Tv } from './Top30';

export interface GameDef {
  id: GameId;
  title: string;
  category: string;
  emoji: string;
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
  pantomime: {
    id: 'pantomime',
    title: 'Pantomime',
    category: 'Kreativität',
    emoji: '🎭',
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
    rules: ['10 Fragen mit Zahlenantwort.', 'Alle schreiben verdeckt eine Zahl auf.', 'Wer am nächsten dran ist, bekommt den Punkt.'],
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
    category: 'Reservespiel',
    emoji: '⏱️',
    rules: ['Handys und Uhren weg.', 'Auf das Startsignal zählen alle im Kopf und rufen „Stopp“.', 'Die kleinste Abweichung gewinnt.'],
    better: 'low',
    scores: minuteScores,
    describe: describeWith(minuteScores, 's Abweichung'),
    Host: MinuteHost,
    Tv: MinuteTv,
  },
};
