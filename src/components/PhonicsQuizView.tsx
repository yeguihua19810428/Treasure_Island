import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Coins,
  Ear,
  HelpCircle,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { CompanionPet, ContinentTheme, UnitData } from '../types';
import { audioEngine, speakEnglish } from '../utils/audio';
import { computeGrammarReward } from '../utils/curriculum';

interface PhonicsQuizViewProps {
  unit: UnitData;
  continent: ContinentTheme;
  activePet: CompanionPet;
  speechRate: number;
  onComplete: (result: {
    starsEarned: number;
    coinsEarned: number;
    wrongCount: number;
    mode: 'phonics';
  }) => void;
  onExit: () => void;
}

export function PhonicsQuizView({
  unit,
  continent,
  activePet,
  speechRate,
  onComplete,
  onExit,
}: PhonicsQuizViewProps) {
  const questions = unit.phonicsQuiz ?? [];
  const coinMultiplier =
    activePet.bonusType === 'EXTRA_COINS' ? (activePet.id === 'yueling' ? 1.35 : 1.2) : 1;

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [wrongCount, setWrongCount] = useState(0);
  const [earnedPreview, setEarnedPreview] = useState(0);

  const current = questions[index];

  // Auto-play the target pronunciation once when switching questions
  useEffect(() => {
    if (!current) return;
    const t = window.setTimeout(() => {
      speakEnglish(current.targetAudio.replace(/_/g, ' '), speechRate);
    }, 180);
    return () => window.clearTimeout(t);
  }, [current, speechRate]);

  if (questions.length === 0) {
    return (
      <div className="mx-auto max-w-[760px] px-4 py-12 text-center">
        <p className="text-sm text-[#586B60]">本单元暂无听音辨音题。</p>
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
        mode: 'phonics',
      });
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
    setShowHint(false);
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
              {unit.code} · 听音辨音闯关 · 第 {index + 1}/{questions.length} 题
            </p>
            <h1 className="font-display text-base font-bold text-[#1D2E25]">{unit.title}</h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 text-xs font-semibold text-[#B06C14] tabular-nums">
            <Coins className="h-4 w-4" />
            <span>+{earnedPreview}</span>
          </span>
          {current.displayHint && (
            <button
              type="button"
              aria-expanded={showHint}
              onClick={() => setShowHint((s) => !s)}
              className="flex items-center gap-1 rounded-lg border border-[#D7E2D6] bg-[#F8FAF7] px-2.5 py-1.5 text-xs font-medium text-[#176442] hover:bg-[#EDF7E8] whitespace-nowrap shrink-0"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span>{showHint ? '隐藏提示' : '音标提示'}</span>
            </button>
          )}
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

      {/* Question Card */}
      <div className="rounded-2xl border border-[#D7E2D6] bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#9A6512]">
            <Ear className="h-4 w-4" />
            <span>听示范发音，选出正确的字母 / 单词 / 规则</span>
          </div>
          {showHint && current.displayHint && (
            <span className="rounded-lg border border-[#C6E5D0] bg-[#EDF7E8] px-3 py-1 font-display text-xs font-bold text-[#176442]">
              提示：{current.displayHint}
            </span>
          )}
        </div>

        <h2 className="mt-3 font-display text-xl font-bold leading-snug text-[#1D2E25] sm:text-2xl">
          {current.promptZh}
        </h2>

        {/* Prominent Audio Playback Controls */}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => speakEnglish(current.targetAudio.replace(/_/g, ' '), speechRate)}
            className="flex items-center gap-2 rounded-xl bg-[#1F8A5B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#176F48]"
          >
            <Volume2 className="h-4 w-4" />
            <span>播放发音</span>
          </button>
          <button
            type="button"
            onClick={() =>
              speakEnglish(current.targetAudio.replace(/_/g, ' '), Math.max(0.62, speechRate - 0.22))
            }
            className="flex items-center gap-2 rounded-xl border border-[#D7E2D6] bg-[#F8FAF7] px-4 py-2.5 text-sm font-medium text-[#1D2E25] hover:bg-[#EDF7E8]"
          >
            <span>慢速听一遍</span>
          </button>
        </div>

        {/* Options */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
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
                className={`flex items-center gap-3 rounded-xl border-2 px-4 py-3.5 text-left font-display text-base font-semibold transition-colors disabled:cursor-default ${cls}`}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#ECF1EB] text-xs font-bold text-[#1D2E25]">
                  {String.fromCharCode(65 + optIdx)}
                </span>
                <span className="flex-1">{opt.replace(/_/g, ' ')}</span>
                {isAnswered && rightOpt && (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#1F8A5B]" />
                )}
                {isAnswered && picked && !rightOpt && (
                  <XCircle className="h-5 w-5 shrink-0 text-[#C94A38]" />
                )}
              </button>
            );
          })}
        </div>

        {/* Instant Feedback & Explanation */}
        {isAnswered && (
          <div
            className={`mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-3.5 ${
              isCorrect ? 'border-[#B9E2C7] bg-[#EDF7E8]' : 'border-[#E6B8B0] bg-[#FCEAE7]'
            }`}
          >
            <div className="min-w-[200px] flex-1">
              <p
                className={`text-sm font-bold ${isCorrect ? 'text-[#176442]' : 'text-[#9A2F20]'}`}
              >
                {isCorrect ? '听辨准确！' : '再仔细听听发音区别：'}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#334A3C]">{current.explanation}</p>
            </div>

            <button
              type="button"
              onClick={handleNext}
              className="flex items-center gap-1 rounded-xl bg-[#1F8A5B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#176F48] whitespace-nowrap shrink-0"
            >
              <span>{index + 1 >= questions.length ? '查看闯关奖励' : '下一题'}</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
