import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Coins,
  Heart,
  Volume2,
  ArrowUp,
  ArrowDown,
  ArrowLeft as ArrowLeftIcon,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import type { CompanionPet, ContinentTheme, VocabEntry } from '../types';
import { audioEngine, speakEnglish } from '../utils/audio';
import { isMeaningConflicting } from '../utils/repoParser';

interface ArenaGameViewProps {
  unitTitle: string;
  unitCode: string;
  continent: ContinentTheme;
  words: VocabEntry[];
  allPool: VocabEntry[];
  activePet: CompanionPet;
  speechRate: number;
  mode: 'arena' | 'review';
  paused?: boolean;
  onWrong: (word: VocabEntry) => void;
  onReviewCorrect?: (word: VocabEntry) => void;
  onComplete: (result: {
    starsEarned: number;
    coinsEarned: number;
    wrongCount: number;
    mode: 'arena' | 'review';
  }) => void;
  onExit: () => void;
}

interface TilePos {
  x: number;
  y: number;
  w: number;
  h: number;
  word: VocabEntry;
  state: 'idle' | 'correct' | 'wrong';
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  r: number;
}

interface Orb {
  x: number;
  y: number;
  tx: number;
  ty: number;
  targetIdx: number;
  color: string;
}

interface CoinPickup {
  x: number;
  y: number;
  collected: boolean;
}

interface Slime {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
}

const LOGICAL_W = 860;
const LOGICAL_H = 480;

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getEntryShape(entry: VocabEntry): 'phrase' | 'abbr' | 'word' {
  if (entry.kind === 'phrase' || entry.word.trim().includes(' ')) return 'phrase';
  if (entry.kind === 'abbr' || /^[A-Z]{2,}$/.test(entry.word.trim())) return 'abbr';
  return 'word';
}

function buildOptions(target: VocabEntry, pool: VocabEntry[]): VocabEntry[] {
  const targetShape = getEntryShape(target);
  const nonConflicting = pool.filter((w) => !isMeaningConflicting(w, target));
  const sameShape = shuffle(nonConflicting.filter((w) => getEntryShape(w) === targetShape));
  const otherShape = shuffle(nonConflicting.filter((w) => getEntryShape(w) !== targetShape));
  const chosen: VocabEntry[] = [target];
  for (const cand of [...sameShape, ...otherShape]) {
    if (chosen.length >= 4) break;
    if (!chosen.some((x) => isMeaningConflicting(x, cand))) {
      chosen.push(cand);
    }
  }
  // Fallback if pool is tiny (e.g. small custom repo import)
  if (chosen.length < 4) {
    for (const cand of shuffle(pool)) {
      if (chosen.length >= 4) break;
      if (!chosen.some((x) => x.word.toLowerCase() === cand.word.toLowerCase())) {
        chosen.push(cand);
      }
    }
  }
  return shuffle(chosen);
}

const TILE_LAYOUTS = [
  { x: 185, y: 120 },
  { x: 675, y: 120 },
  { x: 185, y: 365 },
  { x: 675, y: 365 },
];

function createInitialCoins(): CoinPickup[] {
  return [
    { x: 430, y: 115, collected: false },
    { x: 430, y: 375, collected: false },
    { x: 110, y: 245, collected: false },
    { x: 750, y: 245, collected: false },
  ];
}

function createInitialSlimes(mode: 'arena' | 'review'): Slime[] {
  if (mode === 'review') return [];
  return [
    { x: 240, y: 205, vx: 1.15, vy: 0.65, color: '#E08276' },
    { x: 620, y: 280, vx: -1.1, vy: -0.6, color: '#9D8CD6' },
  ];
}

