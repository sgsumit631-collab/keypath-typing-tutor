import type { AppSettings, LessonProgress, PersistedData, SessionRecord } from '../types';

const STORAGE_KEY = 'keypath_typing_data_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  lang: 'en',
  soundEnabled: true,
  showFingerGuide: true,
  showKeyColors: true,
  showKeyboard: true,
};

export const OWNER_INFO = {
  name: 'Sumit Kumar',
  email: 'sgsumit631@gmail.com',
  planPriceInr: 300,
  planName: 'KeyRaftar Pro',
};

export const DEFAULT_SUBSCRIPTION = {
  plan: 'pro' as const,
  activatedAt: Date.now(),
  priceInr: OWNER_INFO.planPriceInr,
  billingCycle: 'monthly' as const,
  isOwner: true,
  previewingFree: false,
};

export const DEFAULT_PAYMENT_CONFIG = {
  upiId: '6203865643@axl',
  payeeName: OWNER_INFO.name,
  whatsapp: '918409510480',
};

export const DEFAULT_DATA: PersistedData = {
  settings: DEFAULT_SETTINGS,
  lessonProgress: {},
  keyStats: {},
  sessions: [],
  totalPracticeSeconds: 0,
  streakDays: 0,
  lastPracticeDate: null,
  subscription: DEFAULT_SUBSCRIPTION,
  paymentConfig: DEFAULT_PAYMENT_CONFIG,
};

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayIso(): string {
  const now = new Date();
  now.setDate(now.getDate() - 1);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function loadPersistedData(): PersistedData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_DATA, settings: { ...DEFAULT_SETTINGS } };
    const parsed = JSON.parse(raw) as Partial<PersistedData>;
    return {
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
      lessonProgress: parsed.lessonProgress ?? {},
      keyStats: parsed.keyStats ?? {},
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions.slice(0, 60) : [],
      totalPracticeSeconds:
        typeof parsed.totalPracticeSeconds === 'number' ? parsed.totalPracticeSeconds : 0,
      streakDays: typeof parsed.streakDays === 'number' ? parsed.streakDays : 0,
      lastPracticeDate: parsed.lastPracticeDate ?? null,
      subscription: parsed.subscription?.previewingFree
        ? {
            plan: 'free',
            activatedAt: null,
            priceInr: OWNER_INFO.planPriceInr,
            billingCycle: 'monthly',
            isOwner: true,
            previewingFree: true,
          }
        : {
            plan: 'pro',
            activatedAt:
              typeof parsed.subscription?.activatedAt === 'number'
                ? parsed.subscription.activatedAt
                : Date.now(),
            priceInr: OWNER_INFO.planPriceInr,
            billingCycle: 'monthly',
            isOwner: true,
            previewingFree: false,
          },
      paymentConfig: {
        upiId:
          typeof parsed.paymentConfig?.upiId === 'string' &&
          parsed.paymentConfig.upiId.trim().length > 0
            ? parsed.paymentConfig.upiId.trim()
            : DEFAULT_PAYMENT_CONFIG.upiId,
        payeeName:
          typeof parsed.paymentConfig?.payeeName === 'string' &&
          parsed.paymentConfig.payeeName.trim().length > 0
            ? parsed.paymentConfig.payeeName.trim()
            : OWNER_INFO.name,
        whatsapp:
          typeof parsed.paymentConfig?.whatsapp === 'string' &&
          parsed.paymentConfig.whatsapp.trim().length > 0
            ? parsed.paymentConfig.whatsapp.trim()
            : DEFAULT_PAYMENT_CONFIG.whatsapp,
      },
    };
  } catch {
    return {
      ...DEFAULT_DATA,
      settings: { ...DEFAULT_SETTINGS },
      subscription: { ...DEFAULT_SUBSCRIPTION },
      paymentConfig: { ...DEFAULT_PAYMENT_CONFIG },
    };
  }
}

export function savePersistedData(data: PersistedData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function computeStars(
  wpm: number,
  accuracy: number,
  targetWpm: number,
  targetAccuracy: number
): number {
  if (accuracy >= Math.max(96, targetAccuracy) && wpm >= targetWpm) return 3;
  if (accuracy >= targetAccuracy - 4 && wpm >= Math.max(10, targetWpm * 0.72)) return 2;
  return 1;
}

export function recordSessionInData(
  prev: PersistedData,
  session: SessionRecord,
  sessionKeyStats: Record<string, { hits: number; misses: number }>,
  lessonTargets?: { targetWpm: number; targetAccuracy: number }
): PersistedData {
  const nextKeyStats = { ...prev.keyStats };
  for (const [k, delta] of Object.entries(sessionKeyStats)) {
    const existing = nextKeyStats[k] ?? { hits: 0, misses: 0 };
    nextKeyStats[k] = {
      hits: existing.hits + delta.hits,
      misses: existing.misses + delta.misses,
    };
  }

  const nextLessonProgress = { ...prev.lessonProgress };
  if (session.lessonId && lessonTargets) {
    const prevEntry: LessonProgress = nextLessonProgress[session.lessonId] ?? {
      bestWpm: 0,
      bestAccuracy: 0,
      stars: 0,
      completions: 0,
      lastPracticedAt: 0,
    };
    const stars = computeStars(
      session.wpm,
      session.accuracy,
      lessonTargets.targetWpm,
      lessonTargets.targetAccuracy
    );
    nextLessonProgress[session.lessonId] = {
      bestWpm: Math.max(prevEntry.bestWpm, session.wpm),
      bestAccuracy: Math.max(prevEntry.bestAccuracy, session.accuracy),
      stars: Math.max(prevEntry.stars, stars),
      completions: prevEntry.completions + 1,
      lastPracticedAt: session.timestamp,
    };
  }

  const today = getTodayIso();
  const yesterday = getYesterdayIso();
  let nextStreak = prev.streakDays;
  if (prev.lastPracticeDate === today) {
    nextStreak = Math.max(1, prev.streakDays);
  } else if (prev.lastPracticeDate === yesterday) {
    nextStreak = prev.streakDays + 1;
  } else {
    nextStreak = 1;
  }

  return {
    ...prev,
    lessonProgress: nextLessonProgress,
    keyStats: nextKeyStats,
    sessions: [session, ...prev.sessions].slice(0, 60),
    totalPracticeSeconds: prev.totalPracticeSeconds + Math.round(session.durationSeconds),
    streakDays: nextStreak,
    lastPracticeDate: today,
  };
}

export function formatDurationCompact(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  if (s < 60) return `${s}s`;
  const mins = Math.floor(s / 60);
  if (mins < 60) return `${mins}m ${s % 60}s`;
  const hrs = Math.floor(mins / 60);
  return `${hrs}h ${mins % 60}m`;
}
