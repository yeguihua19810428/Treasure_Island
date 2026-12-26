import { Check, Coins, Lock } from 'lucide-react';
import type { CompanionPet, PlayerProgress } from '../types';
import { COMPANION_PETS } from '../data';
import { audioEngine } from '../utils/audio';
import { PetAvatar } from './PetAvatar';

interface PetHubViewProps {
  progress: PlayerProgress;
  onSelectPet: (petId: string) => void;
  onUnlockPet: (pet: CompanionPet) => void;
}

export function PetHubView({ progress, onSelectPet, onUnlockPet }: PetHubViewProps) {
  return (
    <div className="mx-auto w-full max-w-[1100px] px-4 py-6 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1D2E25] sm:text-3xl">
            萌宠乐园
          </h1>
          <p className="mt-1 text-sm text-[#586B60]">
            闯关与攻破护盾要塞可获得金币，解锁并携带你喜欢的奇幻伙伴一起出发。
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#E6C58E] bg-[#FDF6E7] px-4 py-2 text-sm font-bold text-[#9A6512] tabular-nums">
          <Coins className="h-4 w-4" />
          <span>当前金币：{progress.coins}</span>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {COMPANION_PETS.map((pet) => {
          const unlocked = progress.unlockedPets.includes(pet.id);
          const active = progress.activePetId === pet.id;
          const canAfford = progress.coins >= pet.unlockCoins;

          return (
            <article
              key={pet.id}
              className={`flex flex-col justify-between rounded-2xl border p-6 transition-colors ${
                active
                  ? 'border-[#1F8A5B] bg-[#F2FBF5]'
                  : 'border-[#D7E2D6] bg-white hover:border-[#A8BDA6]'
              }`}
            >
              <div className="flex flex-col items-center text-center">
                <div
                  className="flex h-28 w-28 items-center justify-center rounded-full"
                  style={{ backgroundColor: pet.secondaryColor }}
                >
                  <PetAvatar
                    pet={pet}
                    size={92}
                    className={active ? 'animate-float-slow' : ''}
                  />
                </div>
                <p className="mt-4 text-xs font-medium text-[#586B60]">
                  {pet.title} · {pet.bonusLabel}
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-[#1D2E25]">
                  {pet.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#586B60]">{pet.desc}</p>
              </div>

              <div className="mt-5 border-t border-[#ECF1EB] pt-4">
                {active ? (
                  <div className="flex items-center justify-center gap-1.5 rounded-xl bg-[#D6F5E3] py-2.5 text-xs font-bold text-[#176442]">
                    <Check className="h-4 w-4" />
                    <span>当前出战中</span>
                  </div>
                ) : unlocked ? (
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playClick();
                      onSelectPet(pet.id);
                    }}
                    className="w-full rounded-xl bg-[#1F8A5B] py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#176F48]"
                  >
                    切换出战
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => {
                      audioEngine.playVictory();
                      onUnlockPet(pet);
                    }}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#E6C58E] bg-[#FDF6E7] py-2.5 text-xs font-semibold text-[#9A6512] transition-colors hover:bg-[#FAEBCC] disabled:cursor-not-allowed disabled:border-[#DCE4DA] disabled:bg-[#F3F6F2] disabled:text-[#7E8F84] tabular-nums"
                  >
                    {canAfford ? <Coins className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                    <span>{pet.unlockCoins} 金币解锁</span>
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