export function ArenaGameView({
  unitTitle,
  unitCode,
  continent,
  words,
  allPool,
  activePet,
  speechRate,
  mode,
  paused = false,
  onWrong,
  onReviewCorrect,
  onComplete,
  onExit,
}: ArenaGameViewProps) {
  const maxHearts = activePet.bonusType === 'EXTRA_HEART' ? 5 : 4;
  const coinMultiplier =
    activePet.bonusType === 'EXTRA_COINS' ? (activePet.id === 'yueling' ? 1.35 : 1.2) : 1;

  const queue = useMemo(() => shuffle(words).slice(0, Math.min(words.length, 14)), [words]);
  const optionPool = useMemo(() => (allPool.length >= 4 ? allPool : queue), [allPool, queue]);

  const [index, setIndex] = useState(0);
  const [hearts, setHearts] = useState(maxHearts);
  const [coinsEarned, setCoinsEarned] = useState(0);
  const [streak, setStreak] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [gameOver, setGameOver] = useState(false);

  const currentWord = queue[index];
  const [options, setOptions] = useState<VocabEntry[]>(() =>
    currentWord ? buildOptions(currentWord, optionPool) : []
  );

  // Refs to prevent stale closures & cleanly cancel timers on unmount
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const dpadRef = useRef({ dx: 0, dy: 0 });
  const moveTargetRef = useRef<{ x: number; y: number } | null>(null);
  const playerRef = useRef({ x: LOGICAL_W / 2, y: LOGICAL_H / 2, invuln: 50 });
  const petRef = useRef({ x: LOGICAL_W / 2 - 42, y: LOGICAL_H / 2 + 12 });
  const tilesRef = useRef<TilePos[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const orbRef = useRef<Orb | null>(null);
  const lockedRef = useRef(false);
  const gameOverRef = useRef(false);
  const pausedRef = useRef(paused);
  const coinsRef = useRef<CoinPickup[]>(createInitialCoins());
  const slimesRef = useRef<Slime[]>(createInitialSlimes(mode));
  const coinsEarnedRef = useRef(0);
  const wrongCountRef = useRef(0);
  const missedIdsThisRoundRef = useRef<Set<string>>(new Set());
  const timersRef = useRef<number[]>([]);
  const feedbackTimerRef = useRef<number | null>(null);

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const showFeedback = useCallback((type: 'ok' | 'err', text: string, autoClearMs = 0) => {
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = null;
    }
    setFeedback({ type, text });
    if (autoClearMs > 0) {
      feedbackTimerRef.current = window.setTimeout(() => {
        setFeedback(null);
        feedbackTimerRef.current = null;
      }, autoClearMs);
    }
  }, []);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
      timersRef.current = [];
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    gameOverRef.current = gameOver;
  }, [gameOver]);

  useEffect(() => {
    pausedRef.current = paused;
    if (paused) {
      keysRef.current.clear();
      dpadRef.current = { dx: 0, dy: 0 };
      moveTargetRef.current = null;
    }
  }, [paused]);

  // Sync tiles whenever question options update
  useEffect(() => {
    tilesRef.current = options.map((word, i) => {
      const pos = TILE_LAYOUTS[i] ?? { x: 200 + i * 120, y: 200 };
      return { x: pos.x, y: pos.y, w: 224, h: 68, word, state: 'idle' };
    });
    lockedRef.current = false;
  }, [options]);

  const spawnBurst = useCallback((x: number, y: number, color: string, count = 14) => {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 1.6 + Math.random() * 2.8;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        color,
        r: 3 + Math.random() * 3.5,
      });
    }
  }, []);

  const triggerGameOver = useCallback(() => {
    if (gameOverRef.current) return;
    gameOverRef.current = true;
    lockedRef.current = true;
    orbRef.current = null;
    moveTargetRef.current = null;
    scheduleTimer(() => setGameOver(true), 420);
  }, [scheduleTimer]);

  const pushSlimesClearOfCenter = useCallback(() => {
    for (const s of slimesRef.current) {
      if (Math.hypot(s.x - LOGICAL_W / 2, s.y - LOGICAL_H / 2) < 130) {
        s.x = s.x < LOGICAL_W / 2 ? 150 : LOGICAL_W - 150;
        s.y = LOGICAL_H / 2 + (Math.random() > 0.5 ? 55 : -55);
      }
    }
  }, []);

  const resolveTileChoice = useCallback(
    (tileIdx: number) => {
      if (lockedRef.current || gameOverRef.current || !currentWord) return;
      const tile = tilesRef.current[tileIdx];
      if (!tile || tile.state === 'wrong') return;

      moveTargetRef.current = null;
      orbRef.current = null;
      const isCorrect = tile.word.word.toLowerCase() === currentWord.word.toLowerCase();
      if (isCorrect) {
        lockedRef.current = true;
        tile.state = 'correct';
        audioEngine.playCorrect();
        speakEnglish(currentWord.word, speechRate);
        spawnBurst(tile.x, tile.y, '#F4C542', 18);

        const gained = Math.round((10 + Math.min(streak, 4) * 3) * coinMultiplier);
        coinsEarnedRef.current += gained;
        setCoinsEarned(coinsEarnedRef.current);
        setStreak((s) => s + 1);
        showFeedback('ok', `答对了！${currentWord.word} · +${gained} 金币`);

        // In review mode, only award mastery streak if answered right on FIRST attempt this round
        if (
          mode === 'review' &&
          onReviewCorrect &&
          !missedIdsThisRoundRef.current.has(currentWord.id)
        ) {
          onReviewCorrect(currentWord);
        }

        scheduleTimer(() => {
          setFeedback(null);
          if (index + 1 >= queue.length) {
            const finalWrong = wrongCountRef.current;
            const stars = finalWrong === 0 ? 3 : finalWrong <= 2 ? 2 : 1;
            onComplete({
              starsEarned: stars,
              coinsEarned: coinsEarnedRef.current,
              wrongCount: finalWrong,
              mode,
            });
          } else {
            const nextIdx = index + 1;
            setIndex(nextIdx);
            const nextTarget = queue[nextIdx];
            setOptions(buildOptions(nextTarget, optionPool));
            playerRef.current = { x: LOGICAL_W / 2, y: LOGICAL_H / 2, invuln: 55 };
            pushSlimesClearOfCenter();
            if (nextIdx % 3 === 0) {
              coinsRef.current = createInitialCoins();
            }
          }
        }, 680);
      } else {
        tile.state = 'wrong';
        audioEngine.playWrong();
        speakEnglish(currentWord.word, speechRate);
        spawnBurst(tile.x, tile.y, '#C94A38', 10);
        setStreak(0);
        wrongCountRef.current += 1;
        setWrongCount(wrongCountRef.current);
        missedIdsThisRoundRef.current.add(currentWord.id);
        onWrong(currentWord);
        showFeedback(
          'err',
          `再试试！"${currentWord.meaning}" 是 ${currentWord.word}（已加入错题本）`
        );
        setHearts((h) => {
          const next = Math.max(0, h - 1);
          if (next <= 0) {
            triggerGameOver();
          }
          return next;
        });
      }
    },
    [
      coinMultiplier,
      currentWord,
      index,
      mode,
      onComplete,
      onReviewCorrect,
      onWrong,
      optionPool,
      pushSlimesClearOfCenter,
      queue,
      scheduleTimer,
      showFeedback,
      spawnBurst,
      speechRate,
      streak,
      triggerGameOver,
    ]
  );

  const resolveRef = useRef(resolveTileChoice);
  useEffect(() => {
    resolveRef.current = resolveTileChoice;
  }, [resolveTileChoice]);

  // Keyboard & window blur safety listeners
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (pausedRef.current) return;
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
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) {
        e.preventDefault();
        keysRef.current.add(k);
        moveTargetRef.current = null;
      }
    };
    const up = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };
    const blur = () => {
      keysRef.current.clear();
      dpadRef.current = { dx: 0, dy: 0 };
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
    };
  }, []);

  // Main 60fps canvas loop with crisp Retina DPR scaling
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    canvas.width = LOGICAL_W * dpr;
    canvas.height = LOGICAL_H * dpr;

    let rafId = 0;
    const draw = () => {
      ctx.save();
      ctx.scale(dpr, dpr);

      const p = playerRef.current;
      const pet = petRef.current;

      // Update player position from keys / D-pad / walk target
      let dx = dpadRef.current.dx;
      let dy = dpadRef.current.dy;
      if (keysRef.current.has('arrowleft') || keysRef.current.has('a')) dx -= 1;
      if (keysRef.current.has('arrowright') || keysRef.current.has('d')) dx += 1;
      if (keysRef.current.has('arrowup') || keysRef.current.has('w')) dy -= 1;
      if (keysRef.current.has('arrowdown') || keysRef.current.has('s')) dy += 1;

      if (!pausedRef.current) {
        if (!gameOverRef.current && !lockedRef.current) {
          if (dx !== 0 || dy !== 0) {
            const len = Math.hypot(dx, dy) || 1;
            const speed = 4.2;
            p.x = Math.max(36, Math.min(LOGICAL_W - 36, p.x + (dx / len) * speed));
            p.y = Math.max(36, Math.min(LOGICAL_H - 36, p.y + (dy / len) * speed));
          } else if (moveTargetRef.current) {
            const mdx = moveTargetRef.current.x - p.x;
            const mdy = moveTargetRef.current.y - p.y;
            const dist = Math.hypot(mdx, mdy);
            if (dist < 6) {
              moveTargetRef.current = null;
            } else {
              const speed = Math.min(4.6, dist);
              p.x = Math.max(36, Math.min(LOGICAL_W - 36, p.x + (mdx / dist) * speed));
              p.y = Math.max(36, Math.min(LOGICAL_H - 36, p.y + (mdy / dist) * speed));
            }
          }
        }
        if (p.invuln > 0) p.invuln -= 1;
      }

      // Companion smoothly follows player
      pet.x += (p.x - 42 - pet.x) * 0.1;
      pet.y += (p.y + 10 - pet.y) * 0.1;

      // Update orb projectile
      const orb = orbRef.current;
      if (orb && !pausedRef.current) {
        const odx = orb.tx - orb.x;
        const ody = orb.ty - orb.y;
        const dist = Math.hypot(odx, ody);
        if (dist < 18) {
          const hitIdx = orb.targetIdx;
          orbRef.current = null;
          resolveRef.current(hitIdx);
        } else {
          orb.x += (odx / dist) * 19;
          orb.y += (ody / dist) * 19;
        }
      }

      // Check player colliding with word tiles
      if (!pausedRef.current && !lockedRef.current && !gameOverRef.current) {
        for (let i = 0; i < tilesRef.current.length; i++) {
          const t = tilesRef.current[i];
          if (t.state !== 'idle') continue;
          if (Math.abs(p.x - t.x) < t.w / 2 + 12 && Math.abs(p.y - t.y) < t.h / 2 + 12) {
            resolveRef.current(i);
            break;
          }
        }
      }

      // Collect coins
      if (!pausedRef.current && !gameOverRef.current) {
        for (const c of coinsRef.current) {
          if (!c.collected && Math.hypot(p.x - c.x, p.y - c.y) < 32) {
            c.collected = true;
            audioEngine.playCoin();
            spawnBurst(c.x, c.y, '#F4C542', 8);
            const bonus = Math.round(5 * coinMultiplier);
            coinsEarnedRef.current += bonus;
            setCoinsEarned(coinsEarnedRef.current);
          }
        }
      }

      // Update slimes
      for (const s of slimesRef.current) {
        if (!pausedRef.current && !gameOverRef.current) {
          s.x += s.vx;
          s.y += s.vy;
          if (s.x < 70 || s.x > LOGICAL_W - 70) s.vx *= -1;
          if (s.y < 185 || s.y > LOGICAL_H - 185) s.vy *= -1;
          if (p.invuln === 0 && !lockedRef.current && Math.hypot(p.x - s.x, p.y - s.y) < 30) {
            p.invuln = 85;
            audioEngine.playWrong();
            spawnBurst(p.x, p.y, '#C94A38', 10);
            showFeedback('err', '碰到巡逻小怪啦！小心走位躲避', 1400);
            setHearts((h) => {
              const next = Math.max(0, h - 1);
              if (next <= 0) {
                triggerGameOver();
              }
              return next;
            });
          }
        }
      }

      // ── Render background meadow checker ──
      const tileSize = 48;
      for (let gx = 0; gx < LOGICAL_W; gx += tileSize) {
        for (let gy = 0; gy < LOGICAL_H; gy += tileSize) {
          const even = (gx / tileSize + gy / tileSize) % 2 === 0;
          ctx.fillStyle = even ? continent.arenaGrass : continent.arenaGrassAlt;
          ctx.fillRect(gx, gy, tileSize, tileSize);
        }
      }

      // Warm winding arena path cross
      ctx.fillStyle = continent.arenaPath;
      ctx.beginPath();
      ctx.roundRect(120, LOGICAL_H / 2 - 34, LOGICAL_W - 240, 68, 34);
      ctx.roundRect(LOGICAL_W / 2 - 34, 80, 68, LOGICAL_H - 160, 34);
      ctx.fill();

      // Subtle flowers
      const flowers = [
        [62, 70], [800, 68], [66, 420], [796, 422],
        [330, 56], [530, 56], [330, 430], [530, 430],
      ];
      for (const [fx, fy] of flowers) {
        ctx.fillStyle = '#FFFFFF';
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.arc(fx, fy, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#F3C853';
        ctx.beginPath();
        ctx.arc(fx, fy, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Draw collectible coins
      const bob = Math.sin(Date.now() * 0.005) * 3;
      for (const c of coinsRef.current) {
        if (c.collected) continue;
        ctx.fillStyle = 'rgba(29,46,37,0.16)';
        ctx.beginPath();
        ctx.ellipse(c.x, c.y + 12, 10, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#F4C542';
        ctx.strokeStyle = '#9E6A14';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(c.x, c.y + bob, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFF5CC';
        ctx.beginPath();
        ctx.arc(c.x - 3, c.y - 3 + bob, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw glowing English word tiles
      for (const t of tilesRef.current) {
        ctx.save();
        ctx.fillStyle = 'rgba(29,46,37,0.16)';
        ctx.beginPath();
        ctx.roundRect(t.x - t.w / 2, t.y - t.h / 2 + 6, t.w, t.h, 16);
        ctx.fill();

        const bg =
          t.state === 'correct'
            ? '#D6F5E3'
            : t.state === 'wrong'
            ? '#F8DFDA'
            : '#FFFDF7';
        const border =
          t.state === 'correct'
            ? '#1F8A5B'
            : t.state === 'wrong'
            ? '#C94A38'
            : '#D9A13B';

        ctx.fillStyle = bg;
        ctx.strokeStyle = border;
        ctx.lineWidth = t.state === 'idle' ? 3.5 : 4;
        ctx.beginPath();
        ctx.roundRect(t.x - t.w / 2, t.y - t.h / 2, t.w, t.h, 16);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = t.state === 'wrong' ? '#9B3A2B' : '#1D2E25';
        const wLen = t.word.word.length;
        const fontSize = wLen > 18 ? 14 : wLen > 15 ? 16 : wLen > 12 ? 18 : 21;
        ctx.font = `700 ${fontSize}px "Outfit", "Plus Jakarta Sans", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(t.word.word, t.x, t.y + 1, t.w - 22);
        ctx.restore();
      }

      // Draw patrolling slimes
      for (const s of slimesRef.current) {
        ctx.fillStyle = 'rgba(29,46,37,0.18)';
        ctx.beginPath();
        ctx.ellipse(s.x, s.y + 14, 16, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = s.color;
        ctx.strokeStyle = '#3B2C2A';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(s.x, s.y + 2, 16, Math.PI, 0, false);
        ctx.quadraticCurveTo(s.x + 16, s.y + 16, s.x, s.y + 15);
        ctx.quadraticCurveTo(s.x - 16, s.y + 16, s.x - 16, s.y + 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#1D2E25';
        ctx.beginPath();
        ctx.arc(s.x - 5, s.y + 2, 2.2, 0, Math.PI * 2);
        ctx.arc(s.x + 5, s.y + 2, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw companion pet following
      ctx.fillStyle = 'rgba(29,46,37,0.15)';
      ctx.beginPath();
      ctx.ellipse(pet.x, pet.y + 14, 12, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = activePet.primaryColor;
      ctx.strokeStyle = activePet.accentColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pet.x, pet.y, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(pet.x - 4, pet.y - 2, 2.2, 0, Math.PI * 2);
      ctx.arc(pet.x + 4, pet.y - 2, 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Draw player adventurer
      const blink = p.invuln > 0 && Math.floor(p.invuln / 6) % 2 === 0;
      if (!blink) {
        ctx.fillStyle = 'rgba(29,46,37,0.2)';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 18, 17, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1F8A5B';
        ctx.strokeStyle = '#164530';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(p.x - 13, p.y - 2, 26, 20, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FCE1C8';
        ctx.beginPath();
        ctx.arc(p.x, p.y - 9, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#D98218';
        ctx.beginPath();
        ctx.arc(p.x, p.y - 14, 14, Math.PI, 0, false);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#1D2E25';
        ctx.beginPath();
        ctx.arc(p.x - 4.5, p.y - 8, 2.2, 0, Math.PI * 2);
        ctx.arc(p.x + 4.5, p.y - 8, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw magic orb
      if (orbRef.current) {
        ctx.fillStyle = orbRef.current.color;
        ctx.beginPath();
        ctx.arc(orbRef.current.x, orbRef.current.y, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(orbRef.current.x - 2, orbRef.current.y - 2, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Particles
      particlesRef.current = particlesRef.current.filter((pt) => pt.life > 0.05);
      for (const pt of particlesRef.current) {
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.life *= 0.9;
        ctx.globalAlpha = pt.life;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      ctx.restore();
      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, [
    activePet.accentColor,
    activePet.primaryColor,
    coinMultiplier,
    continent.arenaGrass,
    continent.arenaGrassAlt,
    continent.arenaPath,
    showFeedback,
    spawnBurst,
    triggerGameOver,
  ]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (lockedRef.current || gameOverRef.current || orbRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = LOGICAL_W / rect.width;
    const scaleY = LOGICAL_H / rect.height;
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;

    for (let i = 0; i < tilesRef.current.length; i++) {
      const t = tilesRef.current[i];
      if (t.state !== 'idle') continue;
      if (Math.abs(mx - t.x) <= t.w / 2 && Math.abs(my - t.y) <= t.h / 2) {
        audioEngine.playClick();
        moveTargetRef.current = null;
        orbRef.current = {
          x: playerRef.current.x,
          y: playerRef.current.y,
          tx: t.x,
          ty: t.y,
          targetIdx: i,
          color: '#F4C542',
        };
        return;
      }
    }
    // Smooth walk toward clicked spot instead of teleporting onto a slime
    moveTargetRef.current = {
      x: Math.max(40, Math.min(LOGICAL_W - 40, mx)),
      y: Math.max(40, Math.min(LOGICAL_H - 40, my)),
    };
  };

  const restart = () => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = null;
    }
    coinsEarnedRef.current = 0;
    wrongCountRef.current = 0;
    missedIdsThisRoundRef.current.clear();
    gameOverRef.current = false;
    lockedRef.current = false;
    keysRef.current.clear();
    dpadRef.current = { dx: 0, dy: 0 };
    orbRef.current = null;
    moveTargetRef.current = null;
    particlesRef.current = [];
    coinsRef.current = createInitialCoins();
    slimesRef.current = createInitialSlimes(mode);
    playerRef.current = { x: LOGICAL_W / 2, y: LOGICAL_H / 2, invuln: 55 };
    petRef.current = { x: LOGICAL_W / 2 - 42, y: LOGICAL_H / 2 + 12 };

    setIndex(0);
    setHearts(maxHearts);
    setCoinsEarned(0);
    setStreak(0);
    setWrongCount(0);
    setFeedback(null);
    setGameOver(false);
    if (queue[0]) {
      setOptions(buildOptions(queue[0], optionPool));
    }
  };

  if (!currentWord) return null;

  return (
    <div className="mx-auto w-full max-w-[1040px] px-4 py-4 sm:px-6">
      {/* Compact HUD */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D7E2D6] bg-white px-4 py-3">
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
              {unitCode} · 进度 {index + 1}/{queue.length}
            </p>
            <h2 className="font-display text-sm font-bold text-[#1D2E25] sm:text-base">
              {unitTitle}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-4 text-sm font-semibold tabular-nums">
          <span className="flex items-center gap-1 text-[#C94A38]">
            <Heart className="h-4 w-4 fill-[#C94A38]" />
            <span>
              {hearts}/{maxHearts}
            </span>
          </span>
          <span className="flex items-center gap-1 text-[#B06C14]">
            <Coins className="h-4 w-4" />
            <span>+{coinsEarned}</span>
          </span>
          <span className="text-xs text-[#586B60]">连击 {streak}</span>
        </div>
      </div>

      {/* Target Chinese Prompt Bar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E6C58E] bg-[#FDF6E7] px-5 py-3">
        <div>
          <span className="text-xs font-medium text-[#8F6412]">
            {mode === 'review' ? '错题重练 · 首次答对计入掌握进度' : '请走近或点击发射光球命中对应英语单词'}
          </span>
          <div className="mt-0.5 flex flex-wrap items-baseline gap-2">
            <span className="font-display text-xl font-bold text-[#1D2E25] sm:text-2xl">
              {currentWord.meaning}
            </span>
            {currentWord.pos && (
              <span className="text-xs font-medium text-[#586B60]">{currentWord.pos}</span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => speakEnglish(currentWord.word, speechRate)}
          className="flex items-center gap-1.5 rounded-lg border border-[#D9A13B] bg-white px-3 py-2 text-xs font-semibold text-[#8F6412] transition-colors hover:bg-[#FFF5DC] whitespace-nowrap shrink-0"
        >
          <Volume2 className="h-4 w-4" />
          <span>听读音提示</span>
        </button>
      </div>

      {/* Arena Canvas */}
      <div className="relative overflow-hidden rounded-2xl border-2 border-[#B9CBB7] bg-[#8BC978] shadow-sm">
        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          className="block aspect-[860/480] w-full cursor-pointer select-none touch-none"
        />

        {feedback && (
          <div
            className={`absolute bottom-3 left-1/2 max-w-[calc(100%-24px)] -translate-x-1/2 rounded-xl px-4 py-2 text-center text-xs font-semibold shadow-sm sm:text-sm ${
              feedback.type === 'ok'
                ? 'border border-[#1F8A5B] bg-[#E8F8EE] text-[#176442]'
                : 'border border-[#C94A38] bg-[#FCEAE7] text-[#9A2F20]'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {gameOver && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#1D2E25]/55 p-4">
            <div className="animate-pop-in w-full max-w-sm rounded-2xl border border-[#D7E2D6] bg-white p-6 text-center shadow-lg">
              <h3 className="font-display text-2xl font-bold text-[#1D2E25]">体力耗尽啦</h3>
              <p className="mt-2 text-sm text-[#586B60] tabular-nums">
                本轮答错 {wrongCount} 次，相关单词已自动收入错题本，休息一下再来挑战吧。
              </p>
              <div className="mt-5 flex gap-3">
                <button
                  type="button"
                  onClick={onExit}
                  className="flex-1 rounded-xl border border-[#D7E2D6] px-4 py-2.5 text-sm font-medium text-[#1D2E25] hover:bg-[#F3F7F2]"
                >
                  {mode === 'review' ? '返回错题本' : '返回预习'}
                </button>
                <button
                  type="button"
                  onClick={restart}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#1F8A5B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#176F48]"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>重新挑战</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Controls hint + touch D-pad for mobile/tablet */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs text-[#586B60]">
          操作方式：直接点击单词地块发射光球，点击草地移动，或用键盘 <strong className="text-[#1D2E25]">WASD / 方向键</strong> 走位拾取。
        </p>

        <div className="flex items-center gap-1.5 md:hidden">
          {[
            { icon: ArrowLeftIcon, dx: -1, dy: 0, label: '左' },
            { icon: ArrowUp, dx: 0, dy: -1, label: '上' },
            { icon: ArrowDown, dx: 0, dy: 1, label: '下' },
            { icon: ArrowRight, dx: 1, dy: 0, label: '右' },
          ].map(({ icon: Icon, dx, dy, label }) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              onPointerDown={() => {
                moveTargetRef.current = null;
                dpadRef.current = { dx, dy };
              }}
              onPointerUp={() => (dpadRef.current = { dx: 0, dy: 0 })}
              onPointerLeave={() => (dpadRef.current = { dx: 0, dy: 0 })}
              onPointerCancel={() => (dpadRef.current = { dx: 0, dy: 0 })}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#D7E2D6] bg-white text-[#1D2E25] active:bg-[#E4ECE2]"
            >
              <Icon className="h-5 w-5" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
