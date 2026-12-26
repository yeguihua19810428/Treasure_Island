import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Delete, HelpCircle, Shield, Volume2 } from 'lucide-react';
import type { CompanionPet, ContinentTheme, UnitData, VocabEntry } from '../types';
import { audioEngine, speakEnglish } from '../utils/audio';
import { pickBossWords } from '../utils/curriculum';
import { isMeaningConflicting } from '../utils/repoParser';
import { ShieldFortressSvg } from './PetAvatar';

interface ShieldBossViewProps {
  unit: UnitData;
  continent: ContinentTheme;
  allPool: VocabEntry[];
  activePet: CompanionPet;
  speechRate: number;
  paused?: boolean;
  onWrong: (word: VocabEntry) => void;
  onComplete: (result: {
    starsEarned: number;
    coinsEarned: number;
    wrongCount: number;
    mode: 'boss';
  }) => void;
  onExit: () => void;
}

const KEYBOARD_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];

const LAYER_META = [
  { layer: 1, title: '补全字母', desc: '点击或用键盘输入缺失的字母' },
  { layer: 2, title: '听音选义', desc: '聆听发音并选出中文释义' },
  { layer: 3, title: '情境填空', desc: '根据例句语境选出正确单词' },
  { layer: 4, title: '句型拼句', desc: '按正确语序点击词块组成句子' },
  { layer: 5, title: '最后一击', desc: '用英文键盘完整拼出目标单词' },
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function shuffleDistinctOrder(tokens: string[]): Array<{ id: number; text: string }> {
  const base = tokens.map((text, id) => ({ id, text }));
  if (tokens.length <= 1) return base;
  const target = tokens.join(' ').toLowerCase();
  for (let attempt = 0; attempt < 6; attempt++) {
    const candidate = shuffle(base);
    if (candidate.map((t) => t.text).join(' ').toLowerCase() !== target) {
      return candidate;
    }
  }
  return [...base.slice(1), base[0]];
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function ShieldBossView({
  unit,
  continent,
  allPool,
  activePet,
  speechRate,
  paused = false,
  onWrong,
  onComplete,
  onExit,
}: ShieldBossViewProps) {
  const bonusHints = activePet.bonusType === 'EXTRA_HINT' ? (activePet.id === 'yunlong' ? 2 : 1) : 0;
  const coinMultiplier =
    activePet.bonusType === 'EXTRA_COINS' ? (activePet.id === 'yueling' ? 1.35 : 1.2) : 1;

  // Prefer spellable single words for Layer 1 & Layer 5 while supporting any unit size
  const pickedWords = useMemo(() => pickBossWords(shuffle(unit.words)), [unit.words]);

  const [layerIndex, setLayerIndex] = useState(0); // 0..4
  const [hintsLeft, setHintsLeft] = useState(1 + bonusHints);
  const [wrongCount, setWrongCount] = useState(0);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [cracking, setCracking] = useState(false);

  const crackingRef = useRef(false);
  const wrongCountRef = useRef(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const fallbackWord: VocabEntry = unit.words[0] ?? {
    id: '__empty__',
    word: 'hello',
    phonetic: '',
    pos: '',
    meaning: '你好',
    exampleEn: 'Hello!',
    exampleZh: '你好！',
    unitId: unit.id,
    gradeId: unit.gradeId,
  };
  const targetWord = pickedWords[layerIndex] ?? fallbackWord;
  const cleanWord = targetWord.word.trim().toLowerCase();

  // Layer 1 missing letter index & options
  const missingIdx = useMemo(() => {
    const candidates: number[] = [];
    for (let i = 1; i < cleanWord.length; i++) {
      if (/[a-z]/.test(cleanWord[i])) candidates.push(i);
    }
    return candidates.length > 0 ? candidates[Math.floor(candidates.length / 2)] : 0;
  }, [cleanWord]);

  const missingLetter = cleanWord[missingIdx] ?? 'a';
  const letterChoices = useMemo(() => {
    const alpha = 'abcdefghijklmnopqrstuvwxyz'.split('').filter((ch) => ch !== missingLetter);
    return shuffle([missingLetter, ...shuffle(alpha).slice(0, 5)]);
  }, [missingLetter]);

  // Layer 2 & 3 distractors with meaning-conflict exclusion
  const choiceOptions = useMemo(() => {
    const filtered = shuffle(allPool.filter((w) => !isMeaningConflicting(w, targetWord)));
    const chosen: VocabEntry[] = [targetWord];
    for (const cand of filtered) {
      if (chosen.length >= 4) break;
      if (!chosen.some((x) => isMeaningConflicting(x, cand))) {
        chosen.push(cand);
      }
    }
    if (chosen.length < 4) {
      for (const cand of shuffle(allPool)) {
        if (chosen.length >= 4) break;
        if (!chosen.some((x) => x.word.toLowerCase() === cand.word.toLowerCase())) {
          chosen.push(cand);
        }
      }
    }
    return shuffle(chosen);
  }, [allPool, targetWord]);

  // Layer 3 blanked sentence (handles regex special chars safely)
  const blankedSentence = useMemo(() => {
    const regex = new RegExp(`\\b${escapeRegExp(targetWord.word)}\\w*\\b`, 'i');
    if (regex.test(targetWord.exampleEn)) {
      return targetWord.exampleEn.replace(regex, '______');
    }
    return `We should remember the word ______ (${targetWord.meaning}).`;
  }, [targetWord]);

  // Layer 4 sentence scramble (prefer concise <= 14 word sentence)
  const targetSentence = useMemo(() => {
    const candidates = [
      ...unit.previewSentences,
      { en: targetWord.exampleEn, zh: targetWord.exampleZh },
    ].filter((s) => s.en && s.zh);
    const concise = candidates.find(
      (s) => s.en.replace(/[.!?]+$/, '').trim().split(/\s+/).length <= 14
    );
    return concise ?? candidates[0] ?? { en: targetWord.exampleEn, zh: targetWord.exampleZh };
  }, [targetWord.exampleEn, targetWord.exampleZh, unit.previewSentences]);

  const sentenceTokens = useMemo(() => {
    const cleaned = targetSentence.en.replace(/[.!?]+$/, '').trim();
    return cleaned.split(/\s+/).filter(Boolean);
  }, [targetSentence.en]);

  const [scrambledTokens, setScrambledTokens] = useState<Array<{ id: number; text: string }>>([]);
  const [selectedTokens, setSelectedTokens] = useState<Array<{ id: number; text: string }>>([]);

  // Layer 5 typing
  const [typedWord, setTypedWord] = useState('');

  useEffect(() => {
    crackingRef.current = false;
    setCracking(false);
    if (layerIndex === 3) {
      setScrambledTokens(shuffleDistinctOrder(sentenceTokens));
      setSelectedTokens([]);
    }
    if (layerIndex === 1) {
      speakEnglish(targetWord.word, speechRate);
    }
    if (layerIndex === 4) {
      setTypedWord('');
    }
    setFeedback(null);
  }, [layerIndex, sentenceTokens, speechRate, targetWord.word]);

  const advanceLayer = useCallback(() => {
    if (crackingRef.current) return;
    crackingRef.current = true;
    audioEngine.playShieldBreak();
    setCracking(true);
    setFeedback({ type: 'ok', text: `第 ${layerIndex + 1} 层护盾已击破！` });
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      if (layerIndex >= 4) {
        const wCount = wrongCountRef.current;
        const stars = wCount === 0 ? 3 : wCount <= 2 ? 2 : 1;
        const coins = Math.round((80 + (3 - Math.min(wCount, 3)) * 20) * coinMultiplier);
        onComplete({
          starsEarned: stars,
          coinsEarned: coins,
          wrongCount: wCount,
          mode: 'boss',
        });
      } else {
        setLayerIndex((l) => l + 1);
      }
    }, 640);
  }, [coinMultiplier, layerIndex, onComplete]);

  const triggerWrong = useCallback(
    (msg: string) => {
      if (crackingRef.current) return;
      audioEngine.playWrong();
      wrongCountRef.current += 1;
      setWrongCount(wrongCountRef.current);
      onWrong(targetWord);
      setFeedback({ type: 'err', text: `${msg}（已记入错题本）` });
    },
    [onWrong, targetWord]
  );

  const handleLayer1Choice = useCallback(
    (ch: string) => {
      if (crackingRef.current) return;
      const lower = ch.toLowerCase();
      if (lower === missingLetter) {
        speakEnglish(targetWord.word, speechRate);
        advanceLayer();
      } else {
        triggerWrong(`不是「${lower.toUpperCase()}」，再观察一下词形`);
      }
    },
    [advanceLayer, missingLetter, speechRate, targetWord.word, triggerWrong]
  );

  const submitLayer5 = useCallback(() => {
    if (crackingRef.current || !typedWord.trim()) return;
    if (typedWord.trim().toLowerCase() === cleanWord) {
      speakEnglish(targetWord.word, speechRate);
      advanceLayer();
    } else {
      triggerWrong(`再检查一下拼写哦，提示：首字母是 ${cleanWord[0].toUpperCase()}`);
    }
  }, [advanceLayer, cleanWord, speechRate, targetWord.word, triggerWrong, typedWord]);

  // Physical keyboard support for BOTH Layer 1 & Layer 5
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (paused || crackingRef.current || unit.words.length === 0) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (document.querySelector('[role="dialog"]')) return;
      if (layerIndex === 0 && /^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        const lower = e.key.toLowerCase();
        if (!letterChoices.includes(lower)) {
          setFeedback({
            type: 'err',
            text: `候选字母中没有「${lower.toUpperCase()}」，请从下方 6 个字母中选择`,
          });
          return;
        }
        handleLayer1Choice(lower);
      } else if (layerIndex === 4) {
        if (e.key === 'Backspace') {
          e.preventDefault();
          setTypedWord((s) => s.slice(0, -1));
        } else if (e.key === 'Enter') {
          e.preventDefault();
          submitLayer5();
        } else if (/^[a-zA-Z '-]$/.test(e.key) && typedWord.length < cleanWord.length + 2) {
          setTypedWord((s) => s + e.key.toLowerCase());
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cleanWord.length, handleLayer1Choice, layerIndex, letterChoices, paused, submitLayer5, typedWord.length, unit.words.length]);

  const useHint = () => {
    if (hintsLeft <= 0 || crackingRef.current) return;
    setHintsLeft((h) => h - 1);
    audioEngine.playClick();
    if (layerIndex === 0) {
      setFeedback({ type: 'ok', text: `提示：缺少的字母是「${missingLetter.toUpperCase()}」` });
    } else if (layerIndex === 1 || layerIndex === 2) {
      speakEnglish(targetWord.word, speechRate);
      setFeedback({
        type: 'ok',
        text: `提示：单词首字母为 ${cleanWord[0].toUpperCase()}，共 ${cleanWord.length} 个字母`,
      });
    } else if (layerIndex === 3) {
      setFeedback({
        type: 'ok',
        text: `提示：句首前两个词是「${sentenceTokens.slice(0, 2).join(' ')}」`,
      });
    } else {
      // Progressive hint: reveal at least one more correct letter from the current match prefix
      let matchingPrefixLen = 0;
      while (
        matchingPrefixLen < typedWord.length &&
        matchingPrefixLen < cleanWord.length &&
        typedWord[matchingPrefixLen] === cleanWord[matchingPrefixLen]
      ) {
        matchingPrefixLen += 1;
      }
      const nextLen = Math.min(
        cleanWord.length,
        Math.max(matchingPrefixLen + 1, Math.ceil(cleanWord.length / 2))
      );
      setTypedWord(cleanWord.slice(0, nextLen));
      setFeedback({ type: 'ok', text: `提示已补全前 ${nextLen} 个字母` });
    }
  };

  const layersRemaining = 5 - layerIndex;
  const meta = LAYER_META[layerIndex];
  const needsSpaceKey = cleanWord.includes(' ');
  const needsHyphenKey = cleanWord.includes('-');
  const needsApostropheKey = cleanWord.includes("'");

  if (unit.words.length === 0) {
    return (
      <div className="mx-auto max-w-[760px] px-4 py-12 text-center">
        <p className="text-sm text-[#586B60]">本单元暂无词条，无法开启五层护盾要塞。</p>
        <button
          type="button"
          onClick={onExit}
          className="mt-4 rounded-xl bg-[#1F8A5B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#176F48]"
        >
          返回
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[960px] px-4 py-5 sm:px-6">
      {/* Top Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D7E2D6] bg-white px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="flex items-center gap-1 rounded-lg border border-[#D7E2D6] px-2.5 py-1.5 text-xs font-medium text-[#1D2E25] hover:bg-[#F3F7F2] whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>返回</span>
          </button>
          <div>
            <p className="text-xs text-[#586B60] tabular-nums">
              {unit.code} · 五层护盾要塞 · 第 {layerIndex + 1}/5 层
            </p>
            <h2 className="font-display text-base font-bold text-[#1D2E25]">{unit.title}</h2>
          </div>
        </div>

        <button
          type="button"
          disabled={hintsLeft <= 0 || cracking}
          onClick={useHint}
          className="flex items-center gap-1.5 rounded-lg border border-[#E6C58E] bg-[#FDF6E7] px-3 py-1.5 text-xs font-semibold text-[#9A6512] transition-colors hover:bg-[#FAEBCC] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          <HelpCircle className="h-3.5 w-3.5" />
          <span className="tabular-nums">提示（剩 {hintsLeft} 次）</span>
        </button>
      </div>

      {/* Main Split: Fortress Graphic + Challenge Panel */}
      <div className="grid gap-5 md:grid-cols-[240px_1fr]">
        <aside className="flex flex-col items-center justify-center rounded-2xl border border-[#D7E2D6] bg-white p-5 text-center">
          <div className={cracking ? 'animate-shield-crack' : ''}>
            <ShieldFortressSvg
              layersRemaining={layersRemaining}
              accentColor={continent.accentColor}
            />
          </div>
          <p className="mt-2 font-display text-base font-bold text-[#1D2E25] tabular-nums">
            剩余 {layersRemaining} 层护盾
          </p>
          <div className="mt-3 flex gap-1.5">
            {[0, 1, 2, 3, 4].map((n) => (
              <span
                key={n}
                className={`flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold ${
                  n < layerIndex
                    ? 'bg-[#D6F5E3] text-[#176442]'
                    : n === layerIndex
                    ? 'bg-[#D98218] text-white'
                    : 'bg-[#E9EFE8] text-[#6B7E72]'
                }`}
              >
                {n + 1}
              </span>
            ))}
          </div>
        </aside>

        <section className="flex flex-col justify-between rounded-2xl border border-[#D7E2D6] bg-white p-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#9A6512]">
              <Shield className="h-4 w-4" />
              <span>
                第 {meta.layer} 层 · {meta.title}
              </span>
              <span className="font-normal text-[#586B60]">· {meta.desc}</span>
            </div>

            {/* ── Layer 1: Fill missing letter ── */}
            {layerIndex === 0 && (
              <div className="mt-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-base font-medium text-[#586B60]">
                    中文提示：<strong className="text-[#1D2E25]">{targetWord.meaning}</strong>
                  </p>
                  <button
                    type="button"
                    onClick={() => speakEnglish(targetWord.word, speechRate)}
                    className="flex items-center gap-1 rounded-lg border border-[#D7E2D6] px-2.5 py-1.5 text-xs font-medium hover:bg-[#F3F7F2]"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>读音</span>
                  </button>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                  {cleanWord.split('').map((ch, idx) => (
                    <span
                      key={idx}
                      className={`flex h-13 w-11 items-center justify-center rounded-xl border-2 font-display text-2xl font-bold ${
                        idx === missingIdx
                          ? 'border-[#D98218] bg-[#FDF6E7] text-[#9A6512]'
                          : 'border-[#D7E2D6] bg-[#F8FAF7] text-[#1D2E25]'
                      }`}
                    >
                      {idx === missingIdx ? (cracking ? missingLetter : '_') : ch}
                    </span>
                  ))}
                </div>

                <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-6">
                  {letterChoices.map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      disabled={cracking}
                      onClick={() => handleLayer1Choice(ch)}
                      className="rounded-xl border border-[#D7E2D6] bg-white py-3 font-display text-xl font-bold text-[#1D2E25] transition-colors hover:border-[#1F8A5B] hover:bg-[#EDF7E8] disabled:opacity-60"
                    >
                      {ch}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* ── Layer 2: Listening meaning choice ── */}
            {layerIndex === 1 && (
              <div className="mt-5">
                <div className="flex flex-col items-center rounded-xl border border-[#E6C58E] bg-[#FDF6E7] p-5 text-center">
                  <button
                    type="button"
                    onClick={() => speakEnglish(targetWord.word, speechRate)}
                    className="flex items-center gap-2 rounded-xl bg-[#D98218] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#BD6E10]"
                  >
                    <Volume2 className="h-5 w-5" />
                    <span>点击重听单词发音</span>
                  </button>
                  <p className="mt-2 text-xs text-[#7E5A1E]">
                    {targetWord.phonetic || '听清元音与重音再作答'}
                  </p>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {choiceOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={cracking}
                      onClick={() => {
                        if (crackingRef.current) return;
                        if (opt.word.toLowerCase() === cleanWord) {
                          advanceLayer();
                        } else {
                          triggerWrong(`再听一遍发音，正确答案对应 ${targetWord.meaning}`);
                        }
                      }}
                      className="rounded-xl border border-[#D7E2D6] bg-white px-4 py-3.5 text-left text-sm font-semibold text-[#1D2E25] transition-colors hover:border-[#1F8A5B] hover:bg-[#EDF7E8] disabled:opacity-60"
                    >
                      <span>{opt.meaning}</span>
                      {opt.pos && (
                        <span className="ml-2 text-xs font-normal text-[#586B60]">{opt.pos}</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* ── Layer 3: Context fill in blank ── */}
            {layerIndex === 2 && (
              <div className="mt-5">
                <div className="rounded-xl border border-[#D7E2D6] bg-[#F8FAF7] p-5">
                  <p className="font-display text-lg font-semibold leading-relaxed text-[#1D2E25]">
                    {blankedSentence}
                  </p>
                  <p className="mt-2 text-sm text-[#586B60]">{targetWord.exampleZh}</p>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {choiceOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={cracking}
                      onClick={() => {
                        if (crackingRef.current) return;
                        if (opt.word.toLowerCase() === cleanWord) {
                          speakEnglish(targetWord.exampleEn, speechRate);
                          advanceLayer();
                        } else {
                          triggerWrong(`这个词填入语境不太合适，提示：${targetWord.meaning}`);
                        }
                      }}
                      className="rounded-xl border border-[#D7E2D6] bg-white px-4 py-3.5 text-center font-display text-lg font-bold text-[#1D2E25] transition-colors hover:border-[#1F8A5B] hover:bg-[#EDF7E8] disabled:opacity-60"
                    >
                      {opt.word}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* ── Layer 4: Sentence scramble ── */}
            {layerIndex === 3 && (
              <div className="mt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-base font-medium text-[#1D2E25]">{targetSentence.zh}</p>
                  <button
                    type="button"
                    onClick={() => speakEnglish(targetSentence.en, speechRate)}
                    className="flex items-center gap-1 rounded-lg border border-[#D7E2D6] px-2.5 py-1.5 text-xs font-medium hover:bg-[#F3F7F2]"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>听整句</span>
                  </button>
                </div>

                <div className="mt-4 flex min-h-[68px] flex-wrap items-center gap-2 rounded-xl border-2 border-dashed border-[#BCD1BA] bg-[#F8FAF7] p-3">
                  {selectedTokens.length === 0 ? (
                    <span className="text-xs text-[#7B8E82]">点击下方词块拼出完整英语句子</span>
                  ) : (
                    selectedTokens.map((tok) => (
                      <button
                        key={tok.id}
                        type="button"
                        disabled={cracking}
                        onClick={() => {
                          if (crackingRef.current) return;
                          setSelectedTokens((prev) => prev.filter((x) => x.id !== tok.id));
                          setScrambledTokens((prev) => [...prev, tok]);
                        }}
                        className="rounded-lg border border-[#1F8A5B] bg-[#E8F8EE] px-3 py-1.5 text-sm font-semibold text-[#176442] disabled:opacity-60"
                      >
                        {tok.text}
                      </button>
                    ))
                  )}
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {scrambledTokens.map((tok) => (
                    <button
                      key={tok.id}
                      type="button"
                      disabled={cracking}
                      onClick={() => {
                        if (crackingRef.current) return;
                        audioEngine.playClick();
                        setScrambledTokens((prev) => prev.filter((x) => x.id !== tok.id));
                        setSelectedTokens((prev) => [...prev, tok]);
                      }}
                      className="rounded-lg border border-[#D7E2D6] bg-white px-3 py-2 text-sm font-semibold text-[#1D2E25] transition-colors hover:border-[#1F8A5B] disabled:opacity-60"
                    >
                      {tok.text}
                    </button>
                  ))}
                </div>

                <div className="mt-5 flex justify-end gap-2">
                  <button
                    type="button"
                    disabled={cracking}
                    onClick={() => {
                      if (crackingRef.current) return;
                      setScrambledTokens(shuffleDistinctOrder(sentenceTokens));
                      setSelectedTokens([]);
                    }}
                    className="rounded-lg border border-[#D7E2D6] px-4 py-2 text-xs font-medium text-[#1D2E25] hover:bg-[#F3F7F2] disabled:opacity-60"
                  >
                    重排
                  </button>
                  <button
                    type="button"
                    disabled={selectedTokens.length === 0 || cracking}
                    onClick={() => {
                      if (crackingRef.current) return;
                      const attempt = selectedTokens.map((x) => x.text).join(' ').toLowerCase();
                      const expected = sentenceTokens.join(' ').toLowerCase();
                      if (attempt === expected) {
                        speakEnglish(targetSentence.en, speechRate);
                        advanceLayer();
                      } else {
                        triggerWrong('词序还不太对哦，可以听整句再调整');
                      }
                    }}
                    className="rounded-lg bg-[#1F8A5B] px-5 py-2 text-xs font-semibold text-white hover:bg-[#176F48] disabled:bg-[#C6D3C5]"
                  >
                    核验句子
                  </button>
                </div>
              </div>
            )}

            {/* ── Layer 5: Final blow spelling ── */}
            {layerIndex === 4 && (
              <div className="mt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-base font-bold text-[#1D2E25]">{targetWord.meaning}</p>
                    <p className="text-xs text-[#586B60] tabular-nums">
                      共 {cleanWord.length} 个字母 {targetWord.phonetic ? `· ${targetWord.phonetic}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakEnglish(targetWord.word, speechRate)}
                    className="flex items-center gap-1 rounded-lg border border-[#D7E2D6] px-2.5 py-1.5 text-xs font-medium hover:bg-[#F3F7F2]"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>听读音</span>
                  </button>
                </div>

                <div className="mt-4 flex min-h-[58px] items-center justify-center rounded-xl border-2 border-[#D98218] bg-[#FDF6E7] px-4 py-2 font-display text-2xl font-bold tracking-[0.18em] text-[#1D2E25]">
                  {typedWord || (
                    <span className="text-sm font-normal tracking-normal text-[#9A6512]">
                      点击下方键盘或直接打字拼写
                    </span>
                  )}
                </div>

                <div className="mt-4 space-y-1.5">
                  {KEYBOARD_ROWS.map((row, rIdx) => (
                    <div key={rIdx} className="flex justify-center gap-1 sm:gap-1.5">
                      {row.map((ch) => (
                        <button
                          key={ch}
                          type="button"
                          disabled={cracking}
                          onClick={() => {
                            if (crackingRef.current) return;
                            audioEngine.playClick();
                            setTypedWord((s) => (s.length < cleanWord.length + 2 ? s + ch : s));
                          }}
                          className="h-10 min-w-0 max-w-[44px] flex-1 rounded-lg border border-[#D7E2D6] bg-white font-display text-sm font-bold uppercase text-[#1D2E25] transition-colors hover:border-[#1F8A5B] hover:bg-[#EDF7E8] active:bg-[#D6F5E3] disabled:opacity-60"
                        >
                          {ch}
                        </button>
                      ))}
                    </div>
                  ))}
                  <div className="flex flex-wrap justify-center gap-2 pt-1">
                    {needsSpaceKey && (
                      <button
                        type="button"
                        disabled={cracking}
                        onClick={() => setTypedWord((s) => (s.length < cleanWord.length + 2 ? s + ' ' : s))}
                        className="h-10 rounded-lg border border-[#D7E2D6] bg-[#F3F7F2] px-4 text-xs font-semibold text-[#1D2E25] hover:bg-[#E4ECE2]"
                      >
                        空格
                      </button>
                    )}
                    {needsHyphenKey && (
                      <button
                        type="button"
                        disabled={cracking}
                        onClick={() => setTypedWord((s) => (s.length < cleanWord.length + 2 ? s + '-' : s))}
                        className="h-10 rounded-lg border border-[#D7E2D6] bg-[#F3F7F2] px-4 text-xs font-semibold text-[#1D2E25] hover:bg-[#E4ECE2]"
                      >
                        连字符 -
                      </button>
                    )}
                    {needsApostropheKey && (
                      <button
                        type="button"
                        disabled={cracking}
                        onClick={() => setTypedWord((s) => (s.length < cleanWord.length + 2 ? s + "'" : s))}
                        className="h-10 rounded-lg border border-[#D7E2D6] bg-[#F3F7F2] px-4 text-xs font-semibold text-[#1D2E25] hover:bg-[#E4ECE2]"
                      >
                        撇号 &apos;
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={cracking}
                      onClick={() => setTypedWord((s) => s.slice(0, -1))}
                      className="flex h-10 items-center gap-1 rounded-lg border border-[#D7E2D6] bg-[#F3F7F2] px-4 text-xs font-semibold text-[#1D2E25] hover:bg-[#E4ECE2] disabled:opacity-60"
                    >
                      <Delete className="h-4 w-4" />
                      <span>退格</span>
                    </button>
                    <button
                      type="button"
                      disabled={cracking}
                      onClick={submitLayer5}
                      className="h-10 rounded-lg bg-[#D98218] px-7 text-sm font-bold text-white transition-colors hover:bg-[#BD6E10] disabled:opacity-60"
                    >
                      发射最后一击
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {feedback && (
            <div
              className={`mt-5 rounded-xl px-4 py-2.5 text-sm font-semibold ${
                feedback.type === 'ok'
                  ? 'border border-[#1F8A5B] bg-[#E8F8EE] text-[#176442]'
                  : 'animate-shake-x border border-[#C94A38] bg-[#FCEAE7] text-[#9A2F20]'
              }`}
            >
              {feedback.text}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
