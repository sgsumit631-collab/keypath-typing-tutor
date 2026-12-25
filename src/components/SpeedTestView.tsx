import { useCallback, useMemo, useState } from 'react';
import { Lock, RefreshCw, RotateCcw } from 'lucide-react';
import { getTargetKeyInfo } from '../data/keyboardLayout';
import { SPEED_TEST_PASSAGES } from '../data/lessons';
import { useTypingEngine, type TypingResult } from '../hooks/useTypingEngine';
import type { AppSettings, SpeedTestCategory, SpeedTestDuration } from '../types';
import { TypingTextDisplay } from './TypingTextDisplay';
import { VirtualKeyboard } from './VirtualKeyboard';
import { WpmChart } from './WpmChart';

interface SpeedTestViewProps {
  settings: AppSettings;
  bestSpeedTestWpm: number;
  isPro: boolean;
  onOpenPricing: () => void;
  onComplete: (result: TypingResult, duration: SpeedTestDuration, category: SpeedTestCategory) => void;
}

const DURATIONS: SpeedTestDuration[] = [15, 30, 60, 120];
const CATEGORIES: Array<{ id: SpeedTestCategory; label: string; labelHi: string }> = [
  { id: 'words', label: 'Words', labelHi: 'Words' },
  { id: 'quotes', label: 'Sentences', labelHi: 'Sentences' },
  { id: 'hinglish', label: 'Hinglish', labelHi: 'Hinglish' },
  { id: 'numbers', label: 'Numbers', labelHi: 'Numbers' },
  { id: 'code', label: 'Code', labelHi: 'Code' },
];

