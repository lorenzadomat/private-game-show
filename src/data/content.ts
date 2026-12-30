/**
 * Typen der Spielinhalte und die Vorlage, mit der die App beim ersten Start befüllt wird.
 * Bearbeitet werden die Inhalte in der App unter „🛠 Inhalte“; gespeichert wird in data/content.json.
 */

// ---------- Top 30 ----------

export interface Ranking {
  id: string;
  title: string;
  /** Quelle, gegen die die Liste geprüft wurde (wird in der Steuerung angezeigt). */
  source: string;
  /** Erst auf true setzen, wenn die Liste gegen die Quelle geprüft ist. */
  verified: boolean;
  /** Platz 1 zuerst. Alternativschreibweisen mit "|" trennen: "Anzeigename|Alias". */
  entries: string[];
}

const defaultRankings: Ranking[] = [
  {
    id: 'staedte',
    title: 'Größte Städte Deutschlands nach Einwohnern',
    source: 'Destatis, Gemeindeverzeichnis (Stand prüfen)',
    verified: false,
    entries: [
      'Berlin', 'Hamburg', 'München|Muenchen', 'Köln|Koeln', 'Frankfurt am Main|Frankfurt',
      'Düsseldorf', 'Stuttgart', 'Leipzig', 'Dortmund', 'Essen',
      'Bremen', 'Dresden', 'Nürnberg', 'Hannover', 'Duisburg',
      'Wuppertal', 'Bochum', 'Bielefeld', 'Bonn', 'Münster',
      'Mannheim', 'Karlsruhe', 'Augsburg', 'Wiesbaden', 'Mönchengladbach',
      'Gelsenkirchen', 'Aachen', 'Braunschweig', 'Kiel', 'Chemnitz',
    ],
  },
  {
    id: 'filme',
    title: 'Erfolgreichste Kinofilme aller Zeiten (weltweites Einspielergebnis)',
    source: 'Box Office Mojo – unbedingt auf Filme ab 2025 prüfen',
    verified: false,
    entries: [
      'Avatar – Aufbruch nach Pandora|Avatar|Avatar 1',
      'Avengers: Endgame|Endgame',
      'Avatar: The Way of Water|Avatar 2|The Way of Water',
      'Titanic',
      'Ne Zha 2|Nezha 2',
      'Star Wars: Das Erwachen der Macht|Star Wars 7|The Force Awakens|Das Erwachen der Macht',
      'Avengers: Infinity War|Infinity War',
      'Spider-Man: No Way Home|No Way Home',
      'Alles steht Kopf 2|Inside Out 2',
      'Jurassic World',
      'Der König der Löwen (2019)|Der König der Löwen|König der Löwen|The Lion King',
      'Marvel’s The Avengers|The Avengers|Avengers',
      'Fast & Furious 7|Furious 7',
      'Top Gun: Maverick|Top Gun Maverick',
      'Die Eiskönigin II|Die Eiskönigin 2|Frozen 2',
      'Barbie',
      'Avengers: Age of Ultron|Age of Ultron',
      'Der Super Mario Bros. Film|Super Mario Bros|Super Mario',
      'Black Panther',
      'Harry Potter und die Heiligtümer des Todes – Teil 2|Heiligtümer des Todes 2|Harry Potter 8',
      'Deadpool & Wolverine',
      'Star Wars: Die letzten Jedi|Die letzten Jedi|Star Wars 8',
      'Jurassic World: Das gefallene Königreich|Das gefallene Königreich|Jurassic World 2',
      'Die Eiskönigin – Völlig unverfroren|Die Eiskönigin|Frozen',
      'Die Schöne und das Biest (2017)|Die Schöne und das Biest',
      'Die Unglaublichen 2|Incredibles 2',
      'Fast & Furious 8|The Fate of the Furious',
      'Iron Man 3',
      'Minions',
      'The First Avenger: Civil War|Captain America: Civil War|Civil War',
    ],
  },
  {
    id: 'spotify',
    title: 'Meistgestreamte Songs auf Spotify',
    source: 'Spotify „Most-streamed songs“ (Wikipedia-Liste) – ändert sich laufend, am Tag vorher prüfen',
    verified: false,
    entries: [
      'Blinding Lights – The Weeknd|Blinding Lights',
      'Shape of You – Ed Sheeran|Shape of You',
      'Someone You Loved – Lewis Capaldi|Someone You Loved',
      'Sweater Weather – The Neighbourhood|Sweater Weather',
      'Starboy – The Weeknd|Starboy',
      'As It Was – Harry Styles|As It Was',
      'Sunflower – Post Malone & Swae Lee|Sunflower',
      'One Dance – Drake|One Dance',
      'Perfect – Ed Sheeran|Perfect',
      'Stay – The Kid LAROI & Justin Bieber|Stay',
      'Believer – Imagine Dragons|Believer',
      'Heat Waves – Glass Animals|Heat Waves',
      'Die With A Smile – Lady Gaga & Bruno Mars|Die With A Smile',
      'Riptide – Vance Joy|Riptide',
      'lovely – Billie Eilish & Khalid|lovely',
      'Say You Won’t Let Go – James Arthur|Say You Wont Let Go',
      'Closer – The Chainsmokers|Closer',
      'Every Breath You Take – The Police|Every Breath You Take',
      'Dance Monkey – Tones and I|Dance Monkey',
      'Yellow – Coldplay|Yellow',
      'rockstar – Post Malone|rockstar',
      'The Night We Met – Lord Huron|The Night We Met',
      'Lucid Dreams – Juice WRLD|Lucid Dreams',
      'Mr. Brightside – The Killers|Mr Brightside',
      'Locked Out of Heaven – Bruno Mars|Locked Out of Heaven',
      'Señorita – Shawn Mendes & Camila Cabello|Senorita',
      'Without Me – Eminem|Without Me',
      'Take Me to Church – Hozier|Take Me to Church',
      'Circles – Post Malone|Circles',
      'Cruel Summer – Taylor Swift|Cruel Summer',
    ],
  },
  {
    id: 'vornamen-2000-m',
    title: 'Beliebteste Jungennamen in Deutschland (Jahrgang 2000)',
    source: 'Eine feste Quelle wählen (z. B. GfdS oder beliebte-vornamen.de) und Liste ersetzen',
    verified: false,
    entries: [
      'Lukas|Lucas', 'Jan', 'Tim', 'Finn|Fynn', 'Leon',
      'Niklas|Niclas', 'Tom', 'Jonas', 'Luca|Luka', 'Maximilian',
      'Felix', 'Philipp', 'Paul', 'Julian', 'Moritz',
      'Alexander', 'Lennart', 'Nils', 'Fabian', 'David',
      'Marcel', 'Florian', 'Simon', 'Daniel', 'Tobias',
      'Kevin', 'Dennis', 'Jannik|Yannick', 'Marvin', 'Max',
    ],
  },
  {
    id: 'vornamen-2000-w',
    title: 'Beliebteste Mädchennamen in Deutschland (Jahrgang 2000)',
    source: 'Eine feste Quelle wählen (z. B. GfdS oder beliebte-vornamen.de) und Liste ersetzen',
    verified: false,
    entries: [
      'Anna', 'Lea|Leah', 'Sarah|Sara', 'Hannah|Hanna', 'Michelle',
      'Laura', 'Lisa', 'Lena', 'Julia', 'Johanna',
      'Katharina', 'Marie', 'Sophie|Sofie', 'Jana', 'Leonie',
      'Vanessa', 'Alina', 'Celina', 'Nele', 'Annika',
      'Lara', 'Luisa|Louisa', 'Jessica', 'Jennifer', 'Carolin',
      'Chiara', 'Emily', 'Franziska', 'Charlotte', 'Selina',
    ],
  },
];


