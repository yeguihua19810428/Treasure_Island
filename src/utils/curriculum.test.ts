import test from 'node:test';
import assert from 'node:assert/strict';
import { GRADE_7_UNITS } from '../data/curriculum7';
import { GRADE_7A_FULL_UNITS } from '../data/curriculum7a';
import {
  buildWordWaves,
  computeGrammarReward,
  getUnitCoverageSummary,
  isSpellableWord,
  pickBossWords,
} from './curriculum';

test('buildWordWaves splits full units evenly with zero dropped or tiny orphan waves', () => {
  for (const unit of GRADE_7A_FULL_UNITS) {
    const waves = buildWordWaves(unit.words, 10);
    const total = waves.reduce((sum, w) => sum + w.words.length, 0);
    assert.equal(total, unit.words.length, `${unit.code} lost words during wave splitting`);
    assert.ok(waves.length >= 1);
    if (waves.length > 1) {
      for (const wave of waves) {
        assert.ok(
          wave.words.length >= 5,
          `${unit.code} ${wave.label} is unexpectedly tiny (${wave.words.length})`
        );
      }
    }
  }
});

test('isSpellableWord filters out multi-word phrases and punctuation', () => {
  const sampleBase = {
    id: 't1',
    phonetic: '',
    pos: 'n.',
    meaning: '测试',
    exampleEn: '',
    exampleZh: '',
    unitId: 'u',
    gradeId: '7A' as const,
  };
  assert.equal(isSpellableWord({ ...sampleBase, word: 'celebrate' }), true);
  assert.equal(isSpellableWord({ ...sampleBase, word: 'ping-pong' }), true);
  assert.equal(isSpellableWord({ ...sampleBase, word: 'make use of' }), false);
  assert.equal(isSpellableWord({ ...sampleBase, word: "You're welcome." }), false);
  assert.equal(isSpellableWord({ ...sampleBase, word: 'How about ...?' }), false);
});

test('pickBossWords returns 5 spellable words for every Grade 7A unit', () => {
  for (const unit of GRADE_7A_FULL_UNITS) {
    const boss = pickBossWords(unit.words);
    assert.equal(boss.length, 5);
    for (const w of boss) {
      assert.equal(isSpellableWord(w), true, `${unit.code} boss picked unspellable: ${w.word}`);
    }
  }
});

test('computeGrammarReward awards 3/2/1 stars accurately', () => {
  assert.deepEqual(computeGrammarReward(0, 5, 1), { starsEarned: 3, coinsEarned: 85 });
  assert.deepEqual(computeGrammarReward(2, 5, 1), { starsEarned: 2, coinsEarned: 60 });
  assert.deepEqual(computeGrammarReward(4, 5, 1), { starsEarned: 1, coinsEarned: 60 });
  assert.deepEqual(computeGrammarReward(0, 5, 1.2), { starsEarned: 3, coinsEarned: 102 });
});

test('Grade 7A full dataset has all 10 units, no duplicate entries inside a unit, valid grammar quizzes and phonics', () => {
  assert.equal(GRADE_7A_FULL_UNITS.length, 10);
  let totalEntries = 0;

  for (const unit of GRADE_7A_FULL_UNITS) {
    const summary = getUnitCoverageSummary(unit);
    assert.equal(summary.isFull, true);
    assert.equal(summary.hasPhonics, true, `${unit.code} missing phonics`);
    assert.equal(summary.hasGrammar, true, `${unit.code} missing grammar`);
    assert.equal(summary.hasGrammarQuiz, true, `${unit.code} missing grammar quiz`);
    assert.equal(summary.hasDialogues, true, `${unit.code} missing dialogues`);

    const seen = new Set<string>();
    for (const w of unit.words) {
      const key = w.word.toLowerCase().trim();
      assert.ok(!seen.has(key), `Duplicate word in ${unit.code}: ${w.word}`);
      seen.add(key);
      assert.ok(w.word.length > 0);
      assert.ok(w.meaning.length > 0);
      assert.ok(w.exampleEn.length > 0);
      assert.ok(w.exampleZh.length > 0);
    }

    for (const q of unit.grammarQuiz ?? []) {
      assert.ok(q.options.length >= 4, `${q.id} should have 4 options`);
      assert.ok(q.answerIndex >= 0 && q.answerIndex < q.options.length);
      assert.ok(q.explanation.length > 4);
    }

    totalEntries += unit.words.length;
  }

  assert.ok(totalEntries >= 240, `Expected full 7A dataset >= 240 entries, got ${totalEntries}`);
  console.log(`Verified Grade 7A full dataset: 10 units, ${totalEntries} entries.`);
});

