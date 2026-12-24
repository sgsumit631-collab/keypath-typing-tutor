import type { FingerId, GuideLang } from '../types';

export interface KeyDefinition {
  code: string;
  label: string;
  shiftLabel?: string;
  width?: number; // multiplier in key units (1 = standard key)
  finger: FingerId;
  isHomeBump?: boolean;
  isSpecial?: boolean;
  align?: 'left' | 'right' | 'center';
}

export const KEYBOARD_ROWS: KeyDefinition[][] = [
  [
    { code: 'Backquote', label: '`', shiftLabel: '~', finger: 'left-pinky' },
    { code: 'Digit1', label: '1', shiftLabel: '!', finger: 'left-pinky' },
    { code: 'Digit2', label: '2', shiftLabel: '@', finger: 'left-ring' },
    { code: 'Digit3', label: '3', shiftLabel: '#', finger: 'left-middle' },
    { code: 'Digit4', label: '4', shiftLabel: '$', finger: 'left-index' },
    { code: 'Digit5', label: '5', shiftLabel: '%', finger: 'left-index' },
    { code: 'Digit6', label: '6', shiftLabel: '^', finger: 'right-index' },
    { code: 'Digit7', label: '7', shiftLabel: '&', finger: 'right-index' },
    { code: 'Digit8', label: '8', shiftLabel: '*', finger: 'right-middle' },
    { code: 'Digit9', label: '9', shiftLabel: '(', finger: 'right-ring' },
    { code: 'Digit0', label: '0', shiftLabel: ')', finger: 'right-pinky' },
    { code: 'Minus', label: '-', shiftLabel: '_', finger: 'right-pinky' },
    { code: 'Equal', label: '=', shiftLabel: '+', finger: 'right-pinky' },
    { code: 'Backspace', label: 'Backspace', width: 2, finger: 'right-pinky', isSpecial: true, align: 'right' },
  ],
  [
    { code: 'Tab', label: 'Tab', width: 1.5, finger: 'left-pinky', isSpecial: true, align: 'left' },
    { code: 'KeyQ', label: 'q', shiftLabel: 'Q', finger: 'left-pinky' },
    { code: 'KeyW', label: 'w', shiftLabel: 'W', finger: 'left-ring' },
    { code: 'KeyE', label: 'e', shiftLabel: 'E', finger: 'left-middle' },
    { code: 'KeyR', label: 'r', shiftLabel: 'R', finger: 'left-index' },
    { code: 'KeyT', label: 't', shiftLabel: 'T', finger: 'left-index' },
    { code: 'KeyY', label: 'y', shiftLabel: 'Y', finger: 'right-index' },
    { code: 'KeyU', label: 'u', shiftLabel: 'U', finger: 'right-index' },
    { code: 'KeyI', label: 'i', shiftLabel: 'I', finger: 'right-middle' },
    { code: 'KeyO', label: 'o', shiftLabel: 'O', finger: 'right-ring' },
    { code: 'KeyP', label: 'p', shiftLabel: 'P', finger: 'right-pinky' },
    { code: 'BracketLeft', label: '[', shiftLabel: '{', finger: 'right-pinky' },
    { code: 'BracketRight', label: ']', shiftLabel: '}', finger: 'right-pinky' },
    { code: 'Backslash', label: '\\', shiftLabel: '|', width: 1.5, finger: 'right-pinky' },
  ],
  [
    { code: 'CapsLock', label: 'Caps', width: 1.75, finger: 'left-pinky', isSpecial: true, align: 'left' },
    { code: 'KeyA', label: 'a', shiftLabel: 'A', finger: 'left-pinky' },
    { code: 'KeyS', label: 's', shiftLabel: 'S', finger: 'left-ring' },
    { code: 'KeyD', label: 'd', shiftLabel: 'D', finger: 'left-middle' },
    { code: 'KeyF', label: 'f', shiftLabel: 'F', finger: 'left-index', isHomeBump: true },
    { code: 'KeyG', label: 'g', shiftLabel: 'G', finger: 'left-index' },
    { code: 'KeyH', label: 'h', shiftLabel: 'H', finger: 'right-index' },
    { code: 'KeyJ', label: 'j', shiftLabel: 'J', finger: 'right-index', isHomeBump: true },
    { code: 'KeyK', label: 'k', shiftLabel: 'K', finger: 'right-middle' },
    { code: 'KeyL', label: 'l', shiftLabel: 'L', finger: 'right-ring' },
    { code: 'Semicolon', label: ';', shiftLabel: ':', finger: 'right-pinky' },
    { code: 'Quote', label: "'", shiftLabel: '"', finger: 'right-pinky' },
    { code: 'Enter', label: 'Enter', width: 2.25, finger: 'right-pinky', isSpecial: true, align: 'right' },
  ],
  [
    { code: 'ShiftLeft', label: 'Shift', width: 2.25, finger: 'left-pinky', isSpecial: true, align: 'left' },
    { code: 'KeyZ', label: 'z', shiftLabel: 'Z', finger: 'left-pinky' },
    { code: 'KeyX', label: 'x', shiftLabel: 'X', finger: 'left-ring' },
    { code: 'KeyC', label: 'c', shiftLabel: 'C', finger: 'left-middle' },
    { code: 'KeyV', label: 'v', shiftLabel: 'V', finger: 'left-index' },
    { code: 'KeyB', label: 'b', shiftLabel: 'B', finger: 'left-index' },
    { code: 'KeyN', label: 'n', shiftLabel: 'N', finger: 'right-index' },
    { code: 'KeyM', label: 'm', shiftLabel: 'M', finger: 'right-index' },
    { code: 'Comma', label: ',', shiftLabel: '<', finger: 'right-middle' },
    { code: 'Period', label: '.', shiftLabel: '>', finger: 'right-ring' },
    { code: 'Slash', label: '/', shiftLabel: '?', finger: 'right-pinky' },
    { code: 'ShiftRight', label: 'Shift', width: 2.75, finger: 'right-pinky', isSpecial: true, align: 'right' },
  ],
  [
    { code: 'ControlLeft', label: 'Ctrl', width: 1.5, finger: 'left-pinky', isSpecial: true },
    { code: 'AltLeft', label: 'Alt', width: 1.25, finger: 'thumb', isSpecial: true },
    { code: 'Space', label: 'Space', width: 6.5, finger: 'thumb', isSpecial: true },
    { code: 'AltRight', label: 'Alt', width: 1.25, finger: 'thumb', isSpecial: true },
    { code: 'ControlRight', label: 'Ctrl', width: 1.5, finger: 'right-pinky', isSpecial: true },
  ],
];

