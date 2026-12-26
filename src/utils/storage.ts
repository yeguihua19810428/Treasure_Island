import type { MistakeRecord, PlayerProgress, UnitData, VocabEntry } from '../types';
import { COMPANION_PETS, DEFAULT_GITHUB_REPO } from '../data';

const STORAGE_KEY = 'qihuan-english-pep-2024-v1';
const VALID_PET_IDS = new Set(COMPANION_PETS.map((p) => p.id));

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
}

function sanitizeNumberMap(raw: unknown): Record<string, number> {
  if (!isPlainObject(raw)) return {};
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
      out[k] = Math.floor(v);
    }
  }
  return out;
}

function sanitizeBoolMap(raw: unknown): Record<string, boolean> {
  if (!isPlainObject(raw)) return {};
  const out: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v === 'boolean' && v) {
      out[k] = true;
    }
  }
  return out;
}

function sanitizeMistakes(raw: unknown): Record<string, MistakeRecord> {
  if (!isPlainObject(raw)) return {};
  const out: Record<string, MistakeRecord> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (!isPlainObject(v)) continue;
    const vocabId = typeof v.vocabId === 'string' && v.vocabId.trim() ? v.vocabId : k;
    const word = typeof v.word === 'string' ? v.word.trim() : '';
    const meaning = typeof v.meaning === 'string' ? v.meaning.trim() : '';
    const gradeId = typeof v.gradeId === 'string' ? v.gradeId : '7A';
    if (!vocabId || !word || !meaning) continue;
    const errorCount =
      typeof v.errorCount === 'number' && Number.isFinite(v.errorCount) && v.errorCount >= 0
        ? Math.floor(v.errorCount)
        : 1;
    const streakCorrect =
      typeof v.streakCorrect === 'number' &&
      Number.isFinite(v.streakCorrect) &&
      v.streakCorrect >= 0
        ? Math.floor(v.streakCorrect)
        : 0;
    const lastWrongAt =
      typeof v.lastWrongAt === 'number' && Number.isFinite(v.lastWrongAt) && v.lastWrongAt >= 0
        ? v.lastWrongAt
        : Date.now();
    out[vocabId] = {
      vocabId,
      word,
      phonetic: typeof v.phonetic === 'string' ? v.phonetic : '',
      pos: typeof v.pos === 'string' ? v.pos : '',
      meaning,
      exampleEn: typeof v.exampleEn === 'string' ? v.exampleEn : '',
      exampleZh: typeof v.exampleZh === 'string' ? v.exampleZh : '',
      unitId: typeof v.unitId === 'string' ? v.unitId : '',
      unitLabel: typeof v.unitLabel === 'string' ? v.unitLabel : gradeId,
      gradeId: gradeId as MistakeRecord['gradeId'],
      errorCount,
      streakCorrect,
      lastWrongAt,
      mastered: Boolean(v.mastered) || streakCorrect >= 2,
    };
  }
  return out;
}

function sanitizeCustomUnits(raw: unknown): UnitData[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((u): u is UnitData => {
    if (!isPlainObject(u)) return false;
    if (typeof u.id !== 'string' || !u.id.trim()) return false;
    if (typeof u.title !== 'string' || !u.title.trim()) return false;
    if (!Array.isArray(u.words) || u.words.length === 0) return false;
    return u.words.every(
      (w) =>
        isPlainObject(w) &&
        typeof w.id === 'string' &&
        typeof w.word === 'string' &&
        w.word.trim().length > 0 &&
        typeof w.meaning === 'string' &&
        w.meaning.trim().length > 0
    );
  });
}

export const DEFAULT_PROGRESS: PlayerProgress = {
  coins: 60,
  unitStars: {},
  waveStars: {},
  grammarCleared: {},
  readingCleared: {},
  phonicsCleared: {},
  arenaCleared: {},
  unlockedPets: ['xingli'],
  activePetId: 'xingli',
  freeExploreMode: false,
  audioPrefs: {
    bgmEnabled: false,
    sfxEnabled: true,
    speechRate: 0.92,
  },
  mistakes: {},
  customUnits: [],
  lastRepoUrl: DEFAULT_GITHUB_REPO,
  syncedRepoLabel: '',
};