test('All Grade 7A units include complete Section B reading quests and phonics listening quizzes', () => {
  const g7aMerged = GRADE_7_UNITS.filter((u) => u.gradeId === '7A');
  assert.equal(g7aMerged.length, 10);

  let readingQs = 0;
  let phonicsQs = 0;
  for (const unit of g7aMerged) {
    const summary = getUnitCoverageSummary(unit);
    assert.equal(summary.hasReading, true, `${unit.code} missing reading passage`);
    assert.equal(summary.hasPhonicsQuiz, true, `${unit.code} missing phonics quiz`);

    assert.ok((unit.reading?.paragraphs.length ?? 0) >= 2, `${unit.code} needs >= 2 reading paragraphs`);
    assert.ok((unit.reading?.questions.length ?? 0) >= 3, `${unit.code} needs >= 3 reading questions`);
    for (const rq of unit.reading?.questions ?? []) {
      assert.equal(rq.options.length, 4, `${rq.id} should have 4 options`);
      assert.ok(rq.answerIndex >= 0 && rq.answerIndex < 4);
      assert.ok(rq.explanation.length > 4);
      readingQs += 1;
    }

    assert.ok((unit.phonicsQuiz?.length ?? 0) >= 4, `${unit.code} needs >= 4 phonics questions`);
    for (const pq of unit.phonicsQuiz ?? []) {
      assert.equal(pq.options.length, 4, `${pq.id} should have 4 options`);
      assert.ok(pq.answerIndex >= 0 && pq.answerIndex < 4);
      assert.ok(pq.targetAudio.length > 0);
      assert.ok(pq.explanation.length > 4);
      phonicsQs += 1;
    }
  }
  console.log(`Verified Grade 7A extras: ${readingQs} reading Qs, ${phonicsQs} phonics Qs.`);
});

test('Grade 7B full dataset has all 8 units, balanced waves, boss words, grammar, reading & phonics', () => {
  const g7b = GRADE_7_UNITS.filter((u) => u.gradeId === '7B');
  assert.equal(g7b.length, 8);

  let totalEntries = 0;
  let coreEntries = 0;
  let grammarQs = 0;
  let readingQs = 0;
  let phonicsQs = 0;

  for (const unit of g7b) {
    const summary = getUnitCoverageSummary(unit);
    assert.equal(summary.isFull, true, `${unit.code} should be marked fullCoverage`);
    assert.equal(summary.hasPhonics, true, `${unit.code} missing phonics`);
    assert.equal(summary.hasGrammar, true, `${unit.code} missing grammar`);
    assert.equal(summary.hasGrammarQuiz, true, `${unit.code} missing grammar quiz`);
    assert.equal(summary.hasDialogues, true, `${unit.code} missing dialogues`);
    assert.equal(summary.hasReading, true, `${unit.code} missing reading passage`);
    assert.equal(summary.hasPhonicsQuiz, true, `${unit.code} missing phonics quiz`);

    const waves = buildWordWaves(unit.words, 10);
    assert.equal(
      waves.reduce((s, w) => s + w.words.length, 0),
      unit.words.length,
      `${unit.code} lost words during wave splitting`
    );
    for (const wave of waves) {
      assert.ok(wave.words.length >= 5, `${unit.code} ${wave.label} is tiny (${wave.words.length})`);
    }

    const boss = pickBossWords(unit.words);
    assert.equal(boss.length, 5);
    for (const b of boss) {
      assert.equal(isSpellableWord(b), true, `${unit.code} boss picked unspellable: ${b.word}`);
    }

    const seen = new Set<string>();
    for (const w of unit.words) {
      const key = w.word.toLowerCase().trim();
      assert.ok(!seen.has(key), `Duplicate word in 7B ${unit.code}: ${w.word}`);
      seen.add(key);
      assert.ok(w.word.length > 0 && w.meaning.length > 0);
      assert.ok(w.exampleEn.length > 0 && w.exampleZh.length > 0);
      if (w.core) coreEntries += 1;
    }

    for (const q of unit.grammarQuiz ?? []) {
      assert.ok(q.options.length >= 4, `${q.id} should have >= 4 options`);
      assert.ok(q.answerIndex >= 0 && q.answerIndex < q.options.length);
      assert.ok(q.explanation.length > 4);
      grammarQs += 1;
    }

    assert.ok((unit.reading?.paragraphs.length ?? 0) >= 2, `${unit.code} needs >= 2 reading paragraphs`);
    assert.ok((unit.reading?.questions.length ?? 0) >= 3, `${unit.code} needs >= 3 reading Qs`);
    for (const rq of unit.reading?.questions ?? []) {
      assert.equal(rq.options.length, 4, `${rq.id} should have 4 options`);
      assert.ok(rq.answerIndex >= 0 && rq.answerIndex < 4);
      assert.ok(rq.explanation.length > 4);
      readingQs += 1;
    }

    assert.ok((unit.phonicsQuiz?.length ?? 0) >= 4, `${unit.code} needs >= 4 phonics Qs`);
    for (const pq of unit.phonicsQuiz ?? []) {
      assert.equal(pq.options.length, 4, `${pq.id} should have 4 options`);
      assert.ok(pq.answerIndex >= 0 && pq.answerIndex < 4);
      assert.ok(pq.targetAudio.length > 0 && pq.explanation.length > 4);
      phonicsQs += 1;
    }

    totalEntries += unit.words.length;
  }

  assert.ok(totalEntries >= 400, `Expected full 7B dataset >= 400 entries, got ${totalEntries}`);
  console.log(
    `Verified Grade 7B full dataset: 8 units, ${totalEntries} entries (${coreEntries} core), ${grammarQs} grammar Qs, ${readingQs} reading Qs, ${phonicsQs} phonics Qs.`
  );
});

