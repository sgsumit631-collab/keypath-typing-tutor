import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Hand,
  Keyboard,
  Moon,
  Palette,
  RotateCcw,
  Star,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getFingerHintText, getTargetKeyInfo } from '../data/keyboardLayout';
import { STAGE_META } from '../data/lessons';
import { useTypingEngine, type TypingResult } from '../hooks/useTypingEngine';
import type { AppSettings, LessonProgress, TypingLesson } from '../types';
import { computeStars, formatDurationCompact } from '../utils/storage';
import { HandGuide } from './HandGuide';
import { TypingTextDisplay } from './TypingTextDisplay';
import { VirtualKeyboard } from './VirtualKeyboard';
import { WpmChart } from './WpmChart';

interface PracticeViewProps {
  lesson: TypingLesson;
  lessonIndex: number;
  totalLessons: number;
  isWeakKeysDrill: boolean;
  progress?: LessonProgress;
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onComplete: (result: TypingResult) => void;
  onNextLesson: () => void;
  onPrevLesson: () => void;
  onOpenLessons: () => void;
  onOpenProgress: () => void;
}

export function PracticeView({
  lesson,
  lessonIndex,
  totalLessons,
  isWeakKeysDrill,
  progress,
  settings,
  onUpdateSettings,
  onComplete,
  onNextLesson,
  onPrevLesson,
  onOpenLessons,
  onOpenProgress,
}: PracticeViewProps) {
  const engine = useTypingEngine({
    text: lesson.text,
    soundEnabled: settings.soundEnabled,
    active: true,
    onComplete,
  });

  const targetKey = getTargetKeyInfo(engine.currentChar);
  const stageInfo = STAGE_META[lesson.stage];
  const isHi = settings.lang === 'hi';

  const resultStars = engine.result
    ? computeStars(
        engine.result.wpm,
        engine.result.accuracy,
        lesson.targetWpm,
        lesson.targetAccuracy
      )
    : 0;

  const weakKeysFromSession = engine.result
    ? Object.entries(engine.result.keyStats)
        .filter(([, s]) => s.misses > 0)
        .sort((a, b) => b[1].misses - a[1].misses)
        .slice(0, 5)
    : [];

  return (
    <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-5 px-4 py-6 sm:px-6 lg:py-7">
      {/* Lesson Heading & Toolbar */}
      <div className="flex flex-col gap-4 border-b border-slate-200/80 pb-4 lg:flex-row lg:items-end lg:justify-between dark:border-slate-800/80">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <button
              type="button"
              onClick={onOpenLessons}
              className="font-medium text-blue-600 transition-colors hover:text-blue-700 hover:underline dark:text-blue-400 dark:hover:text-blue-300"
            >
              {isWeakKeysDrill
                ? isHi
                  ? 'Custom Drill'
                  : 'Custom Drill'
                : isHi
                ? stageInfo.labelHi
                : stageInfo.labelEn}
            </button>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {isWeakKeysDrill
                ? isHi
                  ? 'Kamzor keys ki practice'
                  : 'Targeted accuracy practice'
                : `${lessonIndex + 1} / ${totalLessons}`}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {isHi ? 'Target' : 'Goal'} {lesson.targetWpm} WPM
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{lesson.targetAccuracy}% acc</span>
            {progress && progress.bestWpm > 0 && !isWeakKeysDrill && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  Best {progress.bestWpm} WPM
                </span>
              </>
            )}
          </div>
          <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-[28px] dark:text-slate-100">
            {isHi ? lesson.titleHi : lesson.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {isHi ? lesson.descriptionHi : lesson.description}
          </p>
        </div>

        {/* Workspace Controls Strip (clean, functional, compact) */}
        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <div
            className="flex items-center rounded-lg border border-slate-200 bg-white p-0.5 dark:border-slate-800 dark:bg-[#161b22]"
            role="group"
            aria-label="Guide language"
          >
            <button
              type="button"
              onClick={() => onUpdateSettings({ lang: 'en' })}
              className={[
                'rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors',
                settings.lang === 'en'
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100',
              ].join(' ')}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ lang: 'hi' })}
              className={[
                'rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors',
                settings.lang === 'hi'
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100',
              ].join(' ')}
            >
              Hinglish
            </button>
          </div>

          <button
            type="button"
            onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
            title={settings.soundEnabled ? 'Mute key sound' : 'Enable key sound'}
            aria-pressed={settings.soundEnabled}
            className={[
              'flex h-8 w-8 items-center justify-center rounded-lg border transition-colors',
              settings.soundEnabled
                ? 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                : 'border-slate-200 bg-white text-slate-500 hover:text-slate-900 dark:border-slate-800 dark:bg-[#161b22] dark:text-slate-400',
            ].join(' ')}
          >
            {settings.soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => onUpdateSettings({ showKeyColors: !settings.showKeyColors })}
            title={settings.showKeyColors ? 'Hide finger colors' : 'Show finger colors'}
            aria-pressed={settings.showKeyColors}
            className={[
              'flex h-8 w-8 items-center justify-center rounded-lg border transition-colors',
              settings.showKeyColors
                ? 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                : 'border-slate-200 bg-white text-slate-500 hover:text-slate-900 dark:border-slate-800 dark:bg-[#161b22] dark:text-slate-400',
            ].join(' ')}
          >
            <Palette className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => onUpdateSettings({ showFingerGuide: !settings.showFingerGuide })}
            title={settings.showFingerGuide ? 'Hide hand guide' : 'Show hand guide'}
            aria-pressed={settings.showFingerGuide}
            className={[
              'flex h-8 w-8 items-center justify-center rounded-lg border transition-colors',
              settings.showFingerGuide
                ? 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                : 'border-slate-200 bg-white text-slate-500 hover:text-slate-900 dark:border-slate-800 dark:bg-[#161b22] dark:text-slate-400',
            ].join(' ')}
          >
            <Hand className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => onUpdateSettings({ showKeyboard: !settings.showKeyboard })}
            title={settings.showKeyboard ? 'Hide keyboard' : 'Show keyboard'}
            aria-pressed={settings.showKeyboard}
            className={[
              'flex h-8 w-8 items-center justify-center rounded-lg border transition-colors',
              settings.showKeyboard
                ? 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                : 'border-slate-200 bg-white text-slate-500 hover:text-slate-900 dark:border-slate-800 dark:bg-[#161b22] dark:text-slate-400',
            ].join(' ')}
          >
            <Keyboard className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdateSettings({ theme: settings.theme === 'light' ? 'dark' : 'light' })
            }
            title={settings.theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:text-slate-900 dark:border-slate-800 dark:bg-[#161b22] dark:text-slate-300 dark:hover:text-white"
          >
            {settings.theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Live Metrics Strip (unboxed clean typographic rhythm) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-baseline gap-x-8 gap-y-2">
          <div>
            <span className="block text-xs text-slate-500 dark:text-slate-400">
              {isHi ? 'Speed' : 'Speed'}
            </span>
            <span className="font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-slate-100">
              {engine.liveWpm}
              <span className="ml-1 text-xs font-normal text-slate-500 dark:text-slate-400">
                WPM
              </span>
            </span>
          </div>

          <div>
            <span className="block text-xs text-slate-500 dark:text-slate-400">
              {isHi ? 'Accuracy' : 'Accuracy'}
            </span>
            <span
              className={[
                'font-mono text-2xl font-semibold tabular-nums',
                engine.liveAccuracy >= 95
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : engine.liveAccuracy >= 88
                  ? 'text-amber-700 dark:text-amber-400'
                  : 'text-rose-700 dark:text-rose-400',
              ].join(' ')}
            >
              {engine.liveAccuracy}%
            </span>
          </div>

          <div>
            <span className="block text-xs text-slate-500 dark:text-slate-400">
              {isHi ? 'Errors' : 'Errors'}
            </span>
            <span className="font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-slate-100">
              {engine.totalErrors}
            </span>
          </div>

          <div>
            <span className="block text-xs text-slate-500 dark:text-slate-400">
              {isHi ? 'Time' : 'Time'}
            </span>
            <span className="font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-slate-100">
              {formatDurationCompact(engine.elapsedSeconds)}
            </span>
          </div>

          <div>
            <span className="block text-xs text-slate-500 dark:text-slate-400">
              {isHi ? 'Streak' : 'Streak'}
            </span>
            <span className="font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-slate-100">
              {engine.streak}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!isWeakKeysDrill && (
            <>
              <button
                type="button"
                onClick={onPrevLesson}
                disabled={lessonIndex <= 0}
                aria-label="Previous lesson"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-800 dark:bg-[#161b22] dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onNextLesson}
                disabled={lessonIndex >= totalLessons - 1}
                aria-label="Next lesson"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-800 dark:bg-[#161b22] dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}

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

      {/* Slim Progress Track */}
      <div className="h-1 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
        <div
          className="h-full rounded-full bg-blue-600 transition-transform duration-150 origin-left"
          style={{ transform: `scaleX(${engine.progress / 100})` }}
        />
      </div>

      {/* Typing Prompt Area OR Completion Summary */}
      {engine.status === 'completed' && engine.result ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#161b22]">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <div className="flex items-center gap-1 text-amber-500">
                {[1, 2, 3].map((n) => (
                  <Star
                    key={n}
                    className={[
                      'h-5 w-5',
                      n <= resultStars ? 'fill-amber-400 text-amber-500' : 'text-slate-300 dark:text-slate-700',
                    ].join(' ')}
                  />
                ))}
                <span className="ml-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  {resultStars === 3
                    ? isHi
                      ? 'Shandaar! Goal poora hua'
                      : 'Mastered — target reached'
                    : resultStars === 2
                    ? isHi
                      ? 'Bahut badhiya! Thoda aur tez'
                      : 'Solid run — keep building speed'
                    : isHi
                    ? 'Achhi shuruat! Accuracy par dhyan do'
                    : 'Completed — retry for higher accuracy'}
                </span>
              </div>
              <h2 className="mt-2 font-display text-2xl font-semibold text-slate-900 dark:text-slate-100">
                {isHi ? 'Lesson Complete!' : 'Lesson Complete'}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {isHi ? lesson.titleHi : lesson.title}
              </p>

              <div className="mt-6 flex flex-wrap gap-x-8 gap-y-4">
                <div>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">Net WPM</span>
                  <span className="font-mono text-3xl font-bold text-blue-600 tabular-nums dark:text-blue-400">
                    {engine.result.wpm}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">Accuracy</span>
                  <span className="font-mono text-3xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
                    {engine.result.accuracy}%
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">Raw WPM</span>
                  <span className="font-mono text-3xl font-bold text-slate-600 tabular-nums dark:text-slate-300">
                    {engine.result.rawWpm}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">Errors</span>
                  <span className="font-mono text-3xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
                    {engine.result.errors}
                  </span>
                </div>
              </div>

              {weakKeysFromSession.length > 0 && (
                <div className="mt-5 text-xs text-slate-600 dark:text-slate-400">
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {isHi ? 'In keys par dhyan do:' : 'Keys to watch:'}
                  </span>{' '}
                  {weakKeysFromSession
                    .map(([k, s]) => `${k === 'Space' ? 'Space' : k.toUpperCase()} (${s.misses} miss)`)
                    .join(' · ')}
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {!isWeakKeysDrill && lessonIndex < totalLessons - 1 && (
                  <button
                    type="button"
                    onClick={onNextLesson}
                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white whitespace-nowrap transition-colors hover:bg-blue-700"
                  >
                    {isHi ? 'Next Lesson' : 'Next Lesson'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={engine.reset}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 whitespace-nowrap transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                >
                  <RotateCcw className="h-4 w-4" />
                  {isHi ? 'Dobara Try Karo' : 'Retry Lesson'}
                </button>
                <button
                  type="button"
                  onClick={onOpenProgress}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 whitespace-nowrap transition-colors hover:text-slate-900 hover:underline dark:text-slate-400 dark:hover:text-slate-100"
                >
                  {isHi ? 'Progress Dekho' : 'View Progress'}
                </button>
              </div>
            </div>

            <div className="w-full lg:max-w-[440px]">
              <h3 className="mb-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                {isHi ? 'Typing Speed Graph' : 'Speed Over Time'}
              </h3>
              <WpmChart samples={engine.result.samples} height={170} />
            </div>
          </div>
        </div>
      ) : (
        <>
          <TypingTextDisplay
            text={lesson.text}
            typed={engine.typed}
            isCompleted={false}
          />

          {/* Quiet Live Finger Callout + Tip */}
          <div className="flex flex-col justify-between gap-2 px-1 text-sm sm:flex-row sm:items-center">
            <p className="font-medium text-slate-800 dark:text-slate-200">
              {targetKey
                ? getFingerHintText(targetKey, settings.lang)
                : isHi
                ? 'Start karne ke liye keyboard par type karo'
                : 'Start typing on your keyboard to begin'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {engine.status === 'idle'
                ? isHi
                  ? 'Tip: ' + lesson.tipHi
                  : 'Tip: ' + lesson.tipEn
                : isHi
                ? 'Esc dabakar restart karo'
                : 'Press Esc to restart anytime'}
            </p>
          </div>
        </>
      )}

      {/* Interactive Mechanical Keyboard */}
      {settings.showKeyboard && (
        <VirtualKeyboard
          targetKey={engine.status === 'completed' ? null : targetKey}
          pressedCodes={engine.pressedCodes}
          lastMistakeCode={engine.lastMistakeCode}
          showKeyColors={settings.showKeyColors}
          mode="practice"
        />
      )}

      {/* Interactive Two-Hand Finger Guide */}
      {settings.showFingerGuide && engine.status !== 'completed' && (
        <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-4 sm:px-6 dark:border-slate-800 dark:bg-[#161b22]">
          <HandGuide targetKey={targetKey} lang={settings.lang} />
        </div>
      )}
    </div>
  );
}
