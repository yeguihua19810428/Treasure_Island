import { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Coins,
  HelpCircle,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { CompanionPet, ContinentTheme, UnitData } from '../types';
import { audioEngine, speakEnglish } from '../utils/audio';
import { computeGrammarReward } from '../utils/curriculum';

interface GrammarQuizViewProps {
  unit: UnitData;
  continent: ContinentTheme;
  activePet: CompanionPet;
  speechRate: number;
  onComplete: (result: {
    starsEarned: number;
    coinsEarned: number;
    wrongCount: number;
    mode: 'grammar';
  }) => void;
  onExit: () => void;
}

export function GrammarQuizView({
  unit,
  continent,
  activePet,
  speechRate,
  onComplete,
  onExit,
}: GrammarQuizViewProps) {
  const questions = unit.grammarQuiz ?? [];
  const rules = unit.grammarPoints ?? [];
  const coinMultiplier =
    activePet.bonusType === 'EXTRA_COINS' ? (activePet.id === 'yueling' ? 1.35 : 1.2) : 1;

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showRule, setShowRule] = useState(false);
  const [wrongCount, setWrongCount] = useState(0);
  const [earnedPreview, setEarnedPreview] = useState(0);

  if (questions.length === 0) {
    return (
      <div className="mx-auto max-w-[760px] px-4 py-12 text-center">
        <p className="text-sm text-[#586B60]">本单元暂无语法闯关题，先去挑战词汇波次吧。</p>
        <button
          type="button"
          onClick={onExit}
          className="mt-4 rounded-xl bg-[#1F8A5B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#176F48]"
        >
          返回单元预习
        </button>
      </div>
    );
  }

  const current = questions[index];
  const isAnswered = selected !== null;
  const isCorrect = selected === current.answerIndex;

  const handleChoose = (optIdx: number) => {
    if (isAnswered) return;
    setSelected(optIdx);
    if (optIdx === current.answerIndex) {
      audioEngine.playCorrect();
      setEarnedPreview((c) => c + Math.round(12 * coinMultiplier));
    } else {
      audioEngine.playWrong();
      setWrongCount((w) => w + 1);
    }
  };

  const handleNext = () => {
    audioEngine.playClick();
    if (index + 1 >= questions.length) {
      const reward = computeGrammarReward(wrongCount, questions.length, coinMultiplier);
      onComplete({
        starsEarned: reward.starsEarned,
        coinsEarned: reward.coinsEarned,
        wrongCount,
        mode: 'grammar',
      });
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
  };

  return (
    <div className="mx-auto w-full max-w-[820px] px-4 py-6 sm:px-6">
      {/* Compact HUD */}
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
              {unit.code} · 语法闯关 · 第 {index + 1}/{questions.length} 题
            </p>
            <h1 className="font-display text-base font-bold text-[#1D2E25]">{unit.title}</h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 text-xs font-semibold text-[#B06C14] tabular-nums">
            <Coins className="h-4 w-4" />
            <span>+{earnedPreview}</span>
          </span>
          {rules.length > 0 && (
            <button
              type="button"
              onClick={() => setShowRule((s) => !s)}
              aria-expanded={showRule}
              className="flex items-center gap-1 rounded-lg border border-[#D7E2D6] bg-[#F8FAF7] px-3 py-1.5 text-xs font-medium text-[#1D2E25] hover:bg-[#EDF7E8] whitespace-nowrap shrink-0"
            >
              <HelpCircle className="h-3.5 w-3.5 text-[#1F8A5B]" />
              <span>{showRule ? '收起提示' : '语法速查'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Progress Track */}
      <div className="mb-4 flex gap-1.5" aria-label="答题进度">
        {questions.map((q, idx) => (
          <div
            key={q.id}
            className={`h-2 flex-1 rounded-full transition-colors ${
              idx < index
                ? 'bg-[#1F8A5B]'
                : idx === index
                ? isAnswered
                  ? isCorrect
                    ? 'bg-[#1F8A5B]'
                    : 'bg-[#C94A38]'
                  : 'bg-[#D98218]'
                : 'bg-[#DCE5DA]'
            }`}
          />
        ))}
      </div>

      {/* Optional Rule Cheat-Sheet */}
      {showRule && rules.length > 0 && (
        <section
          className="mb-4 rounded-xl border border-[#C6E5D0] p-4"
          style={{ backgroundColor: continent.softBg }}
        >
          {rules.map((gp, rIdx) => (
            <div key={rIdx} className={rIdx > 0 ? 'mt-3 border-t border-[#D7E2D6] pt-3' : ''}>
              <h2 className="flex items-center gap-1.5 font-display text-sm font-bold text-[#1D2E25]">
                <BookOpen className="h-4 w-4 text-[#1F8A5B]" />
                <span>{gp.title}</span>
              </h2>
              <p className="mt-1 text-xs text-[#425B4B]">{gp.summary}</p>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-[#1D2E25]">
                {gp.rules.map((line, lIdx) => (
                  <li key={lIdx}>{line}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      {/* Question Card */}
      <section className="rounded-2xl border border-[#D7E2D6] bg-white p-6 shadow-xs sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#9A6512]">选择最合适的表达</p>
            <h2 className="mt-2 font-display text-xl font-bold leading-snug text-[#1D2E25] sm:text-2xl">
              {current.prompt}
            </h2>
            {current.contextZh && (
              <p className="mt-1.5 text-sm text-[#586B60]">{current.contextZh}</p>
            )}
          </div>
          {/[A-Za-z]{3,}/.test(current.prompt) && (
            <button
              type="button"
              onClick={() => speakEnglish(current.prompt.replace(/_{2,}/g, 'blank'), speechRate)}
              aria-label="朗读题干"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#D7E2D6] text-[#1F8A5B] hover:bg-[#EDF7E8]"
            >
              <Volume2 className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {current.options.map((opt, optIdx) => {
            let cls =
              'border-[#D7E2D6] bg-white text-[#1D2E25] hover:border-[#1F8A5B] hover:bg-[#F6FAF5]';
            if (isAnswered) {
              if (optIdx === current.answerIndex) {
                cls = 'border-[#1F8A5B] bg-[#E8F8EE] text-[#176442]';
              } else if (optIdx === selected) {
                cls = 'border-[#C94A38] bg-[#FCEAE7] text-[#9A2F20]';
              } else {
                cls = 'border-[#E6ECE5] bg-[#F8FAF7] text-[#7B8E82]';
              }
            }
            const letter = String.fromCharCode(65 + optIdx);
            return (
              <button
                key={optIdx}
                type="button"
                disabled={isAnswered}
                onClick={() => handleChoose(optIdx)}
                className={`flex items-center gap-3 rounded-xl border-2 px-4 py-3.5 text-left text-sm font-semibold transition-colors disabled:cursor-default ${cls}`}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-black/5 font-display text-xs font-bold">
                  {letter}
                </span>
                <span className="flex-1">{opt}</span>
                {isAnswered && optIdx === current.answerIndex && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1F8A5B]" />
                )}
                {isAnswered && optIdx === selected && optIdx !== current.answerIndex && (
                  <XCircle className="h-4 w-4 shrink-0 text-[#C94A38]" />
                )}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div
            className={`mt-6 rounded-xl border p-4 ${
              isCorrect
                ? 'border-[#B9E2C7] bg-[#EDF7E8] text-[#175B3D]'
                : 'border-[#E8B8B0] bg-[#FCEAE7] text-[#8A2C1F]'
            }`}
          >
            <p className="text-sm font-bold">
              {isCorrect ? '回答正确！' : '答错啦，记住这条规律：'}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[#1D2E25]">{current.explanation}</p>
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="flex items-center gap-1 rounded-xl bg-[#1F8A5B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#176F48]"
              >
                <span>{index + 1 >= questions.length ? '查看闯关奖励' : '下一题'}</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
