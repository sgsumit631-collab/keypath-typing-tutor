import { useCallback, useEffect, useMemo, useState } from 'react';
import { CarRaceView } from './components/CarRaceView';
import { LessonsView } from './components/LessonsView';
import { PracticeView } from './components/PracticeView';
import { PricingView } from './components/PricingView';
import { ProgressView } from './components/ProgressView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SpeedTestView } from './components/SpeedTestView';
import { generateWeakKeysDrill, LESSONS } from './data/lessons';
import type { TypingResult } from './hooks/useTypingEngine';
import type {
  AppSettings,
  NavView,
  PaymentConfig,
  PersistedData,
  SessionRecord,
  SpeedTestCategory,
  SpeedTestDuration,
  TypingLesson,
} from './types';
import {
  DEFAULT_DATA,
  DEFAULT_SETTINGS,
  loadPersistedData,
  OWNER_INFO,
  recordSessionInData,
  savePersistedData,
} from './utils/storage';

const NAV_ITEMS: Array<{ id: NavView; label: string }> = [
  { id: 'practice', label: 'Practice' },
  { id: 'lessons', label: 'Lessons' },
  { id: 'speedtest', label: 'Speed Test' },
  { id: 'race', label: 'Car Race' },
  { id: 'progress', label: 'Progress' },
  { id: 'pricing', label: 'Pricing' },
];

