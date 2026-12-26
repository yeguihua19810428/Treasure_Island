import type { UnitData, VocabEntry } from '../types';

export interface WordWave {
  index: number;
  label: string;
  words: VocabEntry[];
}

/**
 * Split a unit's full vocabulary list into balanced, bite-sized waves (~8-12 items)
 * so every run stays brisk (~2 minutes) while covering 100% of the unit's words & phrases.
 */
export function buildWordWaves(words: VocabEntry[], targetSize = 10): WordWave[] {
  if (!words || words.length === 0) return [];
  if (words.length <= targetSize + 2) {
    return [{ index: 0, label: '全组词条', words }];
  }

  const count = Math.ceil(words.length / targetSize);
  const baseSize = Math.floor(words.length / count);
  const remainder = words.length % count;

  const waves: WordWave[] = [];
  let cursor = 0;
  for (let i = 0; i < count; i++) {
    const size = baseSize + (i < remainder ? 1 : 0);
    waves.push({
      index: i,
      label: `第 ${i + 1} 组`,
      words: words.slice(cursor, cursor + size),
    });
    cursor += size;
  }
  return waves;
}

export function getWaveKey(unitId: string, waveIndex: number): string {
  return `${unitId}#w${waveIndex}`;
}

/**
 * Determine whether an entry is suitable for single-word missing-letter / typing rounds
 * in ShieldBossView. Phrases with spaces, slashes, ellipses, or parentheses are still
 * used in listening, context cloze, and Arena rounds.
 */
export function isSpellableWord(entry: VocabEntry): boolean {
  const w = entry.word.trim();
  if (w.length < 2 || w.length > 16) return false;
  return /^[A-Za-z-]+$/.test(w);
}

/**
 * Pick a pool of 5 boss words preferring spellable single words for Layer 1 & Layer 5.
 */
export function pickBossWords(words: VocabEntry[]): VocabEntry[] {
  if (words.length === 0) return [];
  const spellable = words.filter(isSpellableWord);
  const base = spellable.length >= 2 ? spellable : words;
  const out: VocabEntry[] = [];
  for (let i = 0; i < 5; i++) {
    out.push(base[i % base.length]);
  }
  return out;
}

export function computeGrammarReward(
  wrongCount: number,
  totalQuestions: number,
  coinMultiplier = 1
): { starsEarned: number; coinsEarned: number } {
  const safeTotal = Math.max(1, totalQuestions);
  const starsEarned = wrongCount === 0 ? 3 : wrongCount <= Math.ceil(safeTotal * 0.4) ? 2 : 1;
  const baseCoins = safeTotal * 12 + (wrongCount === 0 ? 25 : 0);
  const coinsEarned = Math.round(baseCoins * coinMultiplier);
  return { starsEarned, coinsEarned };
}

export function getUnitCoverageSummary(unit: UnitData) {
  const words = unit.words || [];
  const phraseCount = words.filter((w) => w.kind === 'phrase' || w.word.includes(' ')).length;
  const wordCount = words.length - phraseCount;
  const waveCount = buildWordWaves(words).length;
  return {
    totalEntries: words.length,
    wordCount,
    phraseCount,
    waveCount,
    hasPhonics: Boolean(unit.phonics),
    hasPhonicsQuiz: Boolean(unit.phonicsQuiz?.length),
    hasGrammar: Boolean(unit.grammarPoints?.length),
    hasGrammarQuiz: Boolean(unit.grammarQuiz?.length),
    hasDialogues: Boolean(unit.dialogues?.length),
    hasReading: Boolean(unit.reading?.paragraphs?.length && unit.reading?.questions?.length),
    isFull: Boolean(unit.fullCoverage),
  };
}

export function getTotalVocabCount(units: UnitData[]): number {
  return units.reduce((sum, u) => sum + u.words.length, 0);
}
