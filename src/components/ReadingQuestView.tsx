import { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Coins,
  Eye,
  EyeOff,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { CompanionPet, ContinentTheme, UnitData } from '../types';
import { audioEngine, speakEnglish } from '../utils/audio';
import { computeGrammarReward } from '../utils/curriculum';

interface ReadingQuestViewProps {
  unit: UnitData;
  continent: ContinentTheme;
  activePet: CompanionPet;
  speechRate: number;
  onComplete: (result: {
    starsEarned: number;
    coinsEarned: number;
    wrongCount: number;
    mode: 'reading';
  }) => void;
  onExit: () => void;
}

export function ReadingQuestView({
  unit,
  continent,
  activePet,
  speechRate,
  onComplete,
  onExit,
}: ReadingQuestViewProps) {
  const reading = unit.reading;
  const coinMultiplier =
    activePet.bonusType === 'EXTRA_COINS' ? (activePet.id === 'yueling' ? 1.35 : 1.2) : 1;

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showTranslation, setShowTranslation] = useState(false);
  const [wrongCount, setWrongCount] = useState(0);
  const [earnedPreview, setEarnedPreview] = useState(0);

  if (!reading || reading.questions.length === 0) {
    return (
      <div className="mx-auto max-w-[760px] px-4 py-12 text-center">
        <p className="text-sm text-[#586B60]">本单元暂无阅读闯关篇章。</p>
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

  const questions = reading.questions;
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
        mode: 'reading',
      });
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
  };

  return (
    <div className="mx-auto w-full max-w-[1160px] px-4 py-6 sm:px-6">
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
              {unit.code} · {reading.kindLabel}闯关 · 第 {index + 1}/{questions.length} 题
            </p>
            <h1 className="font-display text-base font-bold text-[#1D2E25]">{reading.title}</h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 text-xs font-semibold text-[#B06C14] tabular-nums">
            <Coins className="h-4 w-4" />
            <span>+{earnedPreview}</span>
          </span>
          <button
            type="button"
            aria-expanded={showTranslation}
            onClick={() => setShowTranslation((s) => !s)}
            className="flex items-center gap-1 rounded-lg border border-[#D7E2D6] bg-[#F8FAF7] px-2.5 py-1.5 text-xs font-medium text-[#176442] hover:bg-[#EDF7E8] whitespace-nowrap shrink-0"
          >
            {showTranslation ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            <span>{showTranslation ? '隐藏译文' : '对照译文'}</span>
          </button>
        </div>
      </div>

      {/* Progress segments */}
      <div className="mb-5 flex gap-1.5" aria-label="答题进度">
        {questions.map((q, i) => (
          <div
            key={q.id}
            className="h-2 flex-1 rounded-full transition-colors"
            style={{
              backgroundColor:
                i < index ? '#1F8A5B' : i === index ? continent.accentColor : '#DCE5DA',
            }}
          />
        ))}
      </div>

      {/* Split Layout: Passage on Left, Question on Right */}
      <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
        <article className="rounded-2xl border border-[#D7E2D6] bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECF1EB] pb-3">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-semibold text-[#1F8A5B]">
                <BookOpen className="h-3.5 w-3.5" />
                <span>{reading.sourceNote}</span>
              </p>
              <p className="mt-1 text-xs text-[#586B60]">{reading.summaryZh}</p>
            </div>
            <button
              type="button"
              onClick={() =>
                speakEnglish(reading.paragraphs.map((p) => p.en).join(' '), speechRate)
              }
              className="flex items-center gap-1.5 rounded-lg border border-[#D7E2D6] px-3 py-1.5 text-xs font-medium text-[#1F8A5B] hover:bg-[#EDF7E8] whitespace-nowrap shrink-0"
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>整篇朗读</span>
            </button>
          </div>

          <div className="mt-4 space-y-4">
            {reading.paragraphs.map((para, pIdx) => (
              <div
                key={pIdx}
                className="rounded-xl border border-[#ECF1EB] bg-[#F8FAF7] px-4 py-3.5"
              >
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#1F8A5B]">
                    {para.label || `第 ${pIdx + 1} 段`}
                  </span>
                  <button
                    type="button"
                    onClick={() => speakEnglish(para.en, speechRate)}
                    aria-label={`朗读 ${para.label || `第 ${pIdx + 1} 段`}`}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#D7E2D6] bg-white text-[#1F8A5B] hover:bg-[#EDF7E8]"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="font-sans text-sm leading-relaxed text-[#1D2E25] sm:text-[15px]">
                  {para.en}
                </p>
                {showTranslation && (
                  <p className="mt-2 border-t border-[#E4ECE2] pt-2 text-xs leading-relaxed text-[#586B60]">
                    {para.zh}
                  </p>
                )}
              </div>
            ))}
          </div>
        </article>

        {/* Interactive Comprehension Check */}
        <section className="rounded-2xl border border-[#D7E2D6] bg-white p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[#9A6512]">根据左侧文章作答</p>
              <h2 className="mt-1.5 font-display text-lg font-bold leading-snug text-[#1D2E25]">
                {current.prompt}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => speakEnglish(current.prompt, speechRate)}
              aria-label="朗读阅读题干"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#D7E2D6] text-[#1F8A5B] hover:bg-[#EDF7E8]"
            >
              <Volume2 className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-5 space-y-2.5">
            {current.options.map((opt, optIdx) => {
              const picked = selected === optIdx;
              const rightOpt = optIdx === current.answerIndex;
              let cls =
                'border-[#D7E2D6] bg-white text-[#1D2E25] hover:border-[#1F8A5B] hover:bg-[#F3FAF5]';
              if (isAnswered) {
                if (rightOpt) cls = 'border-[#1F8A5B] bg-[#EDF7E8] text-[#176442]';
                else if (picked) cls = 'border-[#C94A38] bg-[#FCEAE7] text-[#9A2F20]';
                else cls = 'border-[#E6ECE5] bg-[#F9FBF8] text-[#7A8C81]';
              }
              return (
                <button
                  key={optIdx}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleChoose(optIdx)}
                  className={`flex w-full items-center gap-3 rounded-xl border-2 px-4 py-3 text-left text-sm font-semibold transition-colors disabled:cursor-default ${cls}`}
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#ECF1EB] text-xs font-bold text-[#1D2E25]">
                    {String.fromCharCode(65 + optIdx)}
                  </span>
                  <span className="flex-1">{opt}</span>
                  {isAnswered && rightOpt && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1F8A5B]" />
                  )}
                  {isAnswered && picked && !rightOpt && (
                    <XCircle className="h-4 w-4 shrink-0 text-[#C94A38]" />
                  )}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div
              className={`mt-5 rounded-xl border px-4 py-3.5 ${
                isCorrect ? 'border-[#B9E2C7] bg-[#EDF7E8]' : 'border-[#E6B8B0] bg-[#FCEAE7]'
              }`}
            >
              <p
                className={`text-sm font-bold ${isCorrect ? 'text-[#176442]' : 'text-[#9A2F20]'}`}
              >
                {isCorrect ? '理解准确！' : '看看原文线索：'}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#334A3C]">{current.explanation}</p>
              <button
                type="button"
                onClick={handleNext}
                className="mt-3 flex w-full items-center justify-center gap-1 rounded-xl bg-[#1F8A5B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#176F48]"
              >
                <span>{index + 1 >= questions.length ? '查看闯关奖励' : '下一题'}</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