export default function App() {
  const [data, setData] = useState<PersistedData>(() => loadPersistedData());
  const [view, setView] = useState<NavView>('practice');
  const [activeLessonId, setActiveLessonId] = useState<string>(LESSONS[0].id);
  const [weakDrill, setWeakDrill] = useState<TypingLesson | null>(null);

  // Sync Tailwind v4 class-based dark mode with <html>
  useEffect(() => {
    const root = document.documentElement;
    if (data.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [data.settings.theme]);

  // Persist changes to localStorage
  useEffect(() => {
    savePersistedData(data);
  }, [data]);

  const activeLessonIndex = useMemo(() => {
    const idx = LESSONS.findIndex((l) => l.id === activeLessonId);
    return idx >= 0 ? idx : 0;
  }, [activeLessonId]);

  const currentLesson = weakDrill ?? LESSONS[activeLessonIndex];

  const bestSpeedTestWpm = useMemo(() => {
    return data.sessions
      .filter((s) => s.mode === 'speedtest')
      .reduce((max, s) => Math.max(max, s.wpm), 0);
  }, [data.sessions]);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setData((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const handleLessonComplete = useCallback(
    (result: TypingResult) => {
      const lesson = currentLesson;
      const isCustom = weakDrill !== null;
      const session: SessionRecord = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        mode: isCustom ? 'weak-keys' : 'lesson',
        label: isCustom ? lesson.title : lesson.title,
        lessonId: isCustom ? undefined : lesson.id,
        wpm: result.wpm,
        rawWpm: result.rawWpm,
        accuracy: result.accuracy,
        errors: result.errors,
        correctChars: result.correctChars,
        incorrectChars: result.incorrectChars,
        durationSeconds: result.durationSeconds,
        timestamp: Date.now(),
      };

      setData((prev) =>
        recordSessionInData(
          prev,
          session,
          result.keyStats,
          isCustom
            ? undefined
            : { targetWpm: lesson.targetWpm, targetAccuracy: lesson.targetAccuracy }
        )
      );
    },
    [currentLesson, weakDrill]
  );

  const handleSpeedTestComplete = useCallback(
    (result: TypingResult, duration: SpeedTestDuration, category: SpeedTestCategory) => {
      const label = `${duration}s ${category.charAt(0).toUpperCase() + category.slice(1)}`;
      const session: SessionRecord = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        mode: 'speedtest',
        label,
        wpm: result.wpm,
        rawWpm: result.rawWpm,
        accuracy: result.accuracy,
        errors: result.errors,
        correctChars: result.correctChars,
        incorrectChars: result.incorrectChars,
        durationSeconds: result.durationSeconds,
        timestamp: Date.now(),
      };
      setData((prev) => recordSessionInData(prev, session, result.keyStats));
    },
    []
  );

  const handleRaceComplete = useCallback((result: TypingResult, label: string) => {
    const session: SessionRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      mode: 'race',
      label,
      wpm: result.wpm,
      rawWpm: result.rawWpm,
      accuracy: result.accuracy,
      errors: result.errors,
      correctChars: result.correctChars,
      incorrectChars: result.incorrectChars,
      durationSeconds: result.durationSeconds,
      timestamp: Date.now(),
    };
    setData((prev) => recordSessionInData(prev, session, result.keyStats));
  }, []);

  const handleSelectLesson = useCallback((lesson: TypingLesson) => {
    setWeakDrill(null);
    setActiveLessonId(lesson.id);
    setView('practice');
  }, []);

  const handleNextLesson = useCallback(() => {
    setWeakDrill(null);
    const nextIdx = Math.min(LESSONS.length - 1, activeLessonIndex + 1);
    const nextLesson = LESSONS[nextIdx];
    if (data.subscription.plan !== 'pro' && nextLesson.stage !== 'home-row') {
      setView('pricing');
      return;
    }
    setActiveLessonId(nextLesson.id);
  }, [activeLessonIndex, data.subscription.plan]);

  const handlePrevLesson = useCallback(() => {
    setWeakDrill(null);
    const prevIdx = Math.max(0, activeLessonIndex - 1);
    setActiveLessonId(LESSONS[prevIdx].id);
  }, [activeLessonIndex]);

  const handlePracticeWeakKeys = useCallback((keys: string[]) => {
    const drillText = generateWeakKeysDrill(keys);
    const formattedKeys = keys
      .slice(0, 5)
      .map((k) => k.toUpperCase())
      .join(', ');
    setWeakDrill({
      id: `weak-${Date.now()}`,
      stage: 'home-row',
      order: 0,
      title: `Weak Keys: ${formattedKeys}`,
      titleHi: `Kamzor Keys Drill: ${formattedKeys}`,
      description: 'Targeted practice built automatically from the keys you miss most often.',
      descriptionHi: 'Jin keys par sabse zyada galtiyan hui hain, unki special practice.',
      targetKeys: keys.slice(0, 5),
      targetWpm: 30,
      targetAccuracy: 95,
      text: drillText,
      tipEn: 'Slow down slightly on these letters until every press feels automatic.',
      tipHi: 'In letters par thoda ruk kar sahi ungli se dabao taaki aadat pakki ho.',
    });
    setView('practice');
  }, []);

  const isPro = data.subscription.plan === 'pro';

  const handleActivatePro = useCallback(() => {
    setData((prev) => ({
      ...prev,
      subscription: {
        plan: 'pro',
        activatedAt: Date.now(),
        priceInr: OWNER_INFO.planPriceInr,
        billingCycle: 'monthly',
        isOwner: true,
        previewingFree: false,
      },
    }));
  }, []);

  const handleCancelPro = useCallback(() => {
    setData((prev) => ({
      ...prev,
      subscription: {
        plan: 'free',
        activatedAt: null,
        priceInr: OWNER_INFO.planPriceInr,
        billingCycle: 'monthly',
        isOwner: true,
        previewingFree: true,
      },
    }));
  }, []);

  const handleSavePaymentConfig = useCallback((config: PaymentConfig) => {
    setData((prev) => ({
      ...prev,
      paymentConfig: {
        upiId: config.upiId.trim(),
        payeeName: config.payeeName.trim() || OWNER_INFO.name,
        whatsapp: config.whatsapp.trim(),
      },
    }));
  }, []);

  const handleResetAll = useCallback(() => {
    setData((prev) => ({
      ...DEFAULT_DATA,
      settings: { ...DEFAULT_SETTINGS, theme: prev.settings.theme, lang: prev.settings.lang },
      subscription: prev.subscription,
      paymentConfig: prev.paymentConfig,
    }));
    setWeakDrill(null);
    setActiveLessonId(LESSONS[0].id);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f6f8] text-slate-900 dark:bg-[#0d1117] dark:text-slate-100">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur dark:border-slate-800/90 dark:bg-[#0d1117]/95">
        <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between gap-8 px-4 sm:px-6">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setView('practice')}
            className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 dark:text-slate-100"
          >
            KeyRaftar
          </button>

          {/* Zone 2: 4 concise single-line navigation links */}
          <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={[
                    'relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors',
                    isActive
                      ? 'text-slate-900 dark:text-slate-100'
                      : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100',
                  ].join(' ')}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-blue-600 dark:bg-blue-400"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <button
            type="button"
            onClick={() => setView('speedtest')}
            className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-blue-700"
          >
            Quick Test
          </button>
        </div>

        {/* Compact mobile navigation row */}
        <nav
          className="flex items-center gap-1 overflow-x-auto border-t border-slate-100 px-4 py-1.5 md:hidden dark:border-slate-800/70"
          aria-label="Mobile navigation"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={[
                  'rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors',
                  isActive
                    ? 'bg-blue-600/10 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300'
                    : 'text-slate-600 dark:text-slate-400',
                ].join(' ')}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="flex-1">
        {view === 'practice' && (
          <PracticeView
            lesson={currentLesson}
            lessonIndex={activeLessonIndex}
            totalLessons={LESSONS.length}
            isWeakKeysDrill={weakDrill !== null}
            progress={data.lessonProgress[currentLesson.id]}
            settings={data.settings}
            onUpdateSettings={updateSettings}
            onComplete={handleLessonComplete}
            onNextLesson={handleNextLesson}
            onPrevLesson={handlePrevLesson}
            onOpenLessons={() => setView('lessons')}
            onOpenProgress={() => setView('progress')}
          />
        )}

        {view === 'lessons' && (
          <LessonsView
            lessonProgress={data.lessonProgress}
            activeLessonId={activeLessonId}
            lang={data.settings.lang}
            isPro={isPro}
            onSelectLesson={handleSelectLesson}
            onOpenPricing={() => setView('pricing')}
            onToggleLang={(lang) => updateSettings({ lang })}
          />
        )}

        {view === 'speedtest' && (
          <SpeedTestView
            settings={data.settings}
            bestSpeedTestWpm={bestSpeedTestWpm}
            isPro={isPro}
            onOpenPricing={() => setView('pricing')}
            onComplete={handleSpeedTestComplete}
          />
        )}

        {view === 'race' && (
          <CarRaceView
            settings={data.settings}
            onRaceComplete={handleRaceComplete}
          />
        )}

        {view === 'progress' && (
          <ProgressView
            data={data}
            isPro={isPro}
            onPracticeWeakKeys={handlePracticeWeakKeys}
            onOpenPricing={() => setView('pricing')}
            onStartFirstLesson={() => handleSelectLesson(LESSONS[0])}
            onResetAll={handleResetAll}
          />
        )}

        {view === 'pricing' && (
          <PricingView
            subscription={data.subscription}
            paymentConfig={data.paymentConfig}
            lang={data.settings.lang}
            onActivatePro={handleActivatePro}
            onCancelPro={handleCancelPro}
            onSavePaymentConfig={handleSavePaymentConfig}
            onToggleLang={(lang) => updateSettings({ lang })}
          />
        )}
      </main>

      <footer className="border-t border-slate-200/80 py-5 dark:border-slate-800/80">
        <div className="mx-auto flex max-w-[1160px] flex-col items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 dark:text-slate-400">
          <span>
            © 2026 KeyRaftar · Owned by{' '}
            <strong className="font-medium text-slate-700 dark:text-slate-200">
              {OWNER_INFO.name}
            </strong>
          </span>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${OWNER_INFO.email}`}
              className="hover:text-slate-900 hover:underline dark:hover:text-slate-100"
            >
              {OWNER_INFO.email}
            </a>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setView('pricing')}
              className="hover:text-slate-900 hover:underline dark:hover:text-slate-100"
            >
              {isPro
                ? data.subscription.isOwner
                  ? 'Owner Pro Active'
                  : 'Pro Active (₹300/mo)'
                : 'Pro Plan ₹300/mo'}
            </button>
            <PWAInstallButton lang={data.settings.lang} />
          </div>
        </div>
      </footer>
    </div>
  );
}
