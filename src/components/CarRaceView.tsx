import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Flame, Flag, Play, RotateCcw, Trophy } from 'lucide-react';
import {
  DIFFICULTY_META,
  PLAYER_CAR_COLORS,
  RACE_PASSAGES,
  type RaceDifficulty,
} from '../data/racePassages';
import { useTypingEngine, type TypingResult } from '../hooks/useTypingEngine';
import type { AppSettings } from '../types';
import { playRaceSound } from '../utils/sound';
import { TypingTextDisplay } from './TypingTextDisplay';

interface CarRaceViewProps {
  settings: AppSettings;
  onRaceComplete: (result: TypingResult, label: string) => void;
}

type RacePhase = 'TITLE_MENU' | 'COUNTDOWN' | 'RACING' | 'FINISHED';

interface CarStanding {
  id: string;
  name: string;
  color: string;
  stripe: string;
  isPlayer: boolean;
  progress: number; // 0..100
  wpm: number;
  speedKmh: number;
  finishedAtSec: number | null;
}

function RaceCarSvg({
  body,
  stripe,
  isBoosting,
}: {
  body: string;
  stripe: string;
  isBoosting: boolean;
}) {
  return (
    <svg
      width="68"
      height="34"
      viewBox="0 0 68 34"
      className="overflow-visible drop-shadow-[0_3px_4px_rgba(0,0,0,0.45)]"
      aria-hidden="true"
    >
      {/* Dynamic nitro flame */}
      {isBoosting && (
        <g className="transition-opacity duration-100">
          <path d="M 8 11 L -9 17 L 8 23 Z" fill="#f97316" opacity="0.92" />
          <path d="M 8 13.5 L -2 17 L 8 20.5 Z" fill="#fef08a" />
        </g>
      )}
      {/* Tires */}
      <rect x="13" y="1" width="12" height="5" rx="2" fill="#0f172a" />
      <rect x="13" y="28" width="12" height="5" rx="2" fill="#0f172a" />
      <rect x="42" y="1" width="12" height="5" rx="2" fill="#0f172a" />
      <rect x="42" y="28" width="12" height="5" rx="2" fill="#0f172a" />
      {/* Main body */}
      <rect x="6" y="4" width="56" height="26" rx="8" fill={body} />
      {/* Rear spoiler */}
      <rect x="4" y="5" width="5" height="24" rx="2" fill="#0f172a" />
      {/* Racing stripe */}
      <rect x="9" y="14" width="50" height="6" rx="2" fill={stripe} opacity="0.88" />
      {/* Windshield & Cabin */}
      <path
        d="M 21 8 L 41 8 Q 47 17 41 26 L 21 26 Q 17 17 21 8 Z"
        fill="#0f172a"
        opacity="0.85"
      />
      <path
        d="M 35 10 L 40 10 Q 44 17 40 24 L 35 24 Q 38 17 35 10 Z"
        fill="#93c5fd"
        opacity="0.55"
      />
      {/* Headlights */}
      <rect x="59" y="8" width="3.5" height="5" rx="1.5" fill="#fef9c3" />
      <rect x="59" y="21" width="3.5" height="5" rx="1.5" fill="#fef9c3" />
      {/* Taillights */}
      <rect x="6" y="8" width="2.5" height="4.5" rx="1" fill="#ef4444" />
      <rect x="6" y="21.5" width="2.5" height="4.5" rx="1" fill="#ef4444" />
    </svg>
  );
}

function formatOrdinal(rank: number): string {
  if (rank === 1) return '1st';
  if (rank === 2) return '2nd';
  if (rank === 3) return '3rd';
  return `${rank}th`;
}

function formatRankWord(rank: number): string {
  if (rank === 1) return 'First';
  if (rank === 2) return 'Second';
  if (rank === 3) return 'Third';
  return 'Fourth';
}

