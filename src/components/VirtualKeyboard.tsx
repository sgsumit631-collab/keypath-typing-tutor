import { FINGER_INFO, KEYBOARD_ROWS, type KeyDefinition, type TargetKeyInfo } from '../data/keyboardLayout';
import type { KeyStat } from '../types';

interface VirtualKeyboardProps {
  targetKey?: TargetKeyInfo | null;
  pressedCodes?: Set<string>;
  lastMistakeCode?: string | null;
  showKeyColors?: boolean;
  mode?: 'practice' | 'heatmap';
  keyStats?: Record<string, KeyStat>;
  onSelectKey?: (keyLabel: string, stat: KeyStat | null) => void;
  selectedHeatmapKey?: string | null;
}

function getHeatmapClasses(stat: KeyStat | undefined): string {
  if (!stat || stat.hits + stat.misses === 0) {
    return 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700/80 text-slate-400 dark:text-slate-500';
  }
  const total = stat.hits + stat.misses;
  const acc = (stat.hits / total) * 100;
  if (acc >= 96) {
    return 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200';
  }
  if (acc >= 88) {
    return 'bg-amber-50 dark:bg-amber-950/45 border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200';
  }
  return 'bg-rose-50 dark:bg-rose-950/50 border-rose-400 dark:border-rose-700 text-rose-900 dark:text-rose-200';
}

export function VirtualKeyboard({
  targetKey = null,
  pressedCodes,
  lastMistakeCode = null,
  showKeyColors = true,
  mode = 'practice',
  keyStats,
  onSelectKey,
  selectedHeatmapKey = null,
}: VirtualKeyboardProps) {
  const renderKey = (def: KeyDefinition) => {
    const isPressed = pressedCodes?.has(def.code) ?? false;
    const isTarget =
      mode === 'practice' &&
      targetKey !== null &&
      (targetKey.code === def.code || targetKey.shiftCode === def.code);
    const isMistake = mode === 'practice' && lastMistakeCode === def.code;
    const fingerStyle = FINGER_INFO[def.finger];

    const statKey = def.code === 'Space' ? 'Space' : def.label.toLowerCase();
    const stat = mode === 'heatmap' && keyStats ? keyStats[statKey] : undefined;
    const statTotal = stat ? stat.hits + stat.misses : 0;
    const statAcc = statTotal > 0 ? Math.round((stat!.hits / statTotal) * 100) : null;
    const isSelectedHeatmap =
      mode === 'heatmap' && selectedHeatmapKey === statKey && !def.isSpecial;

    let keyClasses =
      'bg-white dark:bg-[#1e2530] border-slate-300/90 dark:border-slate-700 text-slate-800 dark:text-slate-100';

    if (mode === 'heatmap') {
      if (def.isSpecial && def.code !== 'Space') {
        keyClasses =
          'bg-slate-100/70 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600';
      } else {
        keyClasses = getHeatmapClasses(stat);
      }
    } else if (isMistake) {
      keyClasses =
        'bg-rose-600 dark:bg-rose-600 border-rose-700 text-white shadow-none';
    } else if (isTarget) {
      keyClasses = `${fingerStyle.activeKeyClass} ring-2 ring-offset-1 ring-blue-500/70 dark:ring-offset-[#161b22] shadow-sm`;
    } else if (showKeyColors && !def.isSpecial) {
      keyClasses = `${fingerStyle.keyBgClass} text-slate-800 dark:text-slate-100`;
    } else if (showKeyColors && def.code === 'Space') {
      keyClasses = `${fingerStyle.keyBgClass} text-slate-600 dark:text-slate-300`;
    } else if (def.isSpecial) {
      keyClasses =
        'bg-slate-100 dark:bg-[#161c25] border-slate-300/80 dark:border-slate-700/80 text-slate-500 dark:text-slate-400';
    }

    const flexGrow = def.width ?? 1;

    const handleClick = () => {
      if (mode === 'heatmap' && onSelectKey && (!def.isSpecial || def.code === 'Space')) {
        onSelectKey(statKey, stat ?? null);
      }
    };

    return (
      <div
        key={def.code}
        role={mode === 'heatmap' && (!def.isSpecial || def.code === 'Space') ? 'button' : undefined}
        tabIndex={mode === 'heatmap' && (!def.isSpecial || def.code === 'Space') ? 0 : undefined}
        onClick={handleClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleClick();
          }
        }}
        style={{ flex: `${flexGrow} 1 0%` }}
        className={[
          'relative flex h-10 sm:h-11 md:h-12 select-none flex-col justify-center rounded-lg border px-1.5 transition-all duration-100',
          'border-b-[3px]',
          isPressed ? 'translate-y-[2px] border-b-[1px]' : '',
          isSelectedHeatmap ? 'ring-2 ring-blue-600 dark:ring-blue-400' : '',
          mode === 'heatmap' && (!def.isSpecial || def.code === 'Space')
            ? 'cursor-pointer hover:brightness-95 dark:hover:brightness-110'
            : '',
          def.align === 'left'
            ? 'items-start pl-2.5'
            : def.align === 'right'
            ? 'items-end pr-2.5'
            : 'items-center',
          keyClasses,
        ].join(' ')}
      >
        {!def.isSpecial && def.shiftLabel && mode === 'practice' && (
          <span
            className={[
              'absolute left-1.5 top-0.5 font-mono text-[9px] leading-none sm:text-[10px]',
              isTarget && targetKey?.requiresShift
                ? 'font-bold text-white'
                : isTarget
                ? 'text-white/75'
                : 'text-slate-400 dark:text-slate-500',
            ].join(' ')}
          >
            {def.shiftLabel === def.label.toUpperCase() ? '' : def.shiftLabel}
          </span>
        )}

        <span
          className={[
            'font-mono leading-none',
            def.isSpecial
              ? 'text-[10px] font-medium sm:text-[11px]'
              : 'text-xs font-semibold uppercase sm:text-sm',
          ].join(' ')}
        >
          {def.label}
        </span>

        {mode === 'heatmap' && statAcc !== null && (
          <span className="mt-0.5 font-mono text-[9px] font-medium tabular-nums opacity-85 sm:text-[10px]">
            {statAcc}%
          </span>
        )}

        {/* Tactile raised homing bumps on F and J keys */}
        {def.isHomeBump && (
          <span
            aria-hidden="true"
            className={[
              'absolute bottom-1.5 left-1/2 h-[2px] w-3 -translate-x-1/2 rounded-full',
              isTarget ? 'bg-white' : 'bg-slate-400 dark:bg-slate-500',
            ].join(' ')}
          />
        )}
      </div>
    );
  };

  return (
    <div
      className="w-full overflow-x-auto rounded-xl border border-slate-200/90 bg-slate-100/90 p-2 sm:p-3 dark:border-slate-800 dark:bg-[#121720]"
      aria-label={mode === 'heatmap' ? 'Key accuracy heatmap' : 'On-screen keyboard'}
    >
      <div className="flex min-w-[600px] flex-col gap-1.5 sm:gap-2">
        {KEYBOARD_ROWS.map((row, rowIdx) => (
          <div key={rowIdx} className="flex w-full gap-1.5 sm:gap-2">
            {row.map(renderKey)}
          </div>
        ))}
      </div>
    </div>
  );
}
