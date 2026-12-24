export interface RacePassage {
  id: string;
  label: string;
  lang: 'en' | 'hi';
  text: string;
}

export const RACE_PASSAGES: RacePassage[] = [
  {
    id: 'en-1',
    label: 'City Sprint',
    lang: 'en',
    text: 'Green lights flash as engines roar down the straight lane. Keep your eyes locked on the road ahead and type every word cleanly to pull into first place before the final turn.',
  },
  {
    id: 'en-2',
    label: 'Turbo Track',
    lang: 'en',
    text: 'Smooth rhythm beats panic every single time. When your fingers stay relaxed on the home row, speed climbs fast and your car shoots past the rivals toward the checkered flag.',
  },
  {
    id: 'en-3',
    label: 'Midnight Drift',
    lang: 'en',
    text: 'The crowd holds its breath as two cars race side by side down the glowing track. Stay accurate, hit every spacebar beat cleanly, and cross the finish line as the champion.',
  },
  {
    id: 'en-4',
    label: 'Fast Lane',
    lang: 'en',
    text: 'Accuracy fuels your turbo boost on every straight stretch. Focus on one word at a time, avoid hasty slips, and keep your velocity rising all the way to victory.',
  },
  {
    id: 'hi-1',
    label: 'Desi Speed Run',
    lang: 'hi',
    text: 'Signal green hote hi race shuru ho gayi hai. Apni ungliyan home row par rakho, bina galti ke tezi se type karo, aur sabhi cars ko peeche chhod kar winner ban jao.',
  },
  {
    id: 'hi-2',
    label: 'Turbo Muqabla',
    lang: 'hi',
    text: 'Jitni tez aur sahi tumhari typing hogi, utni hi tez tumhari car highway par daudegi. Ek steady rhythm pakdo aur seedha checkered flag ke paar pahunch jao.',
  },
];

export type RaceDifficulty = 'easy' | 'medium' | 'hard';

export interface BotConfig {
  id: string;
  name: string;
  color: string;
  accent: string;
  baseWpm: number;
  variance: number;
}

export const DIFFICULTY_META: Record<
  RaceDifficulty,
  {
    label: string;
    labelHi: string;
    wpmRange: string;
    bots: BotConfig[];
  }
> = {
  easy: {
    label: 'Easy',
    labelHi: 'Aasaan',
    wpmRange: '20–28 WPM',
    bots: [
      { id: 'bot-1', name: 'Aarav', color: '#e11d48', accent: '#fda4af', baseWpm: 20, variance: 5 },
      { id: 'bot-2', name: 'Priya', color: '#059669', accent: '#6ee7b7', baseWpm: 24, variance: 6 },
      { id: 'bot-3', name: 'Rohan', color: '#d97706', accent: '#fcd34d', baseWpm: 27, variance: 5 },
    ],
  },
  medium: {
    label: 'Medium',
    labelHi: 'Medium',
    wpmRange: '36–46 WPM',
    bots: [
      { id: 'bot-1', name: 'Aarav', color: '#e11d48', accent: '#fda4af', baseWpm: 36, variance: 7 },
      { id: 'bot-2', name: 'Priya', color: '#059669', accent: '#6ee7b7', baseWpm: 41, variance: 7 },
      { id: 'bot-3', name: 'Rohan', color: '#d97706', accent: '#fcd34d', baseWpm: 46, variance: 6 },
    ],
  },
  hard: {
    label: 'Hard',
    labelHi: 'Mushkil',
    wpmRange: '54–68 WPM',
    bots: [
      { id: 'bot-1', name: 'Aarav', color: '#e11d48', accent: '#fda4af', baseWpm: 54, variance: 8 },
      { id: 'bot-2', name: 'Priya', color: '#059669', accent: '#6ee7b7', baseWpm: 60, variance: 8 },
      { id: 'bot-3', name: 'Rohan', color: '#d97706', accent: '#fcd34d', baseWpm: 67, variance: 7 },
    ],
  },
};

export const PLAYER_CAR_COLORS = [
  { id: 'blue', name: 'Cobalt', body: '#2563eb', stripe: '#93c5fd' },
  { id: 'red', name: 'Crimson', body: '#dc2626', stripe: '#fca5a5' },
  { id: 'emerald', name: 'Emerald', body: '#059669', stripe: '#6ee7b7' },
  { id: 'amber', name: 'Gold', body: '#d97706', stripe: '#fde68a' },
];