// ---------- Pantomime ----------

const defaultEmergencyTerms = [
  'Kürbis schnitzen', 'Zombie', 'Zähneputzen', 'Fallschirmspringen', 'Vampir', 'Einparken',
  'Spaghetti essen', 'Staubsaugen', 'Hexe auf dem Besen', 'Bungee-Jumping', 'Geschenk auspacken', 'Selfie machen',
];

// ---------- Schätzspiel ----------

export interface EstimateQuestion {
  question: string;
  answer: number;
  /** So wird die Lösung angezeigt. */
  display: string;
  /** Nur für die Spielleitung sichtbar. */
  note?: string;
}

const defaultEstimateQuestions: EstimateQuestion[] = [
  { question: 'Wie viele Knochen hat ein erwachsener Mensch?', answer: 206, display: '' },
  { question: 'Wie hoch ist die Zugspitze (in Metern)?', answer: 2962, display: '2.962 m' },
  { question: 'Wie viele Tasten hat ein Klavier?', answer: 88, display: '' },
  { question: 'In welchem Jahr kam das erste iPhone raus?', answer: 2007, display: '' },
  { question: 'Wie viele Mitgliedsstaaten hat die UNO?', answer: 193, display: '' },
  { question: 'Wie weit ist der Mond durchschnittlich von der Erde entfernt (in km)?', answer: 384400, display: 'ca. 384.400 km' },
  { question: 'In welchem Jahr wurde Google gegründet?', answer: 1998, display: '' },
  { question: 'Wie alt wurde Goethe?', answer: 82, display: '82 Jahre' },
  { question: 'Wie schwer war der schwerste Kürbis der Welt (in kg)?', answer: 1247, display: 'ca. 1.247 kg', note: 'Rekord von 2023 – vorab auf neuen Rekord prüfen' },
  { question: 'Wie viele Kalorien hat ein Big Mac in Deutschland?', answer: 500, display: 'ca. 500 kcal', note: 'Vorab beim Hersteller prüfen' },
];

