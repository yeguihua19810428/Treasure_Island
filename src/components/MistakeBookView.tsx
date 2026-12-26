import { useMemo, useState } from 'react';
import { CheckCircle2, Play, RotateCcw, Trash2, Volume2 } from 'lucide-react';
import type { GradeId, MistakeRecord, VocabEntry } from '../types';
import { speakEnglish } from '../utils/audio';

interface MistakeBookViewProps {
  mistakes: Record<string, MistakeRecord>;
  speechRate: number;
  onStartReview: (words: VocabEntry[]) => void;
  onRemoveMistake: (vocabId: string) => void;
  onGoToMap: () => void;
}

const GRADE_TABS: Array<{ id: 'ALL' | GradeId; label: string }> = [
  { id: 'ALL', label: '全部年级' },
  { id: '7A', label: '七上' },
  { id: '7B', label: '七下' },
  { id: '8A', label: '八上' },
  { id: '8B', label: '八下' },
  { id: '9A', label: '九上' },
];

export function MistakeBookView({
  mistakes,
  speechRate,
  onStartReview,
  onRemoveMistake,
  onGoToMap,
}: MistakeBookViewProps) {
  const [gradeFilter, setGradeFilter] = useState<'ALL' | GradeId>('ALL');
  const [statusFilter, setStatusFilter] = useState<'pending' | 'mastered' | 'all'>('pending');

  const records = useMemo(() => {
    return Object.values(mistakes)
      .filter((r) => (gradeFilter === 'ALL' ? true : r.gradeId === gradeFilter))
      .filter((r) =>
        statusFilter === 'pending'
          ? !r.mastered
          : statusFilter === 'mastered'
          ? r.mastered
          : true
      )
      .sort((a, b) => b.lastWrongAt - a.lastWrongAt);
  }, [gradeFilter, mistakes, statusFilter]);

  const pendingCount = Object.values(mistakes).filter((r) => !r.mastered).length;
  const masteredCount = Object.values(mistakes).filter((r) => r.mastered).length;

  const launchReview = () => {
    const vocabList: VocabEntry[] = records.map((r) => ({
      id: r.vocabId,
      word: r.word,
      phonetic: r.phonetic,
      pos: r.pos,
      meaning: r.meaning,
      exampleEn: r.exampleEn,
      exampleZh: r.exampleZh,
      unitId: r.unitId,
      gradeId: r.gradeId,
    }));
    if (vocabList.length > 0) onStartReview(vocabList);
  };

  return (
    <div className="mx-auto w-full max-w-[1040px] px-4 py-6 sm:px-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1D2E25] sm:text-3xl">
            复习错题本
          </h1>
          <p className="mt-1 text-sm text-[#586B60] tabular-nums">
            待复习 {pendingCount} 词 · 已掌握 {masteredCount} 词 · 重练时连续答对 2 次自动标为已掌握
          </p>
        </div>

        <button
          type="button"
          disabled={records.length === 0}
          onClick={launchReview}
          className="flex items-center gap-1.5 rounded-xl bg-[#1F8A5B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#176F48] disabled:cursor-not-allowed disabled:bg-[#C6D3C5] whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-4 w-4" />
          <span className="tabular-nums">
            {records.length > 14 ? `重练错题（随机 14/${records.length}）` : '一键重练当前错题'}
          </span>
        </button>
      </div>

      {/* Filters */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#E4ECE2] p-1">
          {GRADE_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setGradeFilter(tab.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                gradeFilter === tab.id
                  ? 'bg-white text-[#1D2E25] shadow-xs'
                  : 'text-[#586B60] hover:text-[#1D2E25]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-[#E4ECE2] p-1">
          {[
            { id: 'pending' as const, label: '待复习' },
            { id: 'mastered' as const, label: '已掌握' },
            { id: 'all' as const, label: '全部' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                statusFilter === tab.id
                  ? 'bg-white text-[#1D2E25] shadow-xs'
                  : 'text-[#586B60] hover:text-[#1D2E25]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mistake list or empty state */}
      {records.length === 0 ? (
        <div className="rounded-2xl border border-[#D7E2D6] bg-white p-12 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-[#1F8A5B]" />
          <h2 className="mt-3 font-display text-xl font-bold text-[#1D2E25]">
            当前筛选下没有错题记录
          </h2>
          <p className="mt-1.5 text-sm text-[#586B60]">
            闯关或护盾挑战中答错的单词会自动收录到这里，方便考前集中突破。
          </p>
          <button
            type="button"
            onClick={onGoToMap}
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-[#1F8A5B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#176F48]"
          >
            <Play className="h-4 w-4" />
            <span>去大地图闯关</span>
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#D7E2D6] bg-white">
          <div className="divide-y divide-[#ECF1EB]">
            {records.map((rec) => (
              <div
                key={rec.vocabId}
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
              >
                <div className="min-w-[200px] flex-1">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="font-display text-lg font-bold text-[#1D2E25]">
                      {rec.word}
                    </span>
                    {rec.pos && <span className="text-xs text-[#586B60]">{rec.pos}</span>}
                    <span className="text-sm font-semibold text-[#1D2E25]">{rec.meaning}</span>
                  </div>
                  <p className="mt-1 text-xs text-[#586B60] tabular-nums">
                    {rec.unitLabel} · 错误 {rec.errorCount} 次 · 连对进度 {Math.min(rec.streakCorrect, 2)}/2 ·{' '}
                    {rec.mastered ? '已掌握' : '待复习'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => speakEnglish(rec.word, speechRate)}
                    aria-label={`朗读 ${rec.word}`}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D7E2D6] text-[#1F8A5B] hover:bg-[#EDF7E8]"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveMistake(rec.vocabId)}
                    aria-label={`移出 ${rec.word}`}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D7E2D6] text-[#6B7E72] hover:border-[#C94A38] hover:text-[#C94A38]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
