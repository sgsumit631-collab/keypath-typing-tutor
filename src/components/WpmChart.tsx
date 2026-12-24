import type { WpmSample } from '../types';

interface WpmChartProps {
  samples: WpmSample[];
  height?: number;
}

export function WpmChart({ samples, height = 180 }: WpmChartProps) {
  if (samples.length < 2) {
    return (
      <div className="flex h-[150px] items-center justify-center rounded-lg border border-dashed border-slate-200 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        Type for a few seconds to generate your live speed curve.
      </div>
    );
  }

  const width = 640;
  const padL = 38;
  const padR = 16;
  const padT = 18;
  const padB = 28;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const maxSec = Math.max(samples[samples.length - 1].second, 1);
  const maxVal = Math.max(
    40,
    ...samples.map((s) => Math.max(s.wpm, s.rawWpm))
  );
  const yMax = Math.ceil(maxVal / 10) * 10;

  const xOf = (sec: number) => padL + (sec / maxSec) * innerW;
  const yOf = (val: number) => padT + innerH - (val / yMax) * innerH;

  const netLine = samples
    .map((s, i) => `${i === 0 ? 'M' : 'L'} ${xOf(s.second).toFixed(1)} ${yOf(s.wpm).toFixed(1)}`)
    .join(' ');
  const rawLine = samples
    .map((s, i) => `${i === 0 ? 'M' : 'L'} ${xOf(s.second).toFixed(1)} ${yOf(s.rawWpm).toFixed(1)}`)
    .join(' ');
  const areaPath = `${netLine} L ${xOf(samples[samples.length - 1].second).toFixed(1)} ${(padT + innerH).toFixed(1)} L ${xOf(samples[0].second).toFixed(1)} ${(padT + innerH).toFixed(1)} Z`;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(yMax * t));
  const xTickCount = Math.min(6, samples.length);
  const xStep = Math.max(1, Math.round(maxSec / xTickCount));
  const xTicks: number[] = [];
  for (let s = 0; s <= maxSec; s += xStep) xTicks.push(s);
  if (xTicks[xTicks.length - 1] !== maxSec) xTicks.push(maxSec);

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label="Words per minute over time chart"
      >
        <defs>
          <linearGradient id="wpmAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2563eb" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
          </linearGradient>
        </defs>

        {yTicks.map((val) => {
          const y = yOf(val);
          return (
            <g key={val}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke="currentColor"
                strokeWidth="1"
                className="text-slate-200/80 dark:text-slate-800"
              />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-400 font-mono text-[10px] tabular-nums dark:fill-slate-500"
              >
                {val}
              </text>
            </g>
          );
        })}

        {xTicks.map((sec) => (
          <text
            key={sec}
            x={xOf(sec)}
            y={height - 8}
            textAnchor="middle"
            className="fill-slate-400 font-mono text-[10px] tabular-nums dark:fill-slate-500"
          >
            {sec}s
          </text>
        ))}

        {/* Raw WPM dashed line */}
        <path
          d={rawLine}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="4 4"
          className="text-slate-400 dark:text-slate-500"
        />

        {/* Net WPM area + line */}
        <path d={areaPath} fill="url(#wpmAreaGrad)" />
        <path
          d={netLine}
          fill="none"
          stroke="#2563eb"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Error markers */}
        {samples
          .filter((s) => s.errors > 0)
          .map((s) => (
            <circle
              key={`err-${s.second}`}
              cx={xOf(s.second)}
              cy={yOf(s.wpm)}
              r="3.5"
              fill="#dc2626"
              stroke="#ffffff"
              strokeWidth="1.5"
            />
          ))}
      </svg>

      <div className="mt-2 flex flex-wrap items-center gap-5 text-xs text-slate-500 dark:text-slate-400">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-[2.5px] w-4 rounded-full bg-blue-600" />
          Net WPM
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-[2px] w-4 border-t-2 border-dashed border-slate-400" />
          Raw WPM
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-rose-600" />
          Error moment
        </span>
      </div>
    </div>
  );
}