test('All 5 books / 42 units (7A, 7B, 8A, 8B, 9A) pass full-coverage integrity checks', async () => {
  const { GRADE_8_UNITS } = await import('../data/curriculum8');
  const { GRADE_9_UNITS } = await import('../data/curriculum9');
  const allUnits = [...GRADE_7_UNITS, ...GRADE_8_UNITS, ...GRADE_9_UNITS];
  assert.equal(allUnits.length, 42, `Expected 42 total units, got ${allUnits.length}`);

  const expectedByGrade: Record<string, number> = {
    '7A': 10,
    '7B': 8,
    '8A': 8,
    '8B': 8,
    '9A': 8,
  };

  let grandEntries = 0;
  let grandCore = 0;
  let grandGrammar = 0;
  let grandReading = 0;
  let grandPhonics = 0;
  const seenUnitIds = new Set<string>();

  for (const [gradeId, expectedCount] of Object.entries(expectedByGrade)) {
    const units = allUnits.filter((u) => u.gradeId === gradeId);
    assert.equal(units.length, expectedCount, `${gradeId} should have ${expectedCount} units`);

    let totalEntries = 0;
    let coreEntries = 0;
    let grammarQs = 0;
    let readingQs = 0;
    let phonicsQs = 0;

    for (const unit of units) {
      assert.ok(!seenUnitIds.has(unit.id), `Duplicate unit id: ${unit.id}`);
      seenUnitIds.add(unit.id);

      const summary = getUnitCoverageSummary(unit);
      assert.equal(summary.isFull, true, `${unit.id} should be fullCoverage`);
      assert.equal(summary.hasPhonics, true, `${unit.id} missing phonics`);
      assert.equal(summary.hasGrammar, true, `${unit.id} missing grammar`);
      assert.equal(summary.hasGrammarQuiz, true, `${unit.id} missing grammar quiz`);
      assert.equal(summary.hasDialogues, true, `${unit.id} missing dialogues`);
      assert.equal(summary.hasReading, true, `${unit.id} missing reading passage`);
      assert.equal(summary.hasPhonicsQuiz, true, `${unit.id} missing phonics quiz`);

      const waves = buildWordWaves(unit.words, 10);
      assert.equal(
        waves.reduce((s, w) => s + w.words.length, 0),
        unit.words.length,
        `${unit.id} lost words during wave splitting`
      );
      for (const wave of waves) {
        assert.ok(wave.words.length >= 5, `${unit.id} ${wave.label} is tiny (${wave.words.length})`);
      }

      const boss = pickBossWords(unit.words);
      assert.equal(boss.length, 5, `${unit.id} bossWords length != 5`);
      for (const b of boss) {
        assert.equal(isSpellableWord(b), true, `${unit.id} boss picked unspellable: ${b.word}`);
      }

      const seenWords = new Set<string>();
      for (const w of unit.words) {
        const key = w.word.toLowerCase().trim();
        assert.ok(!seenWords.has(key), `Duplicate word in ${unit.id}: ${w.word}`);
        seenWords.add(key);
        assert.ok(w.word.length > 0 && w.meaning.length > 0, `${unit.id} blank word/meaning`);
        assert.ok(w.exampleEn.length > 0 && w.exampleZh.length > 0, `${unit.id} blank example for ${w.word}`);
        if (w.core) coreEntries += 1;
      }

      for (const q of unit.grammarQuiz ?? []) {
        assert.ok(q.options.length >= 4, `${q.id} should have >= 4 options`);
        assert.ok(q.answerIndex >= 0 && q.answerIndex < q.options.length, `${q.id} invalid answerIndex`);
        assert.ok(q.explanation.length > 4, `${q.id} missing explanation`);
        grammarQs += 1;
      }

      assert.ok((unit.reading?.paragraphs.length ?? 0) >= 2, `${unit.id} needs >= 2 reading paragraphs`);
      assert.ok((unit.reading?.questions.length ?? 0) >= 3, `${unit.id} needs >= 3 reading Qs`);
      for (const rq of unit.reading?.questions ?? []) {
        assert.equal(rq.options.length, 4, `${rq.id} should have 4 options`);
        assert.ok(rq.answerIndex >= 0 && rq.answerIndex < 4, `${rq.id} invalid answerIndex`);
        assert.ok(rq.explanation.length > 4, `${rq.id} missing explanation`);
        readingQs += 1;
      }

      assert.ok((unit.phonicsQuiz?.length ?? 0) >= 4, `${unit.id} needs >= 4 phonics Qs`);
      for (const pq of unit.phonicsQuiz ?? []) {
        assert.equal(pq.options.length, 4, `${pq.id} should have 4 options`);
        assert.ok(pq.answerIndex >= 0 && pq.answerIndex < 4, `${pq.id} invalid answerIndex`);
        assert.ok(pq.targetAudio.length > 0 && pq.explanation.length > 4, `${pq.id} missing targetAudio/explanation`);
        phonicsQs += 1;
      }

      totalEntries += unit.words.length;
    }

    console.log(
      `Verified ${gradeId}: ${units.length} units, ${totalEntries} entries (${coreEntries} core), ${grammarQs} grammar Qs, ${readingQs} reading Qs, ${phonicsQs} phonics Qs.`
    );
    grandEntries += totalEntries;
    grandCore += coreEntries;
    grandGrammar += grammarQs;
    grandReading += readingQs;
    grandPhonics += phonicsQs;
  }

  console.log(
    `GRAND TOTAL (5 books / 42 units): ${grandEntries} entries (${grandCore} core), ${grandGrammar} grammar Qs, ${grandReading} reading Qs, ${grandPhonics} phonics Qs.`
  );
});

