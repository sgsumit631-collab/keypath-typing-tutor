export type NavView = 'practice' | 'lessons' | 'speedtest' | 'race' | 'progress' | 'pricing';

export type SubscriptionPlan = 'free' | 'pro';

export type GuideLang = 'en' | 'hi';

export type FingerId =
  | 'left-pinky'
  | 'left-ring'
  | 'left-middle'
  | 'left-index'
  | 'thumb'
  | 'right-index'
  | 'right-middle'
  | 'right-ring'
  | 'right-pinky';

export type LessonStage =
  | 'home-row'
  | 'top-row'
  | 'bottom-row'
  | 'symbols'
  | 'real-world';

export interface TypingLesson {
  id: string;
  stage: LessonStage;
  order: number;
  title: string;
  titleHi: string;
  description: string;
  descriptionHi: string;
  targetKeys: string[];
  targetWpm: number;
  targetAccuracy: number;
  text: string;
  tipEn: string;
  tipHi: string;
}

export interface KeyStat {
  hits: number;
  misses: number;
}

export interface LessonProgress {
  bestWpm: number;
  bestAccuracy: number;
  stars: number; // 0..3
  completions: number;
  lastPracticedAt: number;
}

export interface WpmSample {
  second: number;
  wpm: number;
  rawWpm: number;
  errors: number;
}

export interface SessionRecord {
  id: string;
  mode: 'lesson' | 'speedtest' | 'weak-keys' | 'race';
  label: string;
  lessonId?: string;
  wpm: number;
  rawWpm: number;
  accuracy: number;
  errors: number;
  correctChars: number;
  incorrectChars: number;
  durationSeconds: number;
  timestamp: number;
}

export interface AppSettings {
  theme: 'light' | 'dark';
  lang: GuideLang;
  soundEnabled: boolean;
  showFingerGuide: boolean;
  showKeyColors: boolean;
  showKeyboard: boolean;
}

export interface SubscriptionState {
  plan: SubscriptionPlan;
  activatedAt: number | null;
  priceInr: number;
  billingCycle: 'monthly';
  isOwner?: boolean;
  previewingFree?: boolean;
}

export interface PaymentConfig {
  upiId: string;
  payeeName: string;
  whatsapp: string;
}

export interface PersistedData {
  settings: AppSettings;
  lessonProgress: Record<string, LessonProgress>;
  keyStats: Record<string, KeyStat>;
  sessions: SessionRecord[];
  totalPracticeSeconds: number;
  streakDays: number;
  lastPracticeDate: string | null;
  subscription: SubscriptionState;
  paymentConfig: PaymentConfig;
}

export type SpeedTestDuration = 15 | 30 | 60 | 120;

export type SpeedTestCategory = 'words' | 'quotes' | 'hinglish' | 'numbers' | 'code';