function getRankBadgeClass(rank: number): string {
  if (rank === 1) return 'bg-amber-400 text-slate-950 border-amber-500';
  if (rank === 2) return 'bg-slate-200 text-slate-900 border-slate-300';
  if (rank === 3) return 'bg-orange-400 text-slate-950 border-orange-500';
  return 'bg-slate-700 text-slate-100 border-slate-600';
}

export function CarRaceView({ settings, onRaceComplete }: CarRaceViewProps) {
  const [phase, setPhase] = useState<RacePhase>('TITLE_MENU');
  const [difficulty, setDifficulty] = useState<RaceDifficulty>('easy');
  const [carColorIdx, setCarColorIdx] = useState(0);
  const [trackLang, setTrackLang] = useState<'en' | 'hi'>(settings.lang);
  const [passageSeed, setPassageSeed] = useState(0);
  const [countdown, setCountdown] = useState(3);
  const [botProgress, setBotProgress] = useState<number[]>([0, 0, 0]);
  const [botWpms, setBotWpms] = useState<number[]>([0, 0, 0]);
  const [botFinishTimes, setBotFinishTimes] = useState<Array<number | null>>([null, null, null]);
  const [playerFinishTime, setPlayerFinishTime] = useState<number | null>(null);
  const [playerFinalWpm, setPlayerFinalWpm] = useState(0);
  const [playerAccuracy, setPlayerAccuracy] = useState(100);
  const [roadOffset, setRoadOffset] = useState(0);

  const raceStartRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const botProgRef = useRef<number[]>([0, 0, 0]);
  const botFinRef = useRef<Array<number | null>>([null, null, null]);
  const completedRef = useRef(false);
  const lastFrameRef = useRef<number | null>(null);

  const diffMeta = DIFFICULTY_META[difficulty];
  const playerCar = PLAYER_CAR_COLORS[carColorIdx];
  const isHi = settings.lang === 'hi';

  const passage = useMemo(() => {
    const list = RACE_PASSAGES.filter((p) => p.lang === trackLang);
    const pool = list.length > 0 ? list : RACE_PASSAGES;
    return pool[passageSeed % pool.length];
  }, [trackLang, passageSeed]);

  const handleEngineComplete = useCallback(
    (result: TypingResult) => {
      if (completedRef.current) return;
      completedRef.current = true;
      const elapsed = raceStartRef.current
        ? Math.max(0.5, (performance.now() - raceStartRef.current) / 1000)
        : result.durationSeconds;

      setPlayerFinishTime(elapsed);
      setPlayerFinalWpm(result.wpm);
      setPlayerAccuracy(result.accuracy);
      setPhase('FINISHED');

      const botsFinishedBefore = botFinRef.current.filter(
        (t) => t !== null && t < elapsed
      ).length;
      if (settings.soundEnabled) {
        playRaceSound(botsFinishedBefore === 0 ? 'win' : 'finish');
      }

      onRaceComplete(result, `Car Race · ${diffMeta.label} (${passage.label})`);
    },
    [diffMeta.label, onRaceComplete, passage.label, settings.soundEnabled]
  );

  const engine = useTypingEngine({
    text: passage.text,
    soundEnabled: settings.soundEnabled,
    active: phase === 'RACING',
    onComplete: handleEngineComplete,
  });

  // Countdown sequence: 3 -> 2 -> 1 -> GO!
  useEffect(() => {
    if (phase !== 'COUNTDOWN') return;
    setCountdown(3);
    if (settings.soundEnabled) playRaceSound('beep');

    const t1 = window.setTimeout(() => {
      setCountdown(2);
      if (settings.soundEnabled) playRaceSound('beep');
    }, 800);
    const t2 = window.setTimeout(() => {
      setCountdown(1);
      if (settings.soundEnabled) playRaceSound('beep');
    }, 1600);
    const t3 = window.setTimeout(() => {
      setCountdown(0);
      if (settings.soundEnabled) playRaceSound('go');
      raceStartRef.current = performance.now();
      lastFrameRef.current = performance.now();
      setPhase('RACING');
    }, 2400);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [phase, settings.soundEnabled]);

  // Smooth 60fps AI Bot loop & road motion while racing
  useEffect(() => {
    if (phase !== 'RACING') {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }

    const totalChars = Math.max(1, passage.text.length);

    const tick = (now: number) => {
      if (!raceStartRef.current) raceStartRef.current = now;
      if (!lastFrameRef.current) lastFrameRef.current = now;
      const dtSec = Math.min(0.1, (now - lastFrameRef.current) / 1000);
      const elapsedSec = (now - raceStartRef.current) / 1000;
      lastFrameRef.current = now;

      const nextProg = [...botProgRef.current];
      const nextFin = [...botFinRef.current];
      const nextWpms: number[] = [];

      diffMeta.bots.forEach((bot, idx) => {
        if (nextProg[idx] >= 100) {
          nextWpms.push(Math.round(bot.baseWpm));
          return;
        }
        // Gentle organic pace surges
        const wave = Math.sin(elapsedSec * (0.9 + idx * 0.3) + idx * 2.1);
        const instantWpm = Math.max(10, bot.baseWpm + wave * bot.variance);
        const charsPerSec = (instantWpm * 5) / 60;
        const deltaPct = (charsPerSec * dtSec * 100) / totalChars;
        nextProg[idx] = Math.min(100, nextProg[idx] + deltaPct);
        nextWpms.push(Math.round(instantWpm));

        if (nextProg[idx] >= 100 && nextFin[idx] === null) {
          nextFin[idx] = elapsedSec;
        }
      });

      botProgRef.current = nextProg;
      botFinRef.current = nextFin;
      setBotProgress(nextProg);
      setBotWpms(nextWpms);
      setBotFinishTimes(nextFin);
      setRoadOffset((prev) => (prev + dtSec * 160) % 48);

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [phase, diffMeta.bots, passage.text.length]);

  const startRace = (newPassage = false) => {
    completedRef.current = false;
    raceStartRef.current = null;
    lastFrameRef.current = null;
    botProgRef.current = [0, 0, 0];
    botFinRef.current = [null, null, null];
    setBotProgress([0, 0, 0]);
    setBotWpms([0, 0, 0]);
    setBotFinishTimes([null, null, null]);
    setPlayerFinishTime(null);
    setPlayerFinalWpm(0);
    setPlayerAccuracy(100);
    engine.reset();
    if (newPassage) {
      setPassageSeed((s) => s + 1);
    }
    setPhase('COUNTDOWN');
  };

  // Player car advances strictly with correct characters typed
  const playerProgress =
    phase === 'FINISHED'
      ? 100
      : passage.text.length > 0
      ? Math.min(100, (engine.correctChars / passage.text.length) * 100)
      : 0;
  const playerWpm = phase === 'FINISHED' ? playerFinalWpm : engine.liveWpm;
  const playerSpeedKmh = Math.round(playerWpm * 2.4);
  const isBoosting = phase === 'RACING' && engine.streak >= 8;

  const standings: CarStanding[] = useMemo(() => {
    const list: CarStanding[] = [
      {
        id: 'player',
        name: isHi ? 'Aap (You)' : 'You',
        color: playerCar.body,
        stripe: playerCar.stripe,
        isPlayer: true,
        progress: playerProgress,
        wpm: playerWpm,
        speedKmh: playerSpeedKmh,
        finishedAtSec: playerFinishTime,
      },
      ...diffMeta.bots.map((bot, idx) => ({
        id: bot.id,
        name: bot.name,
        color: bot.color,
        stripe: bot.accent,
        isPlayer: false,
        progress: botProgress[idx],
        wpm: botWpms[idx],
        speedKmh: Math.round(botWpms[idx] * 2.4),
        finishedAtSec: botFinishTimes[idx],
      })),
    ];

    return list.sort((a, b) => {
      if (a.finishedAtSec !== null && b.finishedAtSec !== null) {
        return a.finishedAtSec - b.finishedAtSec;
      }
      if (a.finishedAtSec !== null) return -1;
      if (b.finishedAtSec !== null) return 1;
      return b.progress - a.progress;
    });
  }, [
    botFinishTimes,
    botProgress,
    botWpms,
    diffMeta.bots,
    isHi,
    playerCar.body,
    playerCar.stripe,
    playerFinishTime,
    playerProgress,
    playerSpeedKmh,
    playerWpm,
  ]);

  const rankById = useMemo(() => {
    const map = new Map<string, number>();
    standings.forEach((c, idx) => map.set(c.id, idx + 1));
    return map;
  }, [standings]);

  const playerRank = rankById.get('player') ?? 1;
  const trackCars = [
    {
      id: 'player',
      label: isHi ? 'You' : 'You',
      body: playerCar.body,
      stripe: playerCar.stripe,
      progress: playerProgress,
      speedKmh: playerSpeedKmh,
      wpm: playerWpm,
      boosting: isBoosting,
      isPlayer: true,
      rank: rankById.get('player') ?? 1,
    },
    ...diffMeta.bots.map((bot, idx) => ({
      id: bot.id,
      label: bot.name,
      body: bot.color,
      stripe: bot.accent,
      progress: botProgress[idx],
      speedKmh: Math.round(botWpms[idx] * 2.4),
      wpm: botWpms[idx],
      boosting: phase === 'RACING' && botWpms[idx] >= bot.baseWpm + bot.variance * 0.5,
      isPlayer: false,
      rank: rankById.get(bot.id) ?? idx + 2,
    })),
  ];

  return (
    <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-5 px-4 py-6 sm:px-6 lg:py-8">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-slate-200/80 pb-4 sm:flex-row sm:items-end sm:justify-between dark:border-slate-800/80">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Typing Speed Game
            <span aria-hidden="true"> · </span>
            {diffMeta.label} ({diffMeta.wpmRange})
            <span aria-hidden="true"> · </span>
            {passage.label}
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Turbo Type Race
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {isHi
              ? 'Jitni tez aur sahi type karoge, utni hi tez aapki car bhagegi — sabse pehle finish line paar karke winner bano!'
              : 'Type faster and accurately to accelerate your car down the track and cross the finish line first.'}
          </p>
        </div>

        {(phase === 'RACING' || phase === 'COUNTDOWN') && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => startRace(false)}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 whitespace-nowrap hover:bg-slate-50 dark:border-slate-800 dark:bg-[#161b22] dark:text-slate-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restart
            </button>
            <button
              type="button"
              onClick={() => setPhase('TITLE_MENU')}
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 whitespace-nowrap hover:bg-slate-50 dark:border-slate-800 dark:bg-[#161b22] dark:text-slate-300"
            >
              Setup
            </button>
          </div>
        )}
      </div>

      {/* Live HUD Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-baseline gap-x-8 gap-y-2">
          <div>
            <span className="block text-xs text-slate-500 dark:text-slate-400">
              {isHi ? 'Position' : 'Position'}
            </span>
            <span className="font-mono text-2xl font-bold text-blue-600 tabular-nums dark:text-blue-400">
              {formatOrdinal(playerRank)}
              <span className="ml-1 text-xs font-normal text-slate-500 dark:text-slate-400">/ 4</span>
            </span>
          </div>

          <div>
            <span className="block text-xs text-slate-500 dark:text-slate-400">
              {isHi ? 'Car Speed' : 'Car Speed'}
            </span>
            <span className="font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
              {playerSpeedKmh}
              <span className="ml-1 text-xs font-normal text-slate-500 dark:text-slate-400">km/h</span>
            </span>
          </div>

          <div>
            <span className="block text-xs text-slate-500 dark:text-slate-400">WPM</span>
            <span className="font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
              {playerWpm}
            </span>
          </div>

          <div>
            <span className="block text-xs text-slate-500 dark:text-slate-400">Accuracy</span>
            <span className="font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
              {phase === 'FINISHED' ? playerAccuracy : engine.liveAccuracy}%
            </span>
          </div>

          {isBoosting && (
            <div className="flex items-center gap-1.5 text-sm font-semibold text-amber-600 dark:text-amber-400">
              <Flame className="h-4 w-4 fill-amber-500" />
              <span>Turbo Boost!</span>
            </div>
          )}
        </div>

        <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
          {Math.round(playerProgress)}% track complete
        </span>
      </div>

      {/* Live 1st / 2nd / 3rd / 4th Ranking Bar */}
      <div
        className="grid grid-cols-2 gap-2 sm:grid-cols-4"
        aria-label="Live race positions"
      >
        {standings.map((car, idx) => {
          const rank = idx + 1;
          return (
            <div
              key={car.id}
              className={[
                'flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs transition-colors',
                car.isPlayer
                  ? 'border-blue-500 bg-blue-50/70 dark:border-blue-500/70 dark:bg-blue-950/35'
                  : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-[#161b22]',
              ].join(' ')}
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className={[
                    'inline-flex h-5 w-8 shrink-0 items-center justify-center rounded border font-mono text-[10px] font-bold tabular-nums',
                    getRankBadgeClass(rank),
                  ].join(' ')}
                >
                  {formatOrdinal(rank)}
                </span>
                <span
                  className={[
                    'truncate font-medium',
                    car.isPlayer
                      ? 'text-blue-900 dark:text-blue-200'
                      : 'text-slate-700 dark:text-slate-200',
                  ].join(' ')}
                >
                  {car.name}
                </span>
              </div>
              <span className="shrink-0 font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                {phase === 'TITLE_MENU' ? formatRankWord(rank) : `${car.wpm} wpm`}
              </span>
            </div>
          );
        })}
      </div>

      {/* 4-Lane Racing Track Canvas */}
      <div className="relative overflow-hidden rounded-xl border border-slate-300 bg-slate-900 shadow-sm dark:border-slate-700">
        {/* Top Red/White Racing Curb */}
        <div
          className="h-2.5 w-full"
          style={{
            backgroundImage: 'repeating-linear-gradient(90deg, #dc2626 0 24px, #f8fafc 24px 48px)',
            backgroundPosition: phase === 'RACING' ? `-${roadOffset}px 0` : '0 0',
          }}
        />

        {/* Lanes Container */}
        <div className="relative flex flex-col bg-[#1e2530]">
          {/* Distance marker lines */}
          {[25, 50, 75].map((pct) => (
            <div
              key={pct}
              style={{ left: `calc(120px + (100% - 176px) * ${pct / 100})` }}
              className="pointer-events-none absolute inset-y-0 w-px border-l border-dashed border-slate-600/50"
            >
              <span className="ml-1 text-[9px] font-mono text-slate-500">{pct}%</span>
            </div>
          ))}

          {/* Checkered Finish Line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-[34px] w-4 opacity-95"
            style={{
              backgroundImage:
                'linear-gradient(45deg, #fff 25%, transparent 25%), linear-gradient(-45deg, #fff 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #fff 75%), linear-gradient(-45deg, transparent 75%, #fff 75%)',
              backgroundSize: '8px 8px',
              backgroundPosition: '0 0, 0 4px, 4px -4px, -4px 0',
              backgroundColor: '#0f172a',
            }}
          />

          {trackCars.map((car, laneIdx) => (
            <div
              key={car.id}
              className={[
                'relative flex h-16 items-center px-3',
                laneIdx < trackCars.length - 1 ? 'border-b border-dashed border-slate-600/70' : '',
                car.isPlayer ? 'bg-blue-950/30' : '',
              ].join(' ')}
            >
              {/* Lane Label + Live Rank Badge */}
              <div className="z-10 flex w-[108px] shrink-0 items-center gap-2 pr-2">
                <span
                  className={[
                    'inline-flex h-5 w-8 shrink-0 items-center justify-center rounded border font-mono text-[10px] font-bold tabular-nums',
                    getRankBadgeClass(car.rank),
                  ].join(' ')}
                  title={`${formatRankWord(car.rank)} place`}
                >
                  {formatOrdinal(car.rank)}
                </span>
                <div className="min-w-0 flex-1">
                  <span
                    className={[
                      'block truncate text-xs font-semibold',
                      car.isPlayer ? 'text-blue-300' : 'text-slate-300',
                    ].join(' ')}
                  >
                    {car.label}
                  </span>
                  <span className="block font-mono text-[10px] text-slate-400 tabular-nums">
                    {car.wpm} wpm
                  </span>
                </div>
              </div>

              {/* Car Track Rail */}
              <div className="relative h-full flex-1 pr-[52px]">
                <div
                  style={{
                    left: `calc(${car.progress}% * 0.94)`,
                    transition: car.isPlayer
                      ? 'left 130ms cubic-bezier(0.16, 1, 0.3, 1)'
                      : 'left 80ms linear',
                  }}
                  className="absolute top-1/2 -translate-y-1/2"
                >
                  <RaceCarSvg
                    body={car.body}
                    stripe={car.stripe}
                    isBoosting={car.boosting}
                  />
                  <span
                    className={[
                      'pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 rounded border px-1 font-mono text-[9px] font-bold leading-tight tabular-nums shadow-xs',
                      getRankBadgeClass(car.rank),
                    ].join(' ')}
                  >
                    {formatOrdinal(car.rank)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Red/White Racing Curb */}
        <div
          className="h-2.5 w-full"
          style={{
            backgroundImage: 'repeating-linear-gradient(90deg, #dc2626 0 24px, #f8fafc 24px 48px)',
            backgroundPosition: phase === 'RACING' ? `-${roadOffset}px 0` : '0 0',
          }}
        />

        {/* Countdown Overlay */}
        {phase === 'COUNTDOWN' && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-950/65 backdrop-blur-[2px]">
            <span className="font-display text-6xl font-bold tracking-tight text-white tabular-nums">
              {countdown > 0 ? countdown : 'GO!'}
            </span>
            <span className="mt-2 text-xs font-medium text-slate-300">
              {isHi ? 'Ungliyan home row par rakho…' : 'Get your fingers on the home row…'}
            </span>
          </div>
        )}
      </div>

      {/* Phase-specific Bottom Deck */}
      {phase === 'TITLE_MENU' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-7 dark:border-slate-800 dark:bg-[#161b22]">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Difficulty */}
            <div>
              <span className="mb-2 block text-xs font-medium text-slate-500 dark:text-slate-400">
                {isHi ? 'Difficulty Level' : 'Difficulty'}
              </span>
              <div className="flex gap-1.5">
                {(['easy', 'medium', 'hard'] as RaceDifficulty[]).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDifficulty(d)}
                    className={[
                      'flex-1 rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors',
                      difficulty === d
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300',
                    ].join(' ')}
                  >
                    <span className="block">{DIFFICULTY_META[d].label}</span>
                    <span className="mt-0.5 block font-mono text-[10px] opacity-80">
                      {DIFFICULTY_META[d].wpmRange.split(' ')[0]}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Car Color */}
            <div>
              <span className="mb-2 block text-xs font-medium text-slate-500 dark:text-slate-400">
                {isHi ? 'Apni Car Chunno' : 'Choose Your Car'}
              </span>
              <div className="flex gap-2">
                {PLAYER_CAR_COLORS.map((c, idx) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCarColorIdx(idx)}
                    aria-label={c.name}
                    className={[
                      'flex flex-1 flex-col items-center gap-1 rounded-lg border py-2 text-[11px] font-medium transition-colors',
                      carColorIdx === idx
                        ? 'border-blue-600 bg-blue-50/70 text-slate-900 dark:border-blue-400 dark:bg-blue-950/40 dark:text-white'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400',
                    ].join(' ')}
                  >
                    <span
                      className="h-4 w-7 rounded-sm"
                      style={{ backgroundColor: c.body }}
                    />
                    <span>{c.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Track Language */}
            <div>
              <span className="mb-2 block text-xs font-medium text-slate-500 dark:text-slate-400">
                {isHi ? 'Typing Text Language' : 'Track Language'}
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setTrackLang('en')}
                  className={[
                    'flex-1 rounded-lg border px-3 py-2 text-xs font-medium transition-colors',
                    trackLang === 'en'
                      ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
                      : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300',
                  ].join(' ')}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setTrackLang('hi')}
                  className={[
                    'flex-1 rounded-lg border px-3 py-2 text-xs font-medium transition-colors',
                    trackLang === 'hi'
                      ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
                      : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300',
                  ].join(' ')}
                >
                  Hinglish
                </button>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isHi
                ? 'Rule: Sahi words type karte hi car aage jayegi. Lagataar 8 sahi key par Turbo Boost milega!'
                : 'Rule: Every correct character accelerates your car. Hit an 8-key streak to ignite Turbo Boost.'}
            </p>
            <button
              type="button"
              onClick={() => startRace(false)}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-blue-700"
            >
              <Play className="h-4 w-4 fill-white" />
              {isHi ? 'Start Race' : 'Start Race'}
            </button>
          </div>
        </div>
      )}

      {(phase === 'COUNTDOWN' || phase === 'RACING') && (
        <div className="flex flex-col gap-2">
          <TypingTextDisplay
            text={passage.text}
            typed={engine.typed}
            isCompleted={false}
            compact
          />
          <div className="flex items-center justify-between px-1 text-xs text-slate-500 dark:text-slate-400">
            <span>
              {phase === 'COUNTDOWN'
                ? isHi
                  ? 'GO! dikhte hi type karna shuru karo…'
                  : 'Get ready — start typing as soon as GO! appears'
                : isHi
                ? 'Tez aur sahi type karo! Galti hone par Backspace dabakar fix karo.'
                : 'Keep typing accurately to keep your top speed. Press Backspace to fix typos.'}
            </span>
            <span className="font-mono tabular-nums">
              {engine.streak > 0 ? `${engine.streak} streak` : ''}
            </span>
          </div>
        </div>
      )}

      {phase === 'FINISHED' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#161b22]">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <div className="flex items-center gap-2.5">
                {playerRank === 1 ? (
                  <Trophy className="h-7 w-7 text-amber-500" />
                ) : (
                  <Flag className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                )}
                <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {playerRank === 1
                    ? isHi
                      ? 'Winner! Aap 1st Aaye!'
                      : 'Champion — 1st Place!'
                    : isHi
                    ? `Race Complete · ${formatOrdinal(playerRank)} Place`
                    : `Finished in ${formatOrdinal(playerRank)} Place`}
                </h2>
              </div>

              <div className="mt-5 flex flex-wrap gap-x-8 gap-y-4">
                <div>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">Final WPM</span>
                  <span className="font-mono text-3xl font-bold text-blue-600 tabular-nums dark:text-blue-400">
                    {playerFinalWpm}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">Top Speed</span>
                  <span className="font-mono text-3xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
                    {Math.round(playerFinalWpm * 2.4)}
                    <span className="ml-1 text-xs font-normal text-slate-500">km/h</span>
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">Accuracy</span>
                  <span className="font-mono text-3xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
                    {playerAccuracy}%
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">Time</span>
                  <span className="font-mono text-3xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
                    {playerFinishTime ? `${playerFinishTime.toFixed(1)}s` : '—'}
                  </span>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => startRace(true)}
                  className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
                >
                  <RotateCcw className="h-4 w-4" />
                  {isHi ? 'Phir Se Race Karo' : 'Race Again'}
                </button>
                <button
                  type="button"
                  onClick={() => setPhase('TITLE_MENU')}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  {isHi ? 'Difficulty Badlo' : 'Change Difficulty'}
                </button>
              </div>
            </div>

            {/* Visual 1st / 2nd / 3rd / 4th Podium + Standings */}
            <div className="w-full lg:max-w-[460px]">
              <h3 className="mb-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                {isHi ? 'Winner Podium (1st · 2nd · 3rd · 4th)' : 'Final Podium (1st · 2nd · 3rd · 4th)'}
              </h3>

              {/* Raised 2nd - 1st - 3rd Podium */}
              <div className="grid grid-cols-3 items-end gap-2.5 pt-2">
                {[1, 0, 2].map((standIdx) => {
                  const racer = standings[standIdx];
                  if (!racer) return null;
                  const rank = standIdx + 1;
                  const barHeight = rank === 1 ? 'h-24' : rank === 2 ? 'h-16' : 'h-12';
                  const barTone =
                    rank === 1
                      ? 'bg-amber-400/90 text-slate-950 border-amber-500'
                      : rank === 2
                      ? 'bg-slate-200 text-slate-900 border-slate-300 dark:bg-slate-300'
                      : 'bg-orange-400/90 text-slate-950 border-orange-500';
                  return (
                    <div key={racer.id} className="flex flex-col items-center text-center">
                      {rank === 1 && (
                        <Trophy className="mb-1 h-5 w-5 text-amber-500" />
                      )}
                      <span
                        className={[
                          'max-w-full truncate text-xs font-semibold',
                          racer.isPlayer
                            ? 'text-blue-600 dark:text-blue-400'
                            : 'text-slate-800 dark:text-slate-200',
                        ].join(' ')}
                      >
                        {racer.name}
                      </span>
                      <span className="font-mono text-[10px] text-slate-500 tabular-nums dark:text-slate-400">
                        {racer.wpm} WPM
                      </span>
                      <div
                        className={[
                          'mt-1.5 flex w-full flex-col items-center justify-center rounded-t-lg border border-b-0 font-display',
                          barHeight,
                          barTone,
                        ].join(' ')}
                      >
                        <span className="text-lg font-bold leading-none tabular-nums">
                          {formatOrdinal(rank)}
                        </span>
                        <span className="mt-0.5 text-[10px] font-medium opacity-85">
                          {formatRankWord(rank)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 4th Place Strip */}
              {standings[3] && (
                <div className="mt-2.5 flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs dark:border-slate-800 dark:bg-slate-900/60">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-5 w-9 items-center justify-center rounded border border-slate-600 bg-slate-700 font-mono text-[10px] font-bold text-slate-100">
                      4th
                    </span>
                    <span className="font-medium text-slate-700 dark:text-slate-200">
                      {standings[3].name}
                    </span>
                    <span className="text-slate-400">· Fourth</span>
                  </div>
                  <span className="font-mono text-slate-600 tabular-nums dark:text-slate-300">
                    {standings[3].wpm} WPM
                    {standings[3].finishedAtSec !== null
                      ? ` · ${standings[3].finishedAtSec.toFixed(1)}s`
                      : ` · ${Math.round(standings[3].progress)}%`}
                  </span>
                </div>
              )}

              {/* Detailed Table */}
              <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                    <tr>
                      <th className="px-3 py-2">Pos</th>
                      <th className="px-3 py-2">Racer</th>
                      <th className="px-3 py-2 text-right">WPM</th>
                      <th className="px-3 py-2 text-right">Speed</th>
                      <th className="px-3 py-2 text-right">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {standings.map((c, idx) => (
                      <tr
                        key={c.id}
                        className={
                          c.isPlayer ? 'bg-blue-50/70 font-medium dark:bg-blue-950/30' : ''
                        }
                      >
                        <td className="px-3 py-2 font-mono tabular-nums">
                          {formatOrdinal(idx + 1)} · {formatRankWord(idx + 1)}
                        </td>
                        <td className="px-3 py-2">
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: c.color }}
                            />
                            {c.name}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-right font-mono tabular-nums">
                          {c.wpm}
                        </td>
                        <td className="px-3 py-2 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          {c.speedKmh} km/h
                        </td>
                        <td className="px-3 py-2 text-right font-mono text-slate-500 tabular-nums dark:text-slate-400">
                          {c.finishedAtSec !== null
                            ? `${c.finishedAtSec.toFixed(1)}s`
                            : `${Math.round(c.progress)}%`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