// ---------- Bilder-Quiz ----------

export interface PictureRound {
  /** Bild-Adresse (hochgeladen: /api/images/…), leer = noch kein Bild */
  src: string;
  questions: { question: string; answer: string }[];
}

const defaultPictureRounds: PictureRound[] = [1, 2, 3, 4, 5].map(() => ({
  src: '',
  questions: [
    { question: '', answer: '' },
    { question: '', answer: '' },
  ],
}));

// ---------- Gleich gedacht ----------

const defaultCategories = [
  'Eine Farbe der Ampel',
  'Ein Wochentag',
  'Ein Haustier',
  'Eine Pizzasorte',
  'Ein Getränk auf einer Party',
  'Ein Urlaubsland',
  'Ein Kartenspiel oder Brettspiel',
  'Eine Sportart',
  'Eine Süßigkeit, die man an Halloween rausgibt',
  'Etwas, das wir zwei machen, wenn wir zusammen alleine sind',
];

// ---------- Blind eingeschenkt ----------

/** Zielmenge in Gramm; `null` = so voll wie möglich, ohne dass es überläuft. */
export interface WaterRoundContent {
  target: number | null;
}

const defaultWaterRounds: WaterRoundContent[] = [{ target: 200 }, { target: 150 }, { target: null }];

// ---------- Gleich sortiert ----------

export interface SortItem {
  label: string;
  /** Bild-Adresse (hochgeladen: /api/images/…); leer = nur der Text wird gezeigt. */
  src: string;
}

export interface SortRound {
  category: string;
  /** Wonach sortiert wird, steht auf dem TV unter der Kategorie. */
  hint: string;
  items: SortItem[];
}

const item = (label: string): SortItem => ({ label, src: '' });

const defaultSortRounds: SortRound[] = [
  { category: 'Urlaubsorte', hint: 'Platz 1 = da würde ich am liebsten hin', items: ['Strand in der Karibik', 'Skihütte in den Alpen', 'New York', 'Kreuzfahrt'].map(item) },
  { category: 'Silvester-Essen', hint: 'Platz 1 = das esse ich am liebsten', items: ['Raclette', 'Fondue', 'Berliner', 'Sushi'].map(item) },
  { category: 'Fortbewegung', hint: 'Platz 1 = am liebsten', items: ['Fahrrad', 'Auto', 'Zug', 'Flugzeug'].map(item) },
];