export const FINGER_INFO: Record<
  FingerId,
  {
    nameEn: string;
    nameHi: string;
    shortEn: string;
    hand: 'left' | 'right' | 'both';
    keyBgClass: string;
    activeKeyClass: string;
    accentHex: string;
    dotBgClass: string;
  }
> = {
  'left-pinky': {
    nameEn: 'Left Pinky Finger',
    nameHi: 'Baayein Haath ki Chhoti Ungli (Left Pinky)',
    shortEn: 'L. Pinky',
    hand: 'left',
    keyBgClass: 'bg-rose-50/90 dark:bg-rose-950/35 border-rose-200/80 dark:border-rose-800/50',
    activeKeyClass: 'bg-rose-600 text-white border-rose-700',
    accentHex: '#e11d48',
    dotBgClass: 'bg-rose-500',
  },
  'left-ring': {
    nameEn: 'Left Ring Finger',
    nameHi: 'Baayein Haath ki Ring Finger',
    shortEn: 'L. Ring',
    hand: 'left',
    keyBgClass: 'bg-amber-50/90 dark:bg-amber-950/35 border-amber-200/80 dark:border-amber-800/50',
    activeKeyClass: 'bg-amber-600 text-white border-amber-700',
    accentHex: '#d97706',
    dotBgClass: 'bg-amber-500',
  },
  'left-middle': {
    nameEn: 'Left Middle Finger',
    nameHi: 'Baayein Haath ki Beech wali Ungli (Left Middle)',
    shortEn: 'L. Middle',
    hand: 'left',
    keyBgClass: 'bg-emerald-50/90 dark:bg-emerald-950/35 border-emerald-200/80 dark:border-emerald-800/50',
    activeKeyClass: 'bg-emerald-600 text-white border-emerald-700',
    accentHex: '#059669',
    dotBgClass: 'bg-emerald-500',
  },
  'left-index': {
    nameEn: 'Left Index Finger',
    nameHi: 'Baayein Haath ki Index Ungli (Left Index)',
    shortEn: 'L. Index',
    hand: 'left',
    keyBgClass: 'bg-sky-50/90 dark:bg-sky-950/35 border-sky-200/80 dark:border-sky-800/50',
    activeKeyClass: 'bg-sky-600 text-white border-sky-700',
    accentHex: '#0284c7',
    dotBgClass: 'bg-sky-500',
  },
  thumb: {
    nameEn: 'Either Thumb',
    nameHi: 'Angootha (Thumb)',
    shortEn: 'Thumb',
    hand: 'both',
    keyBgClass: 'bg-slate-100/90 dark:bg-slate-800/55 border-slate-200/90 dark:border-slate-700/70',
    activeKeyClass: 'bg-blue-600 text-white border-blue-700',
    accentHex: '#2563eb',
    dotBgClass: 'bg-blue-600',
  },
  'right-index': {
    nameEn: 'Right Index Finger',
    nameHi: 'Daayein Haath ki Index Ungli (Right Index)',
    shortEn: 'R. Index',
    hand: 'right',
    keyBgClass: 'bg-indigo-50/90 dark:bg-indigo-950/35 border-indigo-200/80 dark:border-indigo-800/50',
    activeKeyClass: 'bg-indigo-600 text-white border-indigo-700',
    accentHex: '#4f46e5',
    dotBgClass: 'bg-indigo-500',
  },
  'right-middle': {
    nameEn: 'Right Middle Finger',
    nameHi: 'Daayein Haath ki Beech wali Ungli (Right Middle)',
    shortEn: 'R. Middle',
    hand: 'right',
    keyBgClass: 'bg-teal-50/90 dark:bg-teal-950/35 border-teal-200/80 dark:border-teal-800/50',
    activeKeyClass: 'bg-teal-600 text-white border-teal-700',
    accentHex: '#0d9488',
    dotBgClass: 'bg-teal-500',
  },
  'right-ring': {
    nameEn: 'Right Ring Finger',
    nameHi: 'Daayein Haath ki Ring Finger',
    shortEn: 'R. Ring',
    hand: 'right',
    keyBgClass: 'bg-orange-50/90 dark:bg-orange-950/35 border-orange-200/80 dark:border-orange-800/50',
    activeKeyClass: 'bg-orange-600 text-white border-orange-700',
    accentHex: '#ea580c',
    dotBgClass: 'bg-orange-500',
  },
  'right-pinky': {
    nameEn: 'Right Pinky Finger',
    nameHi: 'Daayein Haath ki Chhoti Ungli (Right Pinky)',
    shortEn: 'R. Pinky',
    hand: 'right',
    keyBgClass: 'bg-violet-50/90 dark:bg-violet-950/35 border-violet-200/80 dark:border-violet-800/50',
    activeKeyClass: 'bg-violet-600 text-white border-violet-700',
    accentHex: '#7c3aed',
    dotBgClass: 'bg-violet-500',
  },
};