test('No phonics question displayHint leaks the exact answer option', async () => {
  const { GRADE_8_UNITS } = await import('../data/curriculum8');
  const { GRADE_9_UNITS } = await import('../data/curriculum9');
  const allUnits = [...GRADE_7_UNITS, ...GRADE_8_UNITS, ...GRADE_9_UNITS];
  for (const unit of allUnits) {
    for (const pq of unit.phonicsQuiz ?? []) {
      const answer = pq.options[pq.answerIndex]?.trim().toLowerCase();
      if (pq.displayHint) {
        assert.notEqual(
          pq.displayHint.trim().toLowerCase(),
          answer,
          `${unit.id} ${pq.id} displayHint leaks exact answer`
        );
      }
    }
  }
});

test('sanitizeProgress defends against corrupted localStorage and invalid backup values', async () => {
  const { sanitizeProgress, DEFAULT_PROGRESS } = await import('./storage');
  const cleaned = sanitizeProgress({
    coins: -999,
    unitStars: 'bad',
    waveStars: [],
    grammarCleared: { g1: true, g2: 'yes' },
    mistakes: 'oops',
    unlockedPets: [123, 'ghost'],
    activePetId: 'ghost',
    audioPrefs: { bgmEnabled: 'yes', sfxEnabled: 'no', speechRate: 99 },
    freeExploreMode: 'yes',
    customUnits: [
      { id: 'empty', title: 'Empty', words: [] },
      {
        id: 'valid',
        title: 'Valid',
        words: [{ id: 'w1', word: 'apple', meaning: '苹果' }],
      },
    ],
  });
  assert.equal(cleaned.coins, DEFAULT_PROGRESS.coins);
  assert.deepEqual(cleaned.unitStars, {});
  assert.deepEqual(cleaned.waveStars, {});
  assert.deepEqual(cleaned.grammarCleared, { g1: true });
  assert.deepEqual(cleaned.mistakes, {});
  assert.deepEqual(cleaned.unlockedPets, ['xingli']);
  assert.equal(cleaned.activePetId, 'xingli');
  assert.equal(cleaned.audioPrefs.bgmEnabled, false);
  assert.equal(cleaned.audioPrefs.sfxEnabled, true);
  assert.equal(cleaned.audioPrefs.speechRate, 1.25);
  assert.equal(cleaned.freeExploreMode, false);
  assert.equal(cleaned.customUnits.length, 1);
  assert.equal(cleaned.customUnits[0].id, 'valid');
});

test('parseTextbookContent classifies 七年级下册 as 7B and 八年级下册 as 8B', async () => {
  const { parseTextbookContent } = await import('./repoParser');
  const r7b = parseTextbookContent('英语七年级下册.csv', 'word,meaning\nfox,狐狸');
  const r8b = parseTextbookContent('英语八年级下册.csv', 'word,meaning\ncourage,勇气');
  assert.equal(r7b[0]?.gradeId, '7B');
  assert.equal(r8b[0]?.gradeId, '8B');
});
