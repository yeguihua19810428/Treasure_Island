import { useEffect, useState } from 'react';
import { Coins, Map, Shield, Star } from 'lucide-react';
import type { CompanionPet, RewardSummary } from '../types';
import { audioEngine } from '../utils/audio';
import { PetAvatar, TreasureChestSvg } from './PetAvatar';

interface TreasureWinViewProps {
  reward: RewardSummary;
  activePet: CompanionPet;
  onBackToMap: () => void;
  onEnterBoss?: () => void;
}

export function TreasureWinView({
  reward,
  activePet,
  onBackToMap,
  onEnterBoss,
}: TreasureWinViewProps) {
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    audioEngine.playVictory();
    const timer = window.setTimeout(() => setOpened(true), 260);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="mx-auto flex min-h-[calc(100vh-88px)] w-full max-w-[640px] items-center justify-center px-4 py-8">
      <div className="animate-pop-in w-full rounded-2xl border border-[#D7E2D6] bg-white p-8 text-center shadow-sm">
        <p className="text-xs font-semibold text-[#1F8A5B]">
          {reward.mode === 'boss'
            ? '五层护盾全部击破'
            : reward.mode === 'reading'
            ? '阅读闯关完成'
            : reward.mode === 'phonics'
            ? '听音闯关完成'
            : reward.mode === 'grammar'
            ? '语法闯关完成'
            : reward.mode === 'review'
            ? '错题重练完成'
            : reward.subLabel
            ? `${reward.subLabel} · 探索完成`
            : '探索关卡完成'}
        </p>
        <h2 className="mt-1 font-display text-3xl font-bold text-[#1D2E25]">
          {reward.unitTitle}
        </h2>

        <div className="my-5 flex items-center justify-center gap-4">
          <PetAvatar pet={activePet} size={84} className="animate-float-slow" />
          <TreasureChestSvg open={opened} size={136} />
        </div>

        {/* Stars */}
        <div className="flex items-center justify-center gap-2">
          {[1, 2, 3].map((n) => (
            <Star
              key={n}
              className={`h-9 w-9 transition-transform duration-300 ${
                n <= reward.starsEarned
                  ? 'scale-105 fill-[#D98218] text-[#D98218]'
                  : 'text-[#DCE4DA]'
              }`}
            />
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-6 border-y border-[#ECF1EB] py-4 text-sm tabular-nums">
          <span className="flex items-center gap-1.5 font-bold text-[#B06C14]">
            <Coins className="h-4 w-4" />
            <span>获得 +{reward.coinsEarned} 金币</span>
          </span>
          <span className="text-[#586B60]">本轮错误 {reward.wrongCount} 次</span>
          {reward.newBest && (
            <span className="font-semibold text-[#1F8A5B]">
              {reward.mode === 'reading'
                ? '首次通关阅读闯关'
                : reward.mode === 'phonics'
                ? '首次通关听音闯关'
                : reward.mode === 'grammar'
                ? '首次通关语法工坊'
                : '刷新单元最高星级'}
            </span>
          )}
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={onBackToMap}
            className="flex items-center gap-1.5 rounded-xl border border-[#D7E2D6] bg-white px-5 py-2.5 text-sm font-semibold text-[#1D2E25] transition-colors hover:bg-[#F3F7F2]"
          >
            <Map className="h-4 w-4" />
            <span>
              {reward.mode === 'review'
                ? '返回错题本'
                : reward.mode === 'reading' ||
                  reward.mode === 'phonics' ||
                  reward.mode === 'grammar'
                ? '返回单元预习'
                : '返回大地图'}
            </span>
          </button>

          {reward.mode === 'arena' && onEnterBoss && (
            <button
              type="button"
              onClick={onEnterBoss}
              className="flex items-center gap-1.5 rounded-xl bg-[#D98218] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#BD6E10]"
            >
              <Shield className="h-4 w-4" />
              <span>继续挑战护盾要塞</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
