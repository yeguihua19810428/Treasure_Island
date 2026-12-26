export type GameScreen =
  | 'TITLE'
  | 'WORLD_MAP'
  | 'UNIT_PREVIEW'
  | 'ARENA'
  | 'SHIELD_BOSS'
  | 'GRAMMAR_QUIZ'
  | 'READING_QUEST'
  | 'PHONICS_QUIZ'
  | 'TREASURE_WIN'
  | 'PET_HUB'
  | 'MISTAKE_BOOK';

export type GradeId = '7A' | '7B' | '8A' | '8B' | '9A';

export type BonusType = 'EXTRA_COINS' | 'EXTRA_HEART' | 'EXTRA_HINT';

export interface VocabEntry {
  id: string;
  word: string;
  phonetic: string;
  pos: string;
  meaning: string;
  exampleEn: string;
  exampleZh: string;
  unitId: string;
  gradeId: GradeId;
  core?: boolean;
  kind?: 'word' | 'phrase' | 'abbr';
  note?: string;
}

export interface PreviewSentence {
  en: string;
  zh: string;
  note?: string;
}

export interface PhonicsPoint {
  symbols: string;
  title: string;
  tip: string;
  examples: Array<{ word: string; tip?: string }>;
}

export interface GrammarPoint {
  title: string;
  summary: string;
  rules: string[];
  examples: Array<{ en: string; zh: string }>;
}

export interface GrammarQuestion {
  id: string;
  prompt: string;
  contextZh?: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface MiniDialogue {
  title: string;
  scenarioZh: string;
  lines: Array<{ speaker: string; en: string; zh: string }>;
}

export interface PhonicsQuestion {
  id: string;
  promptZh: string;
  targetAudio: string;
  displayHint?: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface ReadingQuestion {
  id: string;
  prompt: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface ReadingPassage {
  title: string;
  kindLabel: string;
  sourceNote: string;
  summaryZh: string;
  paragraphs: Array<{ label?: string; en: string; zh: string }>;
  questions: ReadingQuestion[];
}

export interface UnitData {
  id: string;
  continentId: string;
  gradeId: GradeId;
  gradeLabel: string;
  code: string;
  title: string;
  topicZh: string;
  words: VocabEntry[];
  previewSentences: PreviewSentence[];
  phonics?: PhonicsPoint;
  phonicsQuiz?: PhonicsQuestion[];
  grammarPoints?: GrammarPoint[];
  grammarQuiz?: GrammarQuestion[];
  dialogues?: MiniDialogue[];
  reading?: ReadingPassage;
  fullCoverage?: boolean;
  source: 'builtin' | 'github';
}

export interface ContinentTheme {
  id: string;
  order: number;
  name: string;
  gradeLabel: string;
  subtitle: string;
  requiredStars: number;
  mapX: number;
  mapY: number;
  islandColor: string;
  islandEdge: string;
  accentColor: string;
  softBg: string;
  badgeText: string;
  arenaGrass: string;
  arenaGrassAlt: string;
  arenaPath: string;
}

export interface CompanionPet {
  id: string;
  name: string;
  title: string;
  desc: string;
  bonusType: BonusType;
  bonusLabel: string;
  unlockCoins: number;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  species: 'squirrel' | 'sprout' | 'cypress' | 'bell' | 'fox' | 'dragon';
}

export interface MistakeRecord {
  vocabId: string;
  word: string;
  phonetic: string;
  pos: string;
  meaning: string;
  exampleEn: string;
  exampleZh: string;
  unitId: string;
  unitLabel: string;
  gradeId: GradeId;
  errorCount: number;
  streakCorrect: number;
  lastWrongAt: number;
  mastered: boolean;
}

export interface AudioPrefs {
  bgmEnabled: boolean;
  sfxEnabled: boolean;
  speechRate: number;
}

export interface PlayerProgress {
  coins: number;
  unitStars: Record<string, number>;
  waveStars: Record<string, number>;
  grammarCleared: Record<string, boolean>;
  readingCleared: Record<string, boolean>;
  phonicsCleared: Record<string, boolean>;
  arenaCleared: Record<string, boolean>;
  unlockedPets: string[];
  activePetId: string;
  freeExploreMode: boolean;
  audioPrefs: AudioPrefs;
  mistakes: Record<string, MistakeRecord>;
  customUnits: UnitData[];
  lastRepoUrl: string;
  syncedRepoLabel: string;
}

export interface RewardSummary {
  unitId: string;
  unitTitle: string;
  subLabel?: string;
  starsEarned: number;
  coinsEarned: number;
  wrongCount: number;
  mode: 'arena' | 'boss' | 'review' | 'grammar' | 'reading' | 'phonics';
  newBest: boolean;
}

export interface GitHubFileItem {
  path: string;
  name: string;
  size: number;
  kind: 'data' | 'pdf' | 'markdown';
  rawUrl: string;
  htmlUrl: string;
}
