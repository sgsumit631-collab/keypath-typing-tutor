import { FINGER_INFO, type TargetKeyInfo } from '../data/keyboardLayout';
import type { FingerId, GuideLang } from '../types';

interface HandGuideProps {
  targetKey: TargetKeyInfo | null;
  lang: GuideLang;
}

interface FingerShape {
  id: FingerId;
  x: number;
  y: number;
  w: number;
  h: number;
  rotate?: number;
  label: string;
}

const LEFT_FINGERS: FingerShape[] = [
  { id: 'left-pinky', x: 18, y: 38, w: 18, h: 48, rotate: -6, label: 'P' },
  { id: 'left-ring', x: 42, y: 20, w: 20, h: 64, rotate: -2, label: 'R' },
  { id: 'left-middle', x: 67, y: 12, w: 21, h: 72, rotate: 0, label: 'M' },
  { id: 'left-index', x: 93, y: 22, w: 20, h: 62, rotate: 3, label: 'I' },
];

const RIGHT_FINGERS: FingerShape[] = [
  { id: 'right-index', x: 27, y: 22, w: 20, h: 62, rotate: -3, label: 'I' },
  { id: 'right-middle', x: 52, y: 12, w: 21, h: 72, rotate: 0, label: 'M' },
  { id: 'right-ring', x: 78, y: 20, w: 20, h: 64, rotate: 2, label: 'R' },
  { id: 'right-pinky', x: 104, y: 38, w: 18, h: 48, rotate: 6, label: 'P' },
];

export function HandGuide({ targetKey, lang }: HandGuideProps) {
  const activeFingers = new Set<FingerId>();
  if (targetKey) {
    activeFingers.add(targetKey.finger);
    if (targetKey.shiftCode === 'ShiftLeft') activeFingers.add('left-pinky');
    if (targetKey.shiftCode === 'ShiftRight') activeFingers.add('right-pinky');
  }

  const renderFinger = (f: FingerShape) => {
    const isActive = activeFingers.has(f.id);
    const info = FINGER_INFO[f.id];
    const cx = f.x + f.w / 2;
    const cy = f.y + f.h;
    return (
      <g
        key={f.id}
        transform={f.rotate ? `rotate(${f.rotate} ${cx} ${cy})` : undefined}
        className="transition-all duration-150"
      >
        <rect
          x={f.x}
          y={f.y}
          width={f.w}
          height={f.h}
          rx={f.w / 2}
          fill={isActive ? info.accentHex : 'currentColor'}
          className={
            isActive
              ? 'opacity-100'
              : 'text-slate-200 dark:text-slate-700/80'
          }
          stroke={isActive ? info.accentHex : 'rgba(100,116,139,0.35)'}
          strokeWidth={isActive ? 2 : 1.25}
        />
        {isActive && (
          <circle
            cx={f.x + f.w / 2}
            cy={f.y + 10}
            r={3}
            fill="rgba(255,255,255,0.85)"
          />
        )}
      </g>
    );
  };

  const thumbActive = activeFingers.has('thumb');

  return (
    <div className="flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-10">
      {/* Left Hand */}
      <div className="flex flex-col items-center">
        <svg
          width="156"
          height="118"
          viewBox="0 0 156 122"
          role="img"
          aria-label={lang === 'hi' ? 'Left hand finger guide' : 'Left hand finger guide'}
          className="overflow-visible"
        >
          {LEFT_FINGERS.map(renderFinger)}
          {/* Left Thumb */}
          <rect
            x="118"
            y="62"
            width="20"
            height="42"
            rx="10"
            transform="rotate(30 128 83)"
            fill={thumbActive ? FINGER_INFO.thumb.accentHex : 'currentColor'}
            className={
              thumbActive ? 'opacity-100' : 'text-slate-200 dark:text-slate-700/80'
            }
            stroke={thumbActive ? FINGER_INFO.thumb.accentHex : 'rgba(100,116,139,0.35)'}
            strokeWidth={thumbActive ? 2 : 1.25}
          />
          {/* Palm */}
          <path
            d="M 24 78 Q 24 114 68 114 L 84 114 Q 114 114 114 82 L 114 72 L 24 72 Z"
            fill="currentColor"
            className="text-slate-100 dark:text-slate-800/90"
            stroke="rgba(100,116,139,0.3)"
            strokeWidth="1.25"
          />
        </svg>
        <span className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
          {lang === 'hi' ? 'Left Hand (A S D F)' : 'Left Hand · A S D F'}
        </span>
      </div>

      {/* Center Active Finger Readout */}
      <div className="hidden min-w-[160px] flex-col items-center text-center md:flex">
        {targetKey ? (
          <>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {lang === 'hi' ? 'Agli Key' : 'Next Key'}
            </span>
            <span className="mt-1 flex h-11 min-w-[44px] items-center justify-center rounded-lg border border-blue-200 bg-blue-50 px-3 font-mono text-xl font-bold text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
              {targetKey.displayChar}
            </span>
            <span className="mt-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
              {lang === 'hi'
                ? FINGER_INFO[targetKey.finger].nameHi.split('(')[0].trim()
                : FINGER_INFO[targetKey.finger].nameEn}
            </span>
            {targetKey.requiresShift && targetKey.shiftCode && (
              <span className="mt-0.5 text-[11px] font-medium text-blue-600 dark:text-blue-400">
                + {targetKey.shiftCode === 'ShiftLeft' ? 'Left Shift' : 'Right Shift'}
              </span>
            )}
          </>
        ) : (
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'hi' ? 'Lesson poora hua' : 'Ready for next drill'}
          </span>
        )}
      </div>

      {/* Right Hand */}
      <div className="flex flex-col items-center">
        <svg
          width="156"
          height="118"
          viewBox="0 0 140 122"
          role="img"
          aria-label="Right hand finger guide"
          className="overflow-visible"
        >
          {/* Right Thumb */}
          <rect
            x="2"
            y="62"
            width="20"
            height="42"
            rx="10"
            transform="rotate(-30 12 83)"
            fill={thumbActive ? FINGER_INFO.thumb.accentHex : 'currentColor'}
            className={
              thumbActive ? 'opacity-100' : 'text-slate-200 dark:text-slate-700/80'
            }
            stroke={thumbActive ? FINGER_INFO.thumb.accentHex : 'rgba(100,116,139,0.35)'}
            strokeWidth={thumbActive ? 2 : 1.25}
          />
          {RIGHT_FINGERS.map(renderFinger)}
          {/* Palm */}
          <path
            d="M 26 78 Q 26 114 68 114 L 84 114 Q 116 114 116 82 L 116 72 L 26 72 Z"
            fill="currentColor"
            className="text-slate-100 dark:text-slate-800/90"
            stroke="rgba(100,116,139,0.3)"
            strokeWidth="1.25"
          />
        </svg>
        <span className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
          {lang === 'hi' ? 'Right Hand (J K L ;)' : 'Right Hand · J K L ;'}
        </span>
      </div>
    </div>
  );
}