export function SpeedTestView({
  settings,
  bestSpeedTestWpm,
  isPro,
  onOpenPricing,
  onComplete,
}: SpeedTestViewProps) {
  const [duration, setDuration] = useState<SpeedTestDuration>(30);
  const [category, setCategory] = useState<SpeedTestCategory>('words');
  const [passageIdx, setPassageIdx] = useState(0);

  const text = useMemo(() => {
    const list = SPEED_TEST_PASSAGES[category];
    const base = list[passageIdx % list.length];
    // Ensure plenty of text for 60s/120s tests without running out
    if (duration >= 60) {
      return `${base} ${list[(passageIdx + 1) % list.length]} ${base}`;
    }
    return `${base} ${list[(passageIdx + 1) % list.length]}`;
  }, [category, passageIdx, duration]);

  const handleComplete = useCallback(
    (result: TypingResult) => {
      onComplete(result, duration, category);
    },
    [onComplete, duration, category]
  );

  const engine = useTypingEngine({
    text,
    soundEnabled: settings.soundEnabled,
    timeLimitSeconds: duration,
    active: true,
    onComplete: handleComplete,
  });

  const isHi = settings.lang === 'hi';
  const targetKey = getTargetKeyInfo(engine.currentChar);

  const nextPassage = () => {
    setPassageIdx((i) => i + 1);
  };

  const isNewRecord =
    engine.status === 'completed' &&
    engine.result !== null &&
    engine.result.wpm > bestSpeedTestWpm &&
    engine.result.wpm > 0;

  return (
    <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-6 px-4 py-6 sm:px-6 lg:py-8">
      {/* Header & Controls */}
      <div className="flex flex-col gap-4 border-b border-slate-200/80 pb-5 lg:flex-row lg:items-end lg:justify-between dark:border-slate-800/80">
        <div>
          <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {isHi ? 'Timed Typing Challenge' : 'Timed Typing Challenge'}
            {bestSpeedTestWpm > 0 && (
              <>
                <span aria-hidden="true"> · </span>
                Personal best {bestSpeedTestWpm} WPM
              </>
            )}
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            {isHi ? 'Speed Test' : 'Speed Test'}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {isHi
              ? 'Time select karo aur type karna shuru karo — timer pehli key dabate hi start hoga.'
              : 'Pick your duration and mode, then begin typing. The countdown starts on your first keystroke.'}
          </p>
        </div>

        {/* Duration + Mode Selectors */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-lg border border-slate-200 bg-white p-0.5 dark:border-slate-800 dark:bg-[#161b22]">
            {DURATIONS.map((d) => {
              const isLocked = !isPro && d >= 60;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => (isLocked ? onOpenPricing() : setDuration(d))}
                  className={[
                    'flex items-center gap-1 rounded-md px-3 py-1.5 font-mono text-xs font-medium tabular-nums whitespace-nowrap transition-colors',
                    duration === d
                      ? 'bg-blue-600 text-white'
                      : isLocked
                      ? 'text-slate-400 hover:text-blue-600 dark:text-slate-500 dark:hover:text-blue-400'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100',
                  ].join(' ')}
                  title={isLocked ? 'Unlock with KeyRaftar Pro (₹300/month)' : undefined}
                >
                  {isLocked && <Lock className="h-3 w-3" />}
                  {d}s
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center rounded-lg border border-slate-200 bg-white p-0.5 dark:border-slate-800 dark:bg-[#161b22]">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setCategory(cat.id);
                  setPassageIdx(0);
                }}
                className={[
                  'rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors',
                  category === cat.id
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100',
                ].join(' ')}
              >
                {isHi ? cat.labelHi : cat.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {engine.status === 'completed' && engine.result ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#161b22]">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-[260px]">
              <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
                {isNewRecord
                  ? isHi
                    ? 'Naya Personal Record!'
                    : 'New personal best'
                  : `${duration}s ${category} test completed`}
              </p>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-mono text-5xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-slate-100">
                  {engine.result.wpm}
                </span>
                <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  WPM
                </span>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-x-8 gap-y-4">
                <div>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">Accuracy</span>
                  <span className="font-mono text-xl font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                    {engine.result.accuracy}%
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">Raw WPM</span>
                  <span className="font-mono text-xl font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                    {engine.result.rawWpm}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
                    Consistency
                  </span>
                  <span className="font-mono text-xl font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                    {engine.result.consistency}%
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
                    Characters
                  </span>
                  <span className="font-mono text-xl font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                    {engine.result.correctChars}
                    <span className="text-sm font-normal text-rose-600 dark:text-rose-400">
                      /{engine.result.incorrectChars}
                    </span>
                  </span>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={engine.reset}
                  className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white whitespace-nowrap transition-colors hover:bg-blue-700"
                >
                  <RotateCcw className="h-4 w-4" />
                  {isHi ? 'Retry Same Text' : 'Try Again'}
                </button>
                <button
                  type="button"
                  onClick={nextPassage}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 whitespace-nowrap transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                >
                  <RefreshCw className="h-4 w-4" />
                  {isHi ? 'Naya Text' : 'New Passage'}
                </button>
              </div>
            </div>

            <div className="w-full flex-1 lg:max-w-[600px]">
              <h2 className="mb-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                {isHi ? 'Har second ki typing speed' : 'Speed Breakdown Over Time'}
              </h2>
              <WpmChart samples={engine.result.samples} height={220} />
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Live Countdown & Speed */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-baseline gap-x-8 gap-y-2">
              <div>
                <span className="block text-xs text-slate-500 dark:text-slate-400">
                  {isHi ? 'Time Left' : 'Remaining'}
                </span>
                <span className="font-mono text-3xl font-bold text-blue-600 tabular-nums dark:text-blue-400">
                  {engine.remainingSeconds ?? duration}s
                </span>
              </div>
              <div>
                <span className="block text-xs text-slate-500 dark:text-slate-400">WPM</span>
                <span className="font-mono text-3xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
                  {engine.liveWpm}
                </span>
              </div>
              <div>
                <span className="block text-xs text-slate-500 dark:text-slate-400">Accuracy</span>
                <span className="font-mono text-3xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
                  {engine.liveAccuracy}%
                </span>
              </div>
              <div>
                <span className="block text-xs text-slate-500 dark:text-slate-400">Errors</span>
                <span className="font-mono text-3xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
                  {engine.totalErrors}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={nextPassage}
                className="flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 whitespace-nowrap transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-[#161b22] dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {isHi ? 'New Text' : 'New Text'}
              </button>
              <button
                type="button"
                onClick={engine.reset}
                className="flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 whitespace-nowrap transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-[#161b22] dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {isHi ? 'Restart' : 'Restart'}
              </button>
            </div>
          </div>

          <TypingTextDisplay
            text={text}
            typed={engine.typed}
            isCompleted={false}
          />

          <p className="px-1 text-xs text-slate-500 dark:text-slate-400">
            {engine.status === 'idle'
              ? isHi
                ? 'Start typing directly — clock pehle letter par chalu hogi.'
                : 'Click nowhere required — just start typing to start the clock.'
              : isHi
              ? 'Esc dabakar turant restart kar sakte ho.'
              : 'Press Esc at any time to restart.'}
          </p>

          {settings.showKeyboard && (
            <VirtualKeyboard
              targetKey={targetKey}
              pressedCodes={engine.pressedCodes}
              lastMistakeCode={engine.lastMistakeCode}
              showKeyColors={settings.showKeyColors}
              mode="practice"
            />
          )}
        </>
      )}
    </div>
  );
}
