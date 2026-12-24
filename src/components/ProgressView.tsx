import { useMemo, useState } from 'react';
import { ArrowRight, Lock, Trash2 } from 'lucide-react';
import { LESSONS } from '../data/lessons';
import type { KeyStat, PersistedData } from '../types';
import { formatDurationCompact } from '../utils/storage';
import { VirtualKeyboard } from './VirtualKeyboard';

interface ProgressViewProps {
  data: PersistedData;
  isPro: boolean;
  onPracticeWeakKeys: (weakKeys: string[]) => void;
  onOpenPricing: () => void;
  onStartFirstLesson: () => void;
  onResetAll: () => void;
}

export function ProgressView({
  data,
  isPro,
  onPracticeWeakKeys,
  onOpenPricing,
  onStartFirstLesson,
  onResetAll,
}: ProgressViewProps) {
  const [selectedKey, setSelectedKey] = useState<{ label: string; stat: KeyStat | null } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const isHi = data.settings.lang === 'hi';

  const summary = useMemo(() => {
    const { sessions, lessonProgress } = data;
    const bestWpm = sessions.reduce((m, s) => Math.max(m, s.wpm), 0);
    const avgWpm =
      sessions.length > 0
        ? Math.round(sessions.reduce((sum, s) => sum + s.wpm, 0) / sessions.length)
        : 0;
    const avgAcc =
      sessions.length > 0
        ? Math.round(sessions.reduce((sum, s) => sum + s.accuracy, 0) / sessions.length)
        : 0;
    const completedLessons = LESSONS.filter(
      (l) => (lessonProgress[l.id]?.completions ?? 0) > 0
    ).length;
    return { bestWpm, avgWpm, avgAcc, completedLessons };
  }, [data]);

  const weakKeysList = useMemo(() => {
    return Object.entries(data.keyStats)
      .filter(([k, s]) => k !== 'Space' && s.hits + s.misses >= 2)
      .map(([k, s]) => {
        const total = s.hits + s.misses;
        const acc = Math.round((s.hits / total) * 100);
        return { key: k, hits: s.hits, misses: s.misses, total, acc };
      })
      .sort((a, b) => a.acc - b.acc || b.misses - a.misses)
      .slice(0, 6);
  }, [data.keyStats]);

  const recentTrend = useMemo(() => {
    return [...data.sessions].slice(0, 14).reverse();
  }, [data.sessions]);

  return (
    <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-7 px-4 py-6 sm:px-6 lg:py-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-slate-200/80 pb-5 sm:flex-row sm:items-end sm:justify-between dark:border-slate-800/80">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {isHi ? 'Aapke device par saved local history' : 'Saved locally in this browser'}
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            {isHi ? 'Your Typing Progress' : 'Progress & Accuracy'}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {isHi
              ? 'Apni speed growth dekho aur sabse kamzor keys par target practice karo.'
              : 'Track speed over time, inspect accuracy on every key, and drill your weakest spots.'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              disabled={data.sessions.length === 0 && summary.completedLessons === 0}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 whitespace-nowrap transition-colors hover:border-rose-200 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-800 dark:bg-[#161b22] dark:text-slate-400 dark:hover:text-rose-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {isHi ? 'Reset Data' : 'Reset Progress'}
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-rose-600 dark:text-rose-400">
                {isHi ? 'Pakka delete karein?' : 'Clear all history?'}
              </span>
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setConfirmReset(false);
                  setSelectedKey(null);
                }}
                className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700"
              >
                {isHi ? 'Yes, Reset' : 'Confirm'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 gap-x-6 gap-y-5 border-b border-slate-200/80 pb-6 sm:grid-cols-3 lg:grid-cols-6 dark:border-slate-800/80">
        <div>
          <span className="block text-xs text-slate-500 dark:text-slate-400">Best WPM</span>
          <span className="mt-1 block font-mono text-3xl font-semibold text-blue-600 tabular-nums dark:text-blue-400">
            {summary.bestWpm}
          </span>
        </div>
        <div>
          <span className="block text-xs text-slate-500 dark:text-slate-400">Avg WPM</span>
          <span className="mt-1 block font-mono text-3xl font-semibold text-slate-900 tabular-nums dark:text-slate-100">
            {summary.avgWpm}
          </span>
        </div>
        <div>
          <span className="block text-xs text-slate-500 dark:text-slate-400">Avg Accuracy</span>
          <span className="mt-1 block font-mono text-3xl font-semibold text-slate-900 tabular-nums dark:text-slate-100">
            {summary.avgAcc}%
          </span>
        </div>
        <div>
          <span className="block text-xs text-slate-500 dark:text-slate-400">Lessons Done</span>
          <span className="mt-1 block font-mono text-3xl font-semibold text-slate-900 tabular-nums dark:text-slate-100">
            {summary.completedLessons}
            <span className="text-sm font-normal text-slate-400">/{LESSONS.length}</span>
          </span>
        </div>
        <div>
          <span className="block text-xs text-slate-500 dark:text-slate-400">Practice Time</span>
          <span className="mt-1 block font-mono text-3xl font-semibold text-slate-900 tabular-nums dark:text-slate-100">
            {formatDurationCompact(data.totalPracticeSeconds)}
          </span>
        </div>
        <div>
          <span className="block text-xs text-slate-500 dark:text-slate-400">Daily Streak</span>
          <span className="mt-1 block font-mono text-3xl font-semibold text-slate-900 tabular-nums dark:text-slate-100">
            {data.streakDays}
            <span className="ml-1 text-sm font-normal text-slate-400">d</span>
          </span>
        </div>
      </div>

      {data.sessions.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-slate-700 dark:bg-[#161b22]">
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
            {isHi ? 'Abhi koi session record nahi hai' : 'No practice sessions recorded yet'}
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
            {isHi
              ? 'Pehla lesson complete karo ya speed test do — aapki key accuracy heatmap aur WPM graph yahan dikhenge.'
              : 'Complete a lesson or take a quick speed test to unlock your key accuracy heatmap and WPM trend.'}
          </p>
          <button
            type="button"
            onClick={onStartFirstLesson}
            className="mt-5 flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
          >
            {isHi ? 'Start Lesson 1' : 'Start First Lesson'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <>
          {/* Key Accuracy Heatmap */}
          <section className="flex flex-col gap-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
                  {isHi ? 'Key Accuracy Heatmap' : 'Key Accuracy Heatmap'}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {isHi
                    ? 'Kisi bhi key par click karke uski accuracy dekho.'
                    : 'Click any key to inspect total hits and misses.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-3 w-3 rounded border border-emerald-400 bg-emerald-100 dark:bg-emerald-950" />
                  96–100% Strong
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-3 w-3 rounded border border-amber-400 bg-amber-100 dark:bg-amber-950" />
                  88–95% Improving
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-3 w-3 rounded border border-rose-400 bg-rose-100 dark:bg-rose-950" />
                  &lt;88% Needs Work
                </span>
              </div>
            </div>

            <VirtualKeyboard
              mode="heatmap"
              keyStats={data.keyStats}
              selectedHeatmapKey={selectedKey?.label ?? null}
              onSelectKey={(label, stat) => setSelectedKey({ label, stat })}
            />

            <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-[#161b22]">
              <div className="text-sm text-slate-700 dark:text-slate-300">
                {selectedKey ? (
                  selectedKey.stat && selectedKey.stat.hits + selectedKey.stat.misses > 0 ? (
                    <span className="tabular-nums">
                      Key{' '}
                      <strong className="font-mono text-slate-900 dark:text-white">
                        {selectedKey.label === 'Space' ? 'Space' : selectedKey.label.toUpperCase()}
                      </strong>
                      : {Math.round((selectedKey.stat.hits / (selectedKey.stat.hits + selectedKey.stat.misses)) * 100)}% accuracy
                      <span aria-hidden="true"> · </span>
                      {selectedKey.stat.hits} correct
                      <span aria-hidden="true"> · </span>
                      {selectedKey.stat.misses} missed
                    </span>
                  ) : (
                    <span>
                      Key{' '}
                      <strong className="font-mono text-slate-900 dark:text-white">
                        {selectedKey.label === 'Space' ? 'Space' : selectedKey.label.toUpperCase()}
                      </strong>{' '}
                      has not been practiced yet.
                    </span>
                  )
                ) : weakKeysList.length > 0 ? (
                  <span className="tabular-nums">
                    {isHi ? 'Sabse kamzor keys:' : 'Weakest keys:'}{' '}
                    {weakKeysList
                      .slice(0, 4)
                      .map((item) => `${item.key.toUpperCase()} (${item.acc}%)`)
                      .join(' · ')}
                  </span>
                ) : (
                  <span>
                    {isHi
                      ? 'Abhi tak saari keys achhi lag rahi hain!'
                      : 'Keep practicing more lessons to surface weak key insights.'}
                  </span>
                )}
              </div>

              {weakKeysList.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    isPro
                      ? onPracticeWeakKeys(weakKeysList.map((w) => w.key))
                      : onOpenPricing()
                  }
                  className="flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white whitespace-nowrap transition-colors hover:bg-blue-700 shrink-0"
                >
                  {!isPro && <Lock className="h-3.5 w-3.5" />}
                  {isPro
                    ? isHi
                      ? 'Practice Weak Keys'
                      : 'Practice Weak Keys'
                    : isHi
                    ? 'Unlock Weak Keys Drill (₹300)'
                    : 'Unlock with Pro (₹300/mo)'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </section>

          {/* Recent Speed Trend SVG Bar Chart */}
          {recentTrend.length >= 2 && (
            <section className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#161b22]">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                {isHi ? 'Recent Sessions WPM' : 'Recent Sessions Speed'}
              </h2>
              <div className="flex h-[150px] items-end gap-2 pt-4">
                {(() => {
                  const maxW = Math.max(30, ...recentTrend.map((s) => s.wpm));
                  return recentTrend.map((s, idx) => {
                    const hPct = Math.max(8, Math.round((s.wpm / maxW) * 100));
                    return (
                      <div
                        key={s.id}
                        className="group flex flex-1 flex-col items-center justify-end gap-1.5 h-full"
                        title={`${s.label}: ${s.wpm} WPM · ${s.accuracy}%`}
                      >
                        <span className="font-mono text-[10px] text-slate-500 tabular-nums dark:text-slate-400">
                          {s.wpm}
                        </span>
                        <div
                          className="w-full max-w-[38px] rounded-t-md bg-blue-600/85 transition-colors group-hover:bg-blue-600 dark:bg-blue-500/80 dark:group-hover:bg-blue-400"
                          style={{ height: `${hPct}%` }}
                        />
                        <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                          #{idx + 1}
                        </span>
                      </div>
                    );
                  });
                })()}
              </div>
            </section>
          )}

          {/* Session History Table */}
          <section className="flex flex-col gap-3">
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
              {isHi ? 'Recent Practice History' : 'Session History'}
            </h2>
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#161b22]">
              <table className="w-full min-w-[580px] text-left text-sm">
                <thead className="border-b border-slate-200 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Activity</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3 text-right">WPM</th>
                    <th className="px-4 py-3 text-right">Accuracy</th>
                    <th className="px-4 py-3 text-right">Errors</th>
                    <th className="px-4 py-3 text-right">Duration</th>
                    <th className="px-4 py-3 text-right">When</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {data.sessions.slice(0, 15).map((s) => (
                    <tr
                      key={s.id}
                      className="text-slate-700 transition-colors hover:bg-slate-50/70 dark:text-slate-300 dark:hover:bg-slate-800/35"
                    >
                      <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                        {s.label}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                        {s.mode === 'lesson'
                          ? 'Lesson'
                          : s.mode === 'speedtest'
                          ? 'Speed Test'
                          : s.mode === 'race'
                          ? 'Car Race'
                          : 'Weak Keys'}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                        {s.wpm}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums">
                        {s.accuracy}%
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums">
                        {s.errors}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        {formatDurationCompact(s.durationSeconds)}
                      </td>
                      <td className="px-4 py-3 text-right text-xs text-slate-500 tabular-nums dark:text-slate-400">
                        {new Date(s.timestamp).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
