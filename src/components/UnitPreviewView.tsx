import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Ear,
  MessageCircle,
  Play,
  Shield,
  Sparkles,
  Star,
  Volume2,
} from 'lucide-react';
import type { ContinentTheme, PlayerProgress, UnitData } from '../types';
import { speakEnglish } from '../utils/audio';
import { buildWordWaves, getUnitCoverageSummary, getWaveKey } from '../utils/curriculum';

type PreviewTab = 'vocab' | 'dialogue' | 'reading' | 'grammar' | 'phonics';

interface UnitPreviewViewProps {
  unit: UnitData;
  continent: ContinentTheme;
  progress: PlayerProgress;
  speechRate: number;
  isLocked?: boolean;
  starsNeeded?: number;
  onChangeSpeechRate: (rate: number) => void;
  onBack: () => void;
  onStartArenaWave: (waveIndex: number) => void;
  onStartBoss: () => void;
  onStartGrammar: () => void;
  onStartReading: () => void;
  onStartPhonics: () => void;
}

export function UnitPreviewView({
  unit,
  continent,
  progress,
  speechRate,
  isLocked = false,
  starsNeeded = 0,
  onChangeSpeechRate,
  onBack,
  onStartArenaWave,
  onStartBoss,
  onStartGrammar,
  onStartReading,
  onStartPhonics,
}: UnitPreviewViewProps) {
  const waves = useMemo(() => buildWordWaves(unit.words, 10), [unit.words]);
  const summary = useMemo(() => getUnitCoverageSummary(unit), [unit]);
  const [activeTab, setActiveTab] = useState<PreviewTab>('vocab');
  const [selectedWaveIdx, setSelectedWaveIdx] = useState(0);

  const safeWaveIdx = Math.min(selectedWaveIdx, Math.max(0, waves.length - 1));
  const grammarDone = Boolean(progress.grammarCleared[unit.id]);
  const readingDone = Boolean(progress.readingCleared[unit.id]);
  const phonicsDone = Boolean(progress.phonicsCleared[unit.id]);

  const tabs: Array<{ id: PreviewTab; label: string; icon: typeof BookOpen; show: boolean }> = [
    { id: 'vocab', label: `词汇波次 (${unit.words.length})`, icon: BookOpen, show: true },
    {
      id: 'dialogue',
      label: '句型对话',
      icon: MessageCircle,
      show: true,
    },
    {
      id: 'reading',
      label: '阅读闯关',
      icon: BookOpen,
      show: summary.hasReading,
    },
    {
      id: 'grammar',
      label: '语法工坊',
      icon: Sparkles,
      show: summary.hasGrammar || summary.hasGrammarQuiz,
    },
    {
      id: 'phonics',
      label: '语音拼读',
      icon: Ear,
      show: summary.hasPhonics,
    },
  ];

  const visibleTabs = tabs.filter((t) => t.show);
  const currentTab = visibleTabs.some((t) => t.id === activeTab) ? activeTab : 'vocab';
  const currentWaveWords = waves[safeWaveIdx]?.words ?? unit.words;

  return (
    <div className="mx-auto w-full max-w-[1040px] px-4 py-6 sm:px-6">
      {/* Header Row */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1 rounded-lg border border-[#D7E2D6] bg-white px-3 py-2 text-xs font-medium text-[#1D2E25] hover:bg-[#F3F7F2] whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>返回地图</span>
          </button>
          <div>
            <p className="text-xs text-[#586B60] tabular-nums">
              {continent.name} · {unit.gradeLabel} · {unit.code} ·{' '}
              {summary.isFull ? `完整版 ${unit.words.length} 词条` : `${unit.words.length} 个核心词`}
            </p>
            <h1 className="font-display text-2xl font-bold text-[#1D2E25]">{unit.title}</h1>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#586B60]">
          <span>朗读语速</span>
          {[
            { label: '慢速', val: 0.78 },
            { label: '标准', val: 0.92 },
            { label: '稍快', val: 1.08 },
          ].map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => onChangeSpeechRate(opt.val)}
              className={`rounded-md px-2.5 py-1.5 font-medium transition-colors whitespace-nowrap shrink-0 ${
                Math.abs(speechRate - opt.val) < 0.05
                  ? 'bg-[#1F8A5B] text-white'
                  : 'bg-[#E4ECE2] text-[#1D2E25] hover:bg-[#D7E2D6]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Quick Action Strip */}
      <div
        className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D7E2D6] px-5 py-4"
        style={{ backgroundColor: continent.softBg }}
      >
        <div className="text-sm text-[#1D2E25]">
          <p className="font-semibold">{unit.topicZh}</p>
          <p className="mt-0.5 text-xs text-[#4D5F53] tabular-nums">
            {isLocked
              ? `当前为预习模式（还差 ${starsNeeded} 颗星解锁闯关，也可回地图开启「自由选关」）。`
              : summary.waveCount > 1
              ? `已拆分为 ${summary.waveCount} 组短局波次，每组约 2 分钟，轻松刷完本单元全部词汇与短语。`
              : `本单元共 ${unit.words.length} 词，可先预习跟读再开始闯关。`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isLocked}
            onClick={() => onStartArenaWave(safeWaveIdx)}
            className="flex items-center gap-1.5 rounded-xl bg-[#1F8A5B] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#176F48] disabled:cursor-not-allowed disabled:bg-[#C6D3C5] whitespace-nowrap shrink-0"
          >
            <Play className="h-3.5 w-3.5" />
            <span>
              {waves.length > 1 ? `玩第 ${safeWaveIdx + 1} 组` : '开始探索闯关'}
            </span>
          </button>

          {summary.hasReading && (
            <button
              type="button"
              disabled={isLocked}
              onClick={onStartReading}
              className="flex items-center gap-1.5 rounded-xl border border-[#B9E2C7] bg-white px-4 py-2.5 text-xs font-semibold text-[#176442] hover:bg-[#EDF7E8] disabled:cursor-not-allowed disabled:border-[#DCE4DA] disabled:bg-[#F3F6F2] disabled:text-[#7E8F84] whitespace-nowrap shrink-0"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>{readingDone ? '重读闯关' : '阅读闯关'}</span>
            </button>
          )}

          {summary.hasGrammarQuiz && (
            <button
              type="button"
              disabled={isLocked}
              onClick={onStartGrammar}
              className="flex items-center gap-1.5 rounded-xl border border-[#B9E2C7] bg-white px-4 py-2.5 text-xs font-semibold text-[#176442] hover:bg-[#EDF7E8] disabled:cursor-not-allowed disabled:border-[#DCE4DA] disabled:bg-[#F3F6F2] disabled:text-[#7E8F84] whitespace-nowrap shrink-0"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{grammarDone ? '再练语法' : '语法闯关'}</span>
            </button>
          )}

          {summary.hasPhonicsQuiz && (
            <button
              type="button"
              disabled={isLocked}
              onClick={onStartPhonics}
              className="flex items-center gap-1.5 rounded-xl border border-[#B9E2C7] bg-white px-4 py-2.5 text-xs font-semibold text-[#176442] hover:bg-[#EDF7E8] disabled:cursor-not-allowed disabled:border-[#DCE4DA] disabled:bg-[#F3F6F2] disabled:text-[#7E8F84] whitespace-nowrap shrink-0"
            >
              <Ear className="h-3.5 w-3.5" />
              <span>{phonicsDone ? '再练听音' : '听音闯关'}</span>
            </button>
          )}

          <button
            type="button"
            disabled={isLocked}
            onClick={onStartBoss}
            className="flex items-center gap-1.5 rounded-xl border border-[#E6C58E] bg-[#FDF6E7] px-4 py-2.5 text-xs font-semibold text-[#9A6512] hover:bg-[#FAEBCC] disabled:cursor-not-allowed disabled:border-[#DCE4DA] disabled:bg-[#F3F6F2] disabled:text-[#7E8F84] whitespace-nowrap shrink-0"
          >
            <Shield className="h-3.5 w-3.5" />
            <span>护盾要塞</span>
          </button>
        </div>
      </div>

      {/* Knowledge Module Tabs */}
      <div
        role="tablist"
        aria-label="单元知识板块"
        className="mb-5 flex flex-wrap gap-2 border-b border-[#DCE5DA] pb-3"
      >
        {visibleTabs.map((tab) => {
          const Icon = tab.icon;
          const active = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#1D2E25] text-white'
                  : 'border border-[#D7E2D6] bg-white text-[#586B60] hover:text-[#1D2E25]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ── Tab 1: Vocabulary & Waves ── */}
      {currentTab === 'vocab' && (
        <div className="space-y-5">
          {waves.length > 1 && (
            <section className="rounded-2xl border border-[#D7E2D6] bg-white p-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-bold text-[#1D2E25]">
                  选择波次关卡（每组 2 分钟）
                </h2>
                <span className="text-xs text-[#586B60] tabular-nums">
                  共 {summary.wordCount} 词 + {summary.phraseCount} 短语/缩略词
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {waves.map((wave) => {
                  const stars = progress.waveStars[getWaveKey(unit.id, wave.index)] ?? 0;
                  const active = wave.index === safeWaveIdx;
                  return (
                    <div
                      key={wave.index}
                      className={`flex flex-col justify-between rounded-xl border p-3.5 transition-colors ${
                        active
                          ? 'border-[#1F8A5B] bg-[#F3FAF5]'
                          : 'border-[#DCE5DA] bg-[#F9FBF8]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedWaveIdx(wave.index)}
                            className="font-display text-sm font-bold text-[#1D2E25] hover:text-[#1F8A5B]"
                          >
                            {wave.label}
                          </button>
                          <span className="flex items-center gap-0.5" aria-label={`本组 ${stars} 星`}>
                            {[1, 2, 3].map((n) => (
                              <Star
                                key={n}
                                className={`h-3 w-3 ${
                                  n <= stars
                                    ? 'fill-[#D98218] text-[#D98218]'
                                    : 'text-[#D7E2D6]'
                                }`}
                              />
                            ))}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#586B60] tabular-nums">
                          {wave.words.length} 词条 ·{' '}
                          {wave.words.slice(0, 2).map((w) => w.word).join(', ')}…
                        </p>
                      </div>

                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedWaveIdx(wave.index)}
                          className={`flex-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                            active
                              ? 'border-[#1F8A5B] bg-white text-[#176442]'
                              : 'border-[#D7E2D6] bg-white text-[#586B60] hover:text-[#1D2E25]'
                          }`}
                        >
                          查看词表
                        </button>
                        <button
                          type="button"
                          disabled={isLocked}
                          onClick={() => onStartArenaWave(wave.index)}
                          className="rounded-lg bg-[#1F8A5B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#176F48] disabled:cursor-not-allowed disabled:bg-[#C6D3C5]"
                        >
                          开玩
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          <section className="rounded-2xl border border-[#D7E2D6] bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[#1D2E25]">
                {waves.length > 1
                  ? `${waves[safeWaveIdx].label} 词表（${currentWaveWords.length} 词条）`
                  : `核心词汇表（${unit.words.length} 词）`}
              </h2>
              {summary.isFull && (
                <span className="text-xs text-[#586B60]">
                  加粗词为课标重点词（依据人教版 2024 新教材）
                </span>
              )}
            </div>

            <div className="mt-4 divide-y divide-[#ECF1EB]">
              {currentWaveWords.map((w) => (
                <div
                  key={w.id}
                  className="grid gap-2 py-3 sm:grid-cols-[210px_1fr_44px] sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span
                        className={`font-display text-base text-[#1D2E25] ${
                          w.core ? 'font-extrabold' : 'font-semibold'
                        }`}
                      >
                        {w.word}
                      </span>
                      {w.pos && <span className="text-xs text-[#586B60]">{w.pos}</span>}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7E72]">
                      {w.phonetic && <span>{w.phonetic}</span>}
                      {w.note && <span className="text-[#9A6512]">({w.note})</span>}
                    </div>
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-[#1D2E25]">{w.meaning}</p>
                    <p className="mt-0.5 text-xs text-[#586B60]">
                      {w.exampleEn} — {w.exampleZh}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => speakEnglish(w.word, speechRate)}
                    aria-label={`朗读 ${w.word}`}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D7E2D6] text-[#1F8A5B] transition-colors hover:bg-[#EDF7E8]"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ── Tab 2: Key Sentences & Mini-Dialogues ── */}
      {currentTab === 'dialogue' && (
        <div className="space-y-5">
          <section className="rounded-2xl border border-[#D7E2D6] bg-white p-5 sm:p-6">
            <h2 className="font-display text-lg font-bold text-[#1D2E25]">核心句型跟读</h2>
            <p className="mt-1 text-xs text-[#586B60]">{unit.topicZh}</p>

            <div className="mt-4 divide-y divide-[#ECF1EB]">
              {unit.previewSentences.map((sent, idx) => (
                <div
                  key={idx}
                  className="flex items-start justify-between gap-4 py-3.5 first:pt-1 last:pb-1"
                >
                  <div>
                    <p className="font-display text-base font-semibold text-[#1D2E25]">
                      {sent.en}
                    </p>
                    <p className="mt-1 text-sm text-[#586B60]">{sent.zh}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakEnglish(sent.en, speechRate)}
                    aria-label="朗读句子"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#D7E2D6] text-[#1F8A5B] transition-colors hover:bg-[#EDF7E8]"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {unit.dialogues?.map((dlg, dIdx) => (
            <section
              key={dIdx}
              className="rounded-2xl border border-[#D7E2D6] bg-white p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#1D2E25]">{dlg.title}</h2>
                  <p className="mt-0.5 text-xs text-[#586B60]">{dlg.scenarioZh}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    speakEnglish(dlg.lines.map((l) => l.en).join(' '), speechRate)
                  }
                  className="flex items-center gap-1.5 rounded-lg border border-[#D7E2D6] px-3 py-1.5 text-xs font-medium text-[#1F8A5B] hover:bg-[#EDF7E8]"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>连读整段</span>
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {dlg.lines.map((line, lIdx) => (
                  <div
                    key={lIdx}
                    className="flex items-start justify-between gap-3 rounded-xl border border-[#ECF1EB] bg-[#F8FAF7] px-4 py-3"
                  >
                    <div>
                      <span className="text-xs font-bold text-[#1F8A5B]">{line.speaker}</span>
                      <p className="mt-0.5 font-display text-sm font-semibold text-[#1D2E25] sm:text-base">
                        {line.en}
                      </p>
                      <p className="mt-0.5 text-xs text-[#586B60]">{line.zh}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakEnglish(line.en, speechRate)}
                      aria-label={`朗读 ${line.speaker} 的台词`}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#D7E2D6] bg-white text-[#1F8A5B] hover:bg-[#EDF7E8]"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* ── Tab 2.5: Section B Reading & Long Dialogue Quest ── */}
      {currentTab === 'reading' && unit.reading && (
        <div className="space-y-5">
          <section className="rounded-2xl border border-[#D7E2D6] bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#1F8A5B]">{unit.reading.sourceNote}</p>
                <h2 className="mt-1 font-display text-lg font-bold text-[#1D2E25]">
                  {unit.reading.title}
                </h2>
                <p className="mt-1 text-xs text-[#586B60]">{unit.reading.summaryZh}</p>
              </div>
              <div className="flex items-center gap-2">
                {readingDone && (
                  <span className="flex items-center gap-1 text-xs font-semibold text-[#1F8A5B]">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>已通关</span>
                  </span>
                )}
                <button
                  type="button"
                  onClick={() =>
                    speakEnglish(
                      unit.reading?.paragraphs.map((p) => p.en).join(' ') ?? '',
                      speechRate
                    )
                  }
                  className="flex items-center gap-1.5 rounded-lg border border-[#D7E2D6] px-3 py-1.5 text-xs font-medium text-[#1F8A5B] hover:bg-[#EDF7E8]"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>整篇朗读</span>
                </button>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {unit.reading.paragraphs.map((para, pIdx) => (
                <div
                  key={pIdx}
                  className="rounded-xl border border-[#ECF1EB] bg-[#F8FAF7] px-4 py-3.5"
                >
                  <div className="mb-1 flex items-center justify-between gap-2">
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
                  <p className="text-sm leading-relaxed text-[#1D2E25]">{para.en}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#586B60]">{para.zh}</p>
                </div>
              ))}
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#B9E2C7] bg-[#EDF7E8] p-5">
            <div>
              <h3 className="font-display text-base font-bold text-[#1D2E25]">
                读完来挑战「{unit.reading.kindLabel}」理解闯关
              </h3>
              <p className="mt-0.5 text-xs text-[#425B4B] tabular-nums">
                共 {unit.reading.questions.length} 道阅读理解题，左侧可随时对照原文与听朗读。
              </p>
            </div>
            <button
              type="button"
              onClick={onStartReading}
              className="flex items-center gap-1.5 rounded-xl bg-[#1F8A5B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#176F48]"
            >
              <BookOpen className="h-4 w-4" />
              <span>{readingDone ? '再次挑战阅读' : '开始阅读闯关'}</span>
            </button>
          </div>
        </div>
      )}

      {/* ── Tab 3: Grammar Workshop ── */}
      {currentTab === 'grammar' && (
        <div className="space-y-5">
          {unit.grammarPoints?.map((gp, idx) => (
            <section
              key={idx}
              className="rounded-2xl border border-[#D7E2D6] bg-white p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#1D2E25]">{gp.title}</h2>
                  <p className="mt-1 text-sm text-[#586B60]">{gp.summary}</p>
                </div>
                {grammarDone && (
                  <span className="flex items-center gap-1 text-xs font-semibold text-[#1F8A5B]">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>已通关</span>
                  </span>
                )}
              </div>

              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#1D2E25]">
                {gp.rules.map((r, rIdx) => (
                  <li key={rIdx}>{r}</li>
                ))}
              </ul>

              <div className="mt-5 divide-y divide-[#ECF1EB] rounded-xl border border-[#ECF1EB] bg-[#F8FAF7] px-4">
                {gp.examples.map((ex, eIdx) => (
                  <div
                    key={eIdx}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div>
                      <p className="font-display text-sm font-semibold text-[#1D2E25]">{ex.en}</p>
                      <p className="mt-0.5 text-xs text-[#586B60]">{ex.zh}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakEnglish(ex.en, speechRate)}
                      aria-label="朗读语法例句"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#D7E2D6] bg-white text-[#1F8A5B] hover:bg-[#EDF7E8]"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          ))}

          {summary.hasGrammarQuiz && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#B9E2C7] bg-[#EDF7E8] p-5">
              <div>
                <h3 className="font-display text-base font-bold text-[#1D2E25]">
                  准备好检验本单元语法了吗？
                </h3>
                <p className="mt-0.5 text-xs text-[#425B4B] tabular-nums">
                  共 {unit.grammarQuiz?.length} 道精选题，答对即得金币奖励，错题附详细规律解析。
                </p>
              </div>
              <button
                type="button"
                onClick={onStartGrammar}
                className="flex items-center gap-1.5 rounded-xl bg-[#1F8A5B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#176F48]"
              >
                <Sparkles className="h-4 w-4" />
                <span>{grammarDone ? '再次挑战语法' : '开始语法闯关'}</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* ── Tab 4: Phonics & Pronunciation ── */}
      {currentTab === 'phonics' && unit.phonics && (
        <div className="space-y-5">
          <section className="rounded-2xl border border-[#D7E2D6] bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[#1D2E25]">
                {unit.phonics.title}
              </h2>
              <div className="flex items-center gap-3">
                {phonicsDone && (
                  <span className="flex items-center gap-1 text-xs font-semibold text-[#1F8A5B]">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>已通关</span>
                  </span>
                )}
                <span className="font-display text-sm font-bold text-[#1F8A5B]">
                  {unit.phonics.symbols}
                </span>
              </div>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#586B60]">{unit.phonics.tip}</p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {unit.phonics.examples.map((ex, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => speakEnglish(ex.word.replace(/[↘↗]/g, ''), speechRate)}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#D7E2D6] bg-[#F8FAF7] px-4 py-3 text-left transition-colors hover:border-[#1F8A5B] hover:bg-[#EDF7E8]"
                >
                  <div>
                    <p className="font-display text-base font-bold text-[#1D2E25]">{ex.word}</p>
                    {ex.tip && <p className="mt-0.5 text-xs text-[#586B60]">{ex.tip}</p>}
                  </div>
                  <Volume2 className="h-4 w-4 shrink-0 text-[#1F8A5B]" />
                </button>
              ))}
            </div>
          </section>

          {summary.hasPhonicsQuiz && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#B9E2C7] bg-[#EDF7E8] p-5">
              <div>
                <h3 className="font-display text-base font-bold text-[#1D2E25]">
                  听音辨音标小游戏
                </h3>
                <p className="mt-0.5 text-xs text-[#425B4B] tabular-nums">
                  共 {unit.phonicsQuiz?.length} 道听辨题，自动播报示范音，锻炼耳朵抓长短音与重音。
                </p>
              </div>
              <button
                type="button"
                onClick={onStartPhonics}
                className="flex items-center gap-1.5 rounded-xl bg-[#1F8A5B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#176F48]"
              >
                <Ear className="h-4 w-4" />
                <span>{phonicsDone ? '再次挑战听音' : '开始听音闯关'}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
