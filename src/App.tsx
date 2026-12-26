import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Coins,
  MessageSquareWarning,
  Music,
  Play,
  Shield,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  CompanionPet,
  GameScreen,
  PlayerProgress,
  RewardSummary,
  UnitData,
  VocabEntry,
} from './types';
import {
  COMPANION_PETS,
  CONTINENTS,
  getAllUnits,
  getContinentById,
  getPetById,
} from './data';
import {
  loadProgress,
  mergeCustomUnits,
  recordMistake,
  recordReviewCorrect,
  saveProgress,
} from './utils/storage';
import { audioEngine } from './utils/audio';
import { PetAvatar, ShieldFortressSvg } from './components/PetAvatar';
import { WorldMapView } from './components/WorldMapView';
import { UnitPreviewView } from './components/UnitPreviewView';
import { ArenaGameView } from './components/ArenaGameView';
import { ShieldBossView } from './components/ShieldBossView';
import { TreasureWinView } from './components/TreasureWinView';
import { GrammarQuizView } from './components/GrammarQuizView';
import { ReadingQuestView } from './components/ReadingQuestView';
import { PhonicsQuizView } from './components/PhonicsQuizView';
import { PetHubView } from './components/PetHubView';
import { MistakeBookView } from './components/MistakeBookView';
import { GitHubSyncModal } from './components/GitHubSyncModal';
import { FeedbackModal } from './components/FeedbackModal';
import { buildWordWaves, getWaveKey } from './utils/curriculum';
import { addBreadcrumb, setReporterContext } from './utils/bugReporter';

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [screen, setScreen] = useState<GameScreen>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('autostart') === '1' ? 'WORLD_MAP' : 'TITLE';
    } catch {
      return 'TITLE';
    }
  });
  const [activeUnitId, setActiveUnitId] = useState<string>('g7a-s1');
  const [activeWaveIdx, setActiveWaveIdx] = useState<number>(0);
  const [reviewWords, setReviewWords] = useState<VocabEntry[]>([]);
  const [reward, setReward] = useState<RewardSummary | null>(null);
  const [syncOpen, setSyncOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  const allUnits = useMemo(() => getAllUnits(progress.customUnits), [progress.customUnits]);
  const allVocabPool = useMemo(() => allUnits.flatMap((u) => u.words), [allUnits]);
  const activeUnit = useMemo(
    () => allUnits.find((u) => u.id === activeUnitId) ?? allUnits[0],
    [activeUnitId, allUnits]
  );
  const activeContinent = useMemo(
    () => getContinentById(activeUnit.continentId),
    [activeUnit.continentId]
  );
  const activePet = useMemo(
    () => getPetById(progress.activePetId),
    [progress.activePetId]
  );
  const totalStars = useMemo(
    () => allUnits.reduce((sum, u) => sum + (progress.unitStars[u.id] ?? 0), 0),
    [allUnits, progress.unitStars]
  );
  const pendingMistakeCount = useMemo(
    () => Object.values(progress.mistakes).filter((m) => !m.mastered).length,
    [progress.mistakes]
  );

  // Persist progress whenever it changes
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Keep audio engine in sync
  useEffect(() => {
    audioEngine.setPrefs(progress.audioPrefs.bgmEnabled, progress.audioPrefs.sfxEnabled);
  }, [progress.audioPrefs.bgmEnabled, progress.audioPrefs.sfxEnabled]);

  // Keep bug reporter context & breadcrumbs updated
  useEffect(() => {
    const unitInfo =
      screen === 'ARENA' ||
      screen === 'SHIELD_BOSS' ||
      screen === 'UNIT_PREVIEW' ||
      screen === 'GRAMMAR_QUIZ' ||
      screen === 'READING_QUEST' ||
      screen === 'PHONICS_QUIZ'
        ? activeUnitId === '__review__'
          ? '错题重练'
          : `${activeUnit.gradeLabel} ${activeUnit.code} ${activeUnit.title}`
        : '';
    setReporterContext(screen, unitInfo);
    addBreadcrumb(`进入 ${screen}${unitInfo ? ` · ${activeUnit.code}` : ''}`);
  }, [activeUnit.code, activeUnit.gradeLabel, activeUnit.title, activeUnitId, screen]);

  const toggleBgm = () => {
    setProgress((p) => ({
      ...p,
      audioPrefs: { ...p.audioPrefs, bgmEnabled: !p.audioPrefs.bgmEnabled },
    }));
  };

  const toggleSfx = () => {
    setProgress((p) => ({
      ...p,
      audioPrefs: { ...p.audioPrefs, sfxEnabled: !p.audioPrefs.sfxEnabled },
    }));
  };

  const setSpeechRate = (rate: number) => {
    setProgress((p) => ({
      ...p,
      audioPrefs: { ...p.audioPrefs, speechRate: rate },
    }));
  };

  const activeWaves = useMemo(() => buildWordWaves(activeUnit.words, 10), [activeUnit.words]);
  const safeWaveIdx = Math.min(activeWaveIdx, Math.max(0, activeWaves.length - 1));
  const activeWave = activeWaves[safeWaveIdx];

  const handleOpenUnit = useCallback((unit: UnitData, nextScreen: GameScreen, waveIdx = 0) => {
    audioEngine.playClick();
    setActiveUnitId(unit.id);
    setActiveWaveIdx(waveIdx);
    setScreen(nextScreen);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const handleWrongWord = useCallback(
    (word: VocabEntry) => {
      const unitObj = allUnits.find((u) => u.id === word.unitId);
      const unitLabel = unitObj ? `${unitObj.gradeLabel} · ${unitObj.code}` : word.gradeId;
      setProgress((p) => ({
        ...p,
        mistakes: recordMistake(p.mistakes, word, unitLabel),
      }));
    },
    [allUnits]
  );

  const handleReviewCorrect = useCallback((word: VocabEntry) => {
    setProgress((p) => ({
      ...p,
      mistakes: recordReviewCorrect(p.mistakes, word.id),
    }));
  }, []);

  const handleArenaComplete = useCallback(
    (res: {
      starsEarned: number;
      coinsEarned: number;
      wrongCount: number;
      mode: 'arena' | 'review';
    }) => {
      const isReview = res.mode === 'review';
      const prevStars = isReview ? 0 : progress.unitStars[activeUnit.id] ?? 0;
      const newBest = !isReview && res.starsEarned > prevStars;
      const waveKey = getWaveKey(activeUnit.id, safeWaveIdx);

      setProgress((p) => ({
        ...p,
        coins: p.coins + res.coinsEarned,
        unitStars: isReview
          ? p.unitStars
          : {
              ...p.unitStars,
              [activeUnit.id]: Math.max(p.unitStars[activeUnit.id] ?? 0, res.starsEarned),
            },
        waveStars: isReview
          ? p.waveStars
          : {
              ...p.waveStars,
              [waveKey]: Math.max(p.waveStars[waveKey] ?? 0, res.starsEarned),
            },
        arenaCleared: isReview
          ? p.arenaCleared
          : { ...p.arenaCleared, [activeUnit.id]: true },
      }));

      setReward({
        unitId: activeUnit.id,
        unitTitle: isReview ? '错题复习专场' : `${activeUnit.code} · ${activeUnit.title}`,
        subLabel: !isReview && activeWaves.length > 1 ? activeWave?.label : undefined,
        starsEarned: res.starsEarned,
        coinsEarned: res.coinsEarned,
        wrongCount: res.wrongCount,
        mode: res.mode,
        newBest,
      });
      setScreen('TREASURE_WIN');
    },
    [
      activeUnit.code,
      activeUnit.id,
      activeUnit.title,
      activeWave?.label,
      activeWaves.length,
      progress.unitStars,
      safeWaveIdx,
    ]
  );

  const handleGrammarComplete = useCallback(
    (res: { starsEarned: number; coinsEarned: number; wrongCount: number; mode: 'grammar' }) => {
      const prevCleared = Boolean(progress.grammarCleared[activeUnit.id]);
      setProgress((p) => ({
        ...p,
        coins: p.coins + res.coinsEarned,
        grammarCleared: { ...p.grammarCleared, [activeUnit.id]: true },
      }));
      setReward({
        unitId: activeUnit.id,
        unitTitle: `${activeUnit.code} · ${activeUnit.title}`,
        subLabel: '语法工坊',
        starsEarned: res.starsEarned,
        coinsEarned: res.coinsEarned,
        wrongCount: res.wrongCount,
        mode: 'grammar',
        newBest: !prevCleared,
      });
      setScreen('TREASURE_WIN');
    },
    [activeUnit.code, activeUnit.id, activeUnit.title, progress.grammarCleared]
  );

  const handleReadingComplete = useCallback(
    (res: { starsEarned: number; coinsEarned: number; wrongCount: number; mode: 'reading' }) => {
      const prevCleared = Boolean(progress.readingCleared[activeUnit.id]);
      setProgress((p) => ({
        ...p,
        coins: p.coins + res.coinsEarned,
        readingCleared: { ...p.readingCleared, [activeUnit.id]: true },
      }));
      setReward({
        unitId: activeUnit.id,
        unitTitle: `${activeUnit.code} · ${activeUnit.title}`,
        subLabel: '阅读闯关',
        starsEarned: res.starsEarned,
        coinsEarned: res.coinsEarned,
        wrongCount: res.wrongCount,
        mode: 'reading',
        newBest: !prevCleared,
      });
      setScreen('TREASURE_WIN');
    },
    [activeUnit.code, activeUnit.id, activeUnit.title, progress.readingCleared]
  );

  const handlePhonicsComplete = useCallback(
    (res: { starsEarned: number; coinsEarned: number; wrongCount: number; mode: 'phonics' }) => {
      const prevCleared = Boolean(progress.phonicsCleared[activeUnit.id]);
      setProgress((p) => ({
        ...p,
        coins: p.coins + res.coinsEarned,
        phonicsCleared: { ...p.phonicsCleared, [activeUnit.id]: true },
      }));
      setReward({
        unitId: activeUnit.id,
        unitTitle: `${activeUnit.code} · ${activeUnit.title}`,
        subLabel: '听音辨音',
        starsEarned: res.starsEarned,
        coinsEarned: res.coinsEarned,
        wrongCount: res.wrongCount,
        mode: 'phonics',
        newBest: !prevCleared,
      });
      setScreen('TREASURE_WIN');
    },
    [activeUnit.code, activeUnit.id, activeUnit.title, progress.phonicsCleared]
  );

  const handleBossComplete = useCallback(
    (res: { starsEarned: number; coinsEarned: number; wrongCount: number; mode: 'boss' }) => {
      const prevStars = progress.unitStars[activeUnit.id] ?? 0;
      const newBest = res.starsEarned > prevStars;

      setProgress((p) => ({
        ...p,
        coins: p.coins + res.coinsEarned,
        unitStars: {
          ...p.unitStars,
          [activeUnit.id]: Math.max(p.unitStars[activeUnit.id] ?? 0, res.starsEarned),
        },
        arenaCleared: { ...p.arenaCleared, [activeUnit.id]: true },
      }));

      setReward({
        unitId: activeUnit.id,
        unitTitle: `${activeUnit.code} · ${activeUnit.title}`,
        starsEarned: res.starsEarned,
        coinsEarned: res.coinsEarned,
        wrongCount: res.wrongCount,
        mode: 'boss',
        newBest,
      });
      setScreen('TREASURE_WIN');
    },
    [activeUnit.code, activeUnit.id, activeUnit.title, progress.unitStars]
  );

  const handleSelectPet = (petId: string) => {
    setProgress((p) => ({ ...p, activePetId: petId }));
  };

  const handleUnlockPet = (pet: CompanionPet) => {
    setProgress((p) => {
      if (p.coins < pet.unlockCoins || p.unlockedPets.includes(pet.id)) return p;
      return {
        ...p,
        coins: p.coins - pet.unlockCoins,
        unlockedPets: [...p.unlockedPets, pet.id],
        activePetId: pet.id,
      };
    });
  };

  const handleImportUnits = (units: UnitData[], repoUrl: string, label: string) => {
    setProgress((p) => ({
      ...p,
      customUnits: mergeCustomUnits(p.customUnits, units),
      lastRepoUrl: repoUrl,
      syncedRepoLabel: label,
    }));
  };

  const handleClearCustomUnits = () => {
    setProgress((p) => ({
      ...p,
      customUnits: [],
      syncedRepoLabel: '',
    }));
  };

  const handleRemoveMistake = (vocabId: string) => {
    setProgress((p) => {
      const next = { ...p.mistakes };
      delete next[vocabId];
      return { ...p, mistakes: next };
    });
  };

  const handleRestoreProgress = (restored: PlayerProgress) => {
    setProgress(restored);
  };

  const handlePrimaryCta = () => {
    audioEngine.playClick();
    if (screen === 'WORLD_MAP') {
      const nextUnit = allUnits.find((u) => (progress.unitStars[u.id] ?? 0) === 0) ?? allUnits[0];
      if (nextUnit) {
        setReviewWords([]);
        handleOpenUnit(nextUnit, 'ARENA');
      }
      return;
    }
    setScreen('WORLD_MAP');
  };

  const isReviewMode = screen === 'ARENA' && reviewWords.length > 0 && activeUnitId === '__review__';

  return (
    <div className="min-h-screen bg-[#F3F7F2] text-[#1D2E25]">
      {/* Strict 3-zone top navigation bar */}
      <header className="sticky top-0 z-30 border-b border-[#D7E2D6] bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setScreen('TITLE')}
            className="font-display text-lg font-extrabold tracking-tight text-[#1D2E25] whitespace-nowrap shrink-0"
          >
            语境浮岛
          </button>

          <nav className="hidden items-center gap-6 text-sm font-medium text-[#586B60] md:flex">
            <button
              type="button"
              onClick={() => {
                setReviewWords([]);
                if (activeUnitId === '__review__') setActiveUnitId(allUnits[0]?.id ?? 'g7a-s1');
                setScreen('WORLD_MAP');
              }}
              className={`transition-colors hover:text-[#1D2E25] whitespace-nowrap shrink-0 ${
                screen === 'WORLD_MAP' ? 'font-semibold text-[#1F8A5B]' : ''
              }`}
            >
              世界地图
            </button>
            <button
              type="button"
              onClick={() => {
                setReviewWords([]);
                if (activeUnitId === '__review__') setActiveUnitId(allUnits[0]?.id ?? 'g7a-s1');
                setScreen('PET_HUB');
              }}
              className={`transition-colors hover:text-[#1D2E25] whitespace-nowrap shrink-0 ${
                screen === 'PET_HUB' ? 'font-semibold text-[#1F8A5B]' : ''
              }`}
            >
              萌宠乐园
            </button>
            <button
              type="button"
              onClick={() => setScreen('MISTAKE_BOOK')}
              className={`transition-colors hover:text-[#1D2E25] whitespace-nowrap shrink-0 tabular-nums ${
                screen === 'MISTAKE_BOOK' ? 'font-semibold text-[#1F8A5B]' : ''
              }`}
            >
              {pendingMistakeCount > 0 ? `复习错题 (${pendingMistakeCount})` : '复习错题'}
            </button>
            <button
              type="button"
              onClick={() => setSyncOpen(true)}
              className="transition-colors hover:text-[#1D2E25] whitespace-nowrap shrink-0"
            >
              教材同步
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handlePrimaryCta}
              className="rounded-xl bg-[#1F8A5B] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#176F48] whitespace-nowrap shrink-0"
            >
              {screen === 'WORLD_MAP' ? '快速闯关' : totalStars > 0 ? '继续冒险' : '开始冒险'}
            </button>
          </div>
        </div>
      </header>

      {/* Compact Mobile Navigation Row for Inner Views */}
      {screen !== 'TITLE' && screen !== 'ARENA' && screen !== 'SHIELD_BOSS' && (
        <nav className="flex items-center justify-around border-b border-[#DCE5DA] bg-white px-2 py-2 text-xs font-medium text-[#586B60] md:hidden">
          <button
            type="button"
            onClick={() => setScreen('WORLD_MAP')}
            className={`rounded-md px-2.5 py-1 whitespace-nowrap ${screen === 'WORLD_MAP' ? 'bg-[#EDF7E8] font-semibold text-[#1F8A5B]' : ''}`}
          >
            世界地图
          </button>
          <button
            type="button"
            onClick={() => setScreen('PET_HUB')}
            className={`rounded-md px-2.5 py-1 whitespace-nowrap ${screen === 'PET_HUB' ? 'bg-[#EDF7E8] font-semibold text-[#1F8A5B]' : ''}`}
          >
            萌宠乐园
          </button>
          <button
            type="button"
            onClick={() => setScreen('MISTAKE_BOOK')}
            className={`rounded-md px-2.5 py-1 whitespace-nowrap tabular-nums ${screen === 'MISTAKE_BOOK' ? 'bg-[#EDF7E8] font-semibold text-[#1F8A5B]' : ''}`}
          >
            {pendingMistakeCount > 0 ? `错题 (${pendingMistakeCount})` : '错题本'}
          </button>
          <button
            type="button"
            onClick={() => setSyncOpen(true)}
            className="rounded-md px-2.5 py-1 whitespace-nowrap"
          >
            教材同步
          </button>
        </nav>
      )}

      {/* Main Content */}
      <main>
        {screen === 'TITLE' && (
          <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-12">
            <div className="grid items-stretch gap-8 lg:grid-cols-[1.15fr_0.85fr]">
              {/* Left Focal Hero */}
              <div className="flex flex-col justify-center">
                <p className="text-sm font-medium text-[#1F8A5B]">
                  2024 新版人教版初中英语 · 五册 42 单元完整版
                </p>
                <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight tracking-tight text-[#1D2E25] text-balance sm:text-5xl">
                  把背单词变成一场<br />语境浮岛冒险
                </h1>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-[#586B60]">
                  选择一只灵伴伙伴，在七大主题浮岛自由探索闯关：点击发射光球或方向键走位收集单词，攻破五层护盾要塞赢取宝箱，答错词汇自动归档错题本。免登录、无广告，进度保存在本机浏览器。
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playClick();
                      setScreen('WORLD_MAP');
                    }}
                    className="flex items-center gap-2 rounded-xl bg-[#1F8A5B] px-7 py-3.5 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#176F48] whitespace-nowrap shrink-0"
                  >
                    <Play className="h-4 w-4 fill-white" />
                    <span>进入语境浮岛</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setScreen('PET_HUB')}
                    className="rounded-xl border border-[#D7E2D6] bg-white px-5 py-3.5 text-sm font-semibold text-[#1D2E25] transition-colors hover:bg-[#F8FAF7] whitespace-nowrap shrink-0"
                  >
                    挑选萌宠伙伴
                  </button>

                  <button
                    type="button"
                    onClick={() => setSyncOpen(true)}
                    className="rounded-xl border border-[#D7E2D6] bg-white px-5 py-3.5 text-sm font-semibold text-[#1D2E25] transition-colors hover:bg-[#F8FAF7] whitespace-nowrap shrink-0"
                  >
                    教材库与存档
                  </button>
                </div>

                {/* Audio Toggles (separate BGM & SFX) */}
                <div className="mt-6 flex flex-wrap items-center gap-3 text-xs">
                  <button
                    type="button"
                    onClick={toggleBgm}
                    className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-medium transition-colors ${
                      progress.audioPrefs.bgmEnabled
                        ? 'border-[#1F8A5B] bg-[#EDF7E8] text-[#176442]'
                        : 'border-[#D7E2D6] bg-white text-[#586B60]'
                    }`}
                  >
                    <Music className="h-3.5 w-3.5" />
                    <span>背景音乐：{progress.audioPrefs.bgmEnabled ? '开' : '关'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={toggleSfx}
                    className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-medium transition-colors ${
                      progress.audioPrefs.sfxEnabled
                        ? 'border-[#1F8A5B] bg-[#EDF7E8] text-[#176442]'
                        : 'border-[#D7E2D6] bg-white text-[#586B60]'
                    }`}
                  >
                    {progress.audioPrefs.sfxEnabled ? (
                      <Volume2 className="h-3.5 w-3.5" />
                    ) : (
                      <VolumeX className="h-3.5 w-3.5" />
                    )}
                    <span>交互音效：{progress.audioPrefs.sfxEnabled ? '开' : '关'}</span>
                  </button>
                </div>
              </div>

              {/* Right Storybook Showcase */}
              <div className="flex flex-col justify-between rounded-2xl border border-[#BCD9E2] bg-gradient-to-b from-[#CBE6EE] via-[#E5F2EC] to-[#EDF7E8] p-6">
                <div className="flex items-center justify-between text-xs font-medium text-[#355148] tabular-nums">
                  <span>当前伙伴：{activePet.name}</span>
                  <span className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 fill-[#D98218] text-[#D98218]" />
                      {totalStars} 星
                    </span>
                    <span className="flex items-center gap-1">
                      <Coins className="h-3.5 w-3.5 text-[#9A6512]" />
                      {progress.coins}
                    </span>
                  </span>
                </div>

                <div className="my-5 flex items-center justify-center gap-4">
                  <PetAvatar pet={activePet} size={108} className="animate-float-slow" />
                  <ShieldFortressSvg layersRemaining={5} accentColor="#1F8A5B" />
                </div>

                {/* Pet lineup strip */}
                <div className="flex items-center justify-between gap-1 rounded-xl border border-[#D7E2D6] bg-white/90 px-3 py-2">
                  {COMPANION_PETS.slice(0, 4).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setScreen('PET_HUB')}
                      className="flex flex-col items-center rounded-lg px-2 py-1 transition-colors hover:bg-[#EDF7E8]"
                    >
                      <PetAvatar pet={p} size={38} />
                      <span className="mt-0.5 text-[11px] font-medium text-[#1D2E25]">{p.name}</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setScreen('PET_HUB')}
                    className="px-2 text-xs font-semibold text-[#1F8A5B] hover:underline whitespace-nowrap shrink-0"
                  >
                    全部 6 只
                  </button>
                </div>
              </div>
            </div>

            {/* Clean full-width curriculum strip below hero */}
            <section className="mt-10 grid gap-4 border-t border-[#D7E2D6] pt-8 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="font-display text-2xl font-extrabold text-[#1D2E25] tabular-nums">
                  {CONTINENTS.length} 大主题浮岛
                </p>
                <p className="mt-1 text-sm text-[#586B60]">
                  从轻风牧屿到穹光云塔，随年级逐级解锁。
                </p>
              </div>
              <div>
                <p className="font-display text-2xl font-extrabold text-[#1D2E25] tabular-nums">
                  {allUnits.length} 个教材单元
                </p>
                <p className="mt-1 text-sm text-[#586B60]">
                  覆盖七上 Starter 至九年级上册 42 个核心单元。
                </p>
              </div>
              <div>
                <p className="font-display text-2xl font-extrabold text-[#1D2E25] tabular-nums">
                  五层护盾要塞
                </p>
                <p className="mt-1 text-sm text-[#586B60]">
                  补字母、听音选义、情境填空、拼句与键盘最后一击。
                </p>
              </div>
              <div>
                <p className="font-display text-2xl font-extrabold text-[#1D2E25] tabular-nums">
                  {allVocabPool.length} 校对词条
                </p>
                <p className="mt-1 text-sm text-[#586B60]">
                  附音标、原创例句与朗读，并支持同步 GitHub 词表。
                </p>
              </div>
            </section>

            {/* Quick Mobile Sub-Nav */}
            <div className="mt-8 flex flex-wrap gap-2 md:hidden">
              <button
                type="button"
                onClick={() => setScreen('WORLD_MAP')}
                className="rounded-lg border border-[#D7E2D6] bg-white px-3.5 py-2 text-xs font-medium text-[#1D2E25]"
              >
                世界地图
              </button>
              <button
                type="button"
                onClick={() => setScreen('MISTAKE_BOOK')}
                className="rounded-lg border border-[#D7E2D6] bg-white px-3.5 py-2 text-xs font-medium text-[#1D2E25]"
              >
                复习错题 ({pendingMistakeCount})
              </button>
              <button
                type="button"
                onClick={() => setScreen('PET_HUB')}
                className="rounded-lg border border-[#D7E2D6] bg-white px-3.5 py-2 text-xs font-medium text-[#1D2E25]"
              >
                萌宠乐园
              </button>
              <button
                type="button"
                onClick={() => setSyncOpen(true)}
                className="rounded-lg border border-[#D7E2D6] bg-white px-3.5 py-2 text-xs font-medium text-[#1D2E25]"
              >
                教材同步
              </button>
            </div>
          </div>
        )}

        {screen === 'WORLD_MAP' && (
          <WorldMapView
            units={allUnits}
            progress={progress}
            activePet={activePet}
            initialContinentId={activeContinent.id}
            onToggleFreeExplore={() =>
              setProgress((p) => ({ ...p, freeExploreMode: !p.freeExploreMode }))
            }
            onOpenPreview={(unit) => handleOpenUnit(unit, 'UNIT_PREVIEW')}
            onStartArena={(unit) => {
              setReviewWords([]);
              handleOpenUnit(unit, 'ARENA');
            }}
            onStartBoss={(unit) => handleOpenUnit(unit, 'SHIELD_BOSS')}
            onOpenPets={() => setScreen('PET_HUB')}
          />
        )}

        {screen === 'UNIT_PREVIEW' && (
          <UnitPreviewView
            unit={activeUnit}
            continent={activeContinent}
            progress={progress}
            speechRate={progress.audioPrefs.speechRate}
            isLocked={
              !progress.freeExploreMode &&
              activeUnit.source !== 'github' &&
              totalStars < activeContinent.requiredStars
            }
            starsNeeded={Math.max(0, activeContinent.requiredStars - totalStars)}
            onChangeSpeechRate={setSpeechRate}
            onBack={() => setScreen('WORLD_MAP')}
            onStartArenaWave={(waveIdx) => {
              setReviewWords([]);
              setActiveWaveIdx(waveIdx);
              setScreen('ARENA');
            }}
            onStartBoss={() => setScreen('SHIELD_BOSS')}
            onStartGrammar={() => setScreen('GRAMMAR_QUIZ')}
            onStartReading={() => setScreen('READING_QUEST')}
            onStartPhonics={() => setScreen('PHONICS_QUIZ')}
          />
        )}

        {screen === 'ARENA' && (
          <ArenaGameView
            unitTitle={isReviewMode ? '错题复习专场' : activeUnit.title}
            unitCode={
              isReviewMode
                ? '错题本'
                : activeWaves.length > 1
                ? `${activeUnit.code} · ${activeWave?.label ?? '第 1 组'}`
                : activeUnit.code
            }
            continent={activeContinent}
            words={isReviewMode ? reviewWords : activeWave?.words ?? activeUnit.words}
            allPool={allVocabPool}
            activePet={activePet}
            speechRate={progress.audioPrefs.speechRate}
            mode={isReviewMode ? 'review' : 'arena'}
            paused={syncOpen || feedbackOpen}
            onWrong={handleWrongWord}
            onReviewCorrect={isReviewMode ? handleReviewCorrect : undefined}
            onComplete={handleArenaComplete}
            onExit={() => {
              setReviewWords([]);
              if (isReviewMode) {
                setActiveUnitId(allUnits[0]?.id ?? 'g7a-s1');
                setScreen('MISTAKE_BOOK');
              } else {
                setScreen('UNIT_PREVIEW');
              }
            }}
          />
        )}

        {screen === 'GRAMMAR_QUIZ' && (
          <GrammarQuizView
            unit={activeUnit}
            continent={activeContinent}
            activePet={activePet}
            speechRate={progress.audioPrefs.speechRate}
            onComplete={handleGrammarComplete}
            onExit={() => setScreen('UNIT_PREVIEW')}
          />
        )}

        {screen === 'READING_QUEST' && (
          <ReadingQuestView
            unit={activeUnit}
            continent={activeContinent}
            activePet={activePet}
            speechRate={progress.audioPrefs.speechRate}
            onComplete={handleReadingComplete}
            onExit={() => setScreen('UNIT_PREVIEW')}
          />
        )}

        {screen === 'PHONICS_QUIZ' && (
          <PhonicsQuizView
            unit={activeUnit}
            continent={activeContinent}
            activePet={activePet}
            speechRate={progress.audioPrefs.speechRate}
            onComplete={handlePhonicsComplete}
            onExit={() => setScreen('UNIT_PREVIEW')}
          />
        )}

        {screen === 'SHIELD_BOSS' && (
          <ShieldBossView
            unit={activeUnit}
            continent={activeContinent}
            allPool={allVocabPool}
            activePet={activePet}
            speechRate={progress.audioPrefs.speechRate}
            paused={syncOpen || feedbackOpen}
            onWrong={handleWrongWord}
            onComplete={handleBossComplete}
            onExit={() => setScreen('WORLD_MAP')}
          />
        )}

        {screen === 'TREASURE_WIN' && reward && (
          <TreasureWinView
            reward={reward}
            activePet={activePet}
            onBackToMap={() => {
              setReviewWords([]);
              if (reward.mode === 'review') {
                setActiveUnitId(allUnits[0]?.id ?? 'g7a-s1');
                setScreen('MISTAKE_BOOK');
                return;
              }
              if (
                reward.mode === 'reading' ||
                reward.mode === 'phonics' ||
                reward.mode === 'grammar'
              ) {
                setScreen('UNIT_PREVIEW');
                return;
              }
              if (activeUnitId === '__review__') {
                setActiveUnitId(allUnits[0]?.id ?? 'g7a-s1');
              }
              setScreen('WORLD_MAP');
            }}
            onEnterBoss={() => setScreen('SHIELD_BOSS')}
          />
        )}

        {screen === 'PET_HUB' && (
          <PetHubView
            progress={progress}
            onSelectPet={handleSelectPet}
            onUnlockPet={handleUnlockPet}
          />
        )}

        {screen === 'MISTAKE_BOOK' && (
          <MistakeBookView
            mistakes={progress.mistakes}
            speechRate={progress.audioPrefs.speechRate}
            onStartReview={(words) => {
              setReviewWords(words);
              setActiveUnitId('__review__');
              setScreen('ARENA');
            }}
            onRemoveMistake={handleRemoveMistake}
            onGoToMap={() => setScreen('WORLD_MAP')}
          />
        )}
      </main>

      {/* Compact mid-game feedback trigger during Arena / Boss play */}
      {(screen === 'ARENA' || screen === 'SHIELD_BOSS') && (
        <button
          type="button"
          onClick={() => setFeedbackOpen(true)}
          className="fixed right-3 bottom-3 z-20 flex items-center gap-1 rounded-xl border border-[#D7E2D6] bg-white/95 px-3 py-2 text-xs font-medium text-[#586B60] shadow-xs transition-colors hover:border-[#1F8A5B] hover:text-[#1D2E25]"
        >
          <MessageSquareWarning className="h-3.5 w-3.5" />
          <span>反馈</span>
        </button>
      )}

      {/* Quiet Footer */}
      {screen !== 'ARENA' && screen !== 'SHIELD_BOSS' && (
        <footer className="mt-10 border-t border-[#DCE5DA] py-6">
          <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 text-xs text-[#586B60] sm:px-6">
            <span>语境浮岛 · 英语冒险（非官方同步练习 · 本地存档 · 免注册）</span>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={toggleBgm}
                className="hover:text-[#1D2E25]"
              >
                音乐：{progress.audioPrefs.bgmEnabled ? '开' : '关'}
              </button>
              <button
                type="button"
                onClick={toggleSfx}
                className="hover:text-[#1D2E25]"
              >
                音效：{progress.audioPrefs.sfxEnabled ? '开' : '关'}
              </button>
              <button
                type="button"
                onClick={() => setFeedbackOpen(true)}
                className="flex items-center gap-1 hover:text-[#1D2E25]"
              >
                <MessageSquareWarning className="h-3.5 w-3.5" />
                <span>反馈问题</span>
              </button>
              <button
                type="button"
                onClick={() => setSyncOpen(true)}
                className="flex items-center gap-1 hover:text-[#1D2E25]"
              >
                <Shield className="h-3.5 w-3.5" />
                <span>教材来源与备份</span>
              </button>
            </div>
          </div>
        </footer>
      )}

      <GitHubSyncModal
        open={syncOpen}
        progress={progress}
        onClose={() => setSyncOpen(false)}
        onImportUnits={handleImportUnits}
        onRestoreProgress={handleRestoreProgress}
        onClearCustomUnits={handleClearCustomUnits}
      />

      <FeedbackModal
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
      />
    </div>
  );
}