export interface TargetKeyInfo {
  code: string;
  finger: FingerId;
  requiresShift: boolean;
  shiftCode: 'ShiftLeft' | 'ShiftRight' | null;
  displayChar: string;
}

const CHAR_TO_KEY_MAP = new Map<string, { def: KeyDefinition; isShift: boolean }>();

for (const row of KEYBOARD_ROWS) {
  for (const def of row) {
    if (def.code === 'Space') {
      CHAR_TO_KEY_MAP.set(' ', { def, isShift: false });
      continue;
    }
    if (def.code === 'Enter') {
      CHAR_TO_KEY_MAP.set('\n', { def, isShift: false });
      continue;
    }
    if (!def.isSpecial) {
      CHAR_TO_KEY_MAP.set(def.label, { def, isShift: false });
      if (def.shiftLabel) {
        CHAR_TO_KEY_MAP.set(def.shiftLabel, { def, isShift: true });
      }
    }
  }
}

export function getTargetKeyInfo(char: string | undefined): TargetKeyInfo | null {
  if (!char) return null;
  const entry = CHAR_TO_KEY_MAP.get(char);
  if (!entry) return null;
  const isLeftHand = entry.def.finger.startsWith('left-');
  const shiftCode = entry.isShift ? (isLeftHand ? 'ShiftRight' : 'ShiftLeft') : null;
  return {
    code: entry.def.code,
    finger: entry.def.finger,
    requiresShift: entry.isShift,
    shiftCode,
    displayChar: char === ' ' ? 'Space' : char === '\n' ? 'Enter' : char,
  };
}

export function getFingerHintText(target: TargetKeyInfo, lang: GuideLang): string {
  const f = FINGER_INFO[target.finger];
  if (lang === 'hi') {
    if (target.requiresShift && target.shiftCode) {
      const shiftSide = target.shiftCode === 'ShiftLeft' ? 'Left Shift' : 'Right Shift';
      return `${shiftSide} daba kar ${f.nameHi} se "${target.displayChar}" press karo`;
    }
    if (target.code === 'Space') {
      return 'Kisi bhi angoothe (Thumb) se Spacebar dabao';
    }
    return `${f.nameHi} se "${target.displayChar}" dabao`;
  }

  if (target.requiresShift && target.shiftCode) {
    const shiftSide = target.shiftCode === 'ShiftLeft' ? 'Left Shift' : 'Right Shift';
    return `Hold ${shiftSide} and press "${target.displayChar}" with your ${f.nameEn}`;
  }
  if (target.code === 'Space') {
    return 'Press Spacebar gently with either thumb';
  }
  return `Press "${target.displayChar}" with your ${f.nameEn}`;
}

export function normalizeKeyForStats(char: string): string {
  if (char === ' ') return 'Space';
  return char.toLowerCase();
}