// ---------- A, B, C oder D? ----------

export interface QuizQuestion {
  question: string;
  /** Immer vier Antworten: A, B, C, D. */
  options: string[];
  /** Index der richtigen Antwort (0 = A … 3 = D). */
  correct: number;
  /** Nur für die Spielleitung sichtbar (z. B. Quelle oder Hintergrund). */
  note?: string;
  /** Reservefrage: zählt auf dem TV nicht bei „Frage x von y“ mit und erscheint dort als „Zusatzfrage“. */
  backup?: boolean;
}

const defaultQuizQuestions: QuizQuestion[] = [
  {
    question: 'In welchem Land isst man um Mitternacht zu jedem Glockenschlag eine Weintraube?',
    options: ['Frankreich', 'Spanien', 'Schweden', 'Polen'],
    correct: 1,
    note: 'Beispielfrage – unter 🛠 Inhalte ersetzen',
  },
  {
    question: 'Welcher Sketch läuft in Deutschland jedes Jahr an Silvester im Fernsehen?',
    options: ['Mr. Bean', 'Dinner for One', 'Monty Python', 'Ekel Alfred'],
    correct: 1,
    note: 'Beispielfrage – unter 🛠 Inhalte ersetzen',
  },
];

// ---------- Gesamter Inhalt ----------

export interface Content {
  rankings: Ranking[];
  estimateQuestions: EstimateQuestion[];
  pictureRounds: PictureRound[];
  sameThoughtCategories: string[];
  pantomimeEmergencyTerms: string[];
  /** Reservespiel „Die perfekte Minute“: Zielzeiten in Sekunden */
  minuteTargets: number[];
  waterRounds: WaterRoundContent[];
  sortRounds: SortRound[];
  quizQuestions: QuizQuestion[];
  settings: {
    top30RoundsPerRanking: number;
    pictureSeconds: number;
  };
}

export function defaultContent(): Content {
  return structuredClone({
    rankings: defaultRankings,
    estimateQuestions: defaultEstimateQuestions,
    pictureRounds: defaultPictureRounds,
    sameThoughtCategories: defaultCategories,
    pantomimeEmergencyTerms: defaultEmergencyTerms,
    minuteTargets: [30, 60, 90],
    waterRounds: defaultWaterRounds,
    sortRounds: defaultSortRounds,
    quizQuestions: defaultQuizQuestions,
    settings: { top30RoundsPerRanking: 3, pictureSeconds: 30 },
  });
}

/** Ergänzt fehlende Felder (z. B. aus einer älteren content.json) mit der Vorlage. */
export function normalizeContent(raw: unknown): Content {
  const d = defaultContent();
  if (!raw || typeof raw !== 'object') return d;
  const c = raw as Partial<Content>;
  const arr = <T,>(v: T[] | undefined, fallback: T[]) => (Array.isArray(v) ? v : fallback);
  return {
    rankings: arr(c.rankings, d.rankings),
    estimateQuestions: arr(c.estimateQuestions, d.estimateQuestions),
    pictureRounds: arr(c.pictureRounds, d.pictureRounds),
    sameThoughtCategories: arr(c.sameThoughtCategories, d.sameThoughtCategories),
    pantomimeEmergencyTerms: arr(c.pantomimeEmergencyTerms, d.pantomimeEmergencyTerms),
    minuteTargets: arr(c.minuteTargets, d.minuteTargets),
    waterRounds: arr(c.waterRounds, d.waterRounds),
    sortRounds: arr(c.sortRounds, d.sortRounds),
    quizQuestions: arr(c.quizQuestions, d.quizQuestions),
    settings: { ...d.settings, ...(c.settings ?? {}) },
  };
}