export function sanitizeProgress(raw: unknown): PlayerProgress {
  if (!isPlainObject(raw)) return DEFAULT_PROGRESS;
  const coins =
    typeof raw.coins === 'number' && Number.isFinite(raw.coins) && raw.coins >= 0
      ? Math.floor(raw.coins)
      : DEFAULT_PROGRESS.coins;

  const rawPets = Array.isArray(raw.unlockedPets) ? raw.unlockedPets : [];
  const validPets = Array.from(
    new Set(rawPets.filter((id): id is string => typeof id === 'string' && VALID_PET_IDS.has(id)))
  );
  if (!validPets.includes('xingli')) validPets.unshift('xingli');

  const activePetId =
    typeof raw.activePetId === 'string' && validPets.includes(raw.activePetId)
      ? raw.activePetId
      : 'xingli';

  const rawAudio = isPlainObject(raw.audioPrefs) ? raw.audioPrefs : {};
  const rawRate = rawAudio.speechRate;
  const speechRate =
    typeof rawRate === 'number' && Number.isFinite(rawRate)
      ? Math.max(0.65, Math.min(1.25, rawRate))
      : DEFAULT_PROGRESS.audioPrefs.speechRate;

  return {
    coins,
    unitStars: sanitizeNumberMap(raw.unitStars),
    waveStars: sanitizeNumberMap(raw.waveStars),
    grammarCleared: sanitizeBoolMap(raw.grammarCleared),
    readingCleared: sanitizeBoolMap(raw.readingCleared),
    phonicsCleared: sanitizeBoolMap(raw.phonicsCleared),
    arenaCleared: sanitizeBoolMap(raw.arenaCleared),
    unlockedPets: validPets,
    activePetId,
    freeExploreMode: raw.freeExploreMode === true,
    audioPrefs: {
      bgmEnabled: rawAudio.bgmEnabled === true,
      sfxEnabled: typeof rawAudio.sfxEnabled === 'boolean' ? rawAudio.sfxEnabled : true,
      speechRate,
    },
    mistakes: sanitizeMistakes(raw.mistakes),
    customUnits: sanitizeCustomUnits(raw.customUnits),
    lastRepoUrl:
      typeof raw.lastRepoUrl === 'string' && raw.lastRepoUrl.trim()
        ? raw.lastRepoUrl
        : DEFAULT_GITHUB_REPO,
    syncedRepoLabel: typeof raw.syncedRepoLabel === 'string' ? raw.syncedRepoLabel : '',
  };
}

export function loadProgress(): PlayerProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    return sanitizeProgress(JSON.parse(raw));
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: PlayerProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function getTotalStars(unitStars: Record<string, number>): number {
  return Object.values(unitStars).reduce((sum, n) => sum + (Number.isFinite(n) ? n : 0), 0);
}

export function recordMistake(
  prev: Record<string, MistakeRecord>,
  word: VocabEntry,
  unitLabel: string
): Record<string, MistakeRecord> {
  const existing = prev[word.id];
  const next: MistakeRecord = existing
    ? {
        ...existing,
        errorCount: existing.errorCount + 1,
        streakCorrect: 0,
        lastWrongAt: Date.now(),
        mastered: false,
      }
    : {
        vocabId: word.id,
        word: word.word,
        phonetic: word.phonetic,
        pos: word.pos,
        meaning: word.meaning,
        exampleEn: word.exampleEn,
        exampleZh: word.exampleZh,
        unitId: word.unitId,
        unitLabel,
        gradeId: word.gradeId,
        errorCount: 1,
        streakCorrect: 0,
        lastWrongAt: Date.now(),
        mastered: false,
      };
  return { ...prev, [word.id]: next };
}

export function recordReviewCorrect(
  prev: Record<string, MistakeRecord>,
  vocabId: string
): Record<string, MistakeRecord> {
  const existing = prev[vocabId];
  if (!existing) return prev;
  const streak = existing.streakCorrect + 1;
  return {
    ...prev,
    [vocabId]: {
      ...existing,
      streakCorrect: streak,
      mastered: streak >= 2,
    },
  };
}

export function exportProgressJson(progress: PlayerProgress): void {
  const blob = new Blob([JSON.stringify(progress, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `语境浮岛英语进度_${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function mergeCustomUnits(existing: UnitData[], incoming: UnitData[]): UnitData[] {
  const byId = new Map<string, UnitData>();
  existing.forEach((u) => byId.set(u.id, u));
  incoming.forEach((u) => byId.set(u.id, u));
  return Array.from(byId.values());
}
