import { useState } from 'react';
import { Check, Lock, Play, Star } from 'lucide-react';
import { LESSONS, STAGE_META } from '../data/lessons';
import type { GuideLang, LessonProgress, LessonStage, TypingLesson } from '../types';

interface LessonsViewProps {
  lessonProgress: Record<string, LessonProgress>;
  activeLessonId: string;
  lang: GuideLang;
  isPro: boolean;
  onSelectLesson: (lesson: TypingLesson) => void;
  onOpenPricing: () => void;
  onToggleLang: (lang: GuideLang) => void;
}

const STAGE_ORDER: LessonStage[] = [
  'home-row',
  'top-row',
  'bottom-row',
  'symbols',
  'real-world',
];

export function LessonsView({
  lessonProgress,
  activeLessonId,
  lang,
  isPro,
  onSelectLesson,
  onOpenPricing,
  onToggleLang,
}: LessonsViewProps) {
  const [selectedStage, setSelectedStage] = useState<'all' | LessonStage>('all');
  const isHi = lang === 'hi';

  const completedCount = LESSONS.filter(
    (l) => (lessonProgress[l.id]?.completions ?? 0) > 0
  ).length;

  const visibleStages =
    selectedStage === 'all' ? STAGE_ORDER : [selectedStage];

  return (
    <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-6 px-4 py-6 sm:px-6 lg:py-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-slate-200/80 pb-5 sm:flex-row sm:items-end sm:justify-between dark:border-slate-800/80">
        <div>
          <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {completedCount} / {LESSONS.length} {isHi ? 'lessons complete' : 'lessons completed'}
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            {isHi ? 'Typing Lessons Curriculum' : 'Typing Curriculum'}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            {isHi
              ? 'Bilkul zero se shuru karo: pehle home row par ungliyan set karo, fir dheere-dhe poora keyboard aur speed mastery.'
              : 'Follow the structured path from the home row anchor keys to full-alphabet fluency, symbols, Hinglish, and real-world speed drills.'}
          </p>
        </div>

        <div
          className="flex w-fit items-center rounded-lg border border-slate-200 bg-white p-0.5 shrink-0 dark:border-slate-800 dark:bg-[#161b22]"
          role="group"
          aria-label="Guide language"
        >
          <button
            type="button"
            onClick={() => onToggleLang('en')}
            className={[
              'rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors',
              lang === 'en'
                ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100',
            ].join(' ')}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => onToggleLang('hi')}
            className={[
              'rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors',
              lang === 'hi'
                ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100',
            ].join(' ')}
          >
            Hinglish
          </button>
        </div>
      </div>

      {/* Posture Quick Reminder */}
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-3 dark:border-slate-800 dark:bg-[#161b22]">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {isHi ? '01. Home Row Posture' : '01. Home Row Posture'}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {isHi
              ? 'Left fingers A S D F par aur right fingers J K L ; par rakho. F aur J par bane bumps feel karo.'
              : 'Rest left fingers on A S D F and right fingers on J K L ;. Use the raised bumps on F and J as your anchors.'}
          </p>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {isHi ? '02. Screen Par Dekho' : '02. Eyes on the Screen'}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {isHi
              ? 'Keyboard dekhne se speed rukti hai. On-screen keyboard aur hand guide ko dekho.'
              : 'Avoid looking down at the physical keys. Rely on the on-screen keyboard and finger guide to build true touch typing.'}
          </p>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {isHi ? '03. Pehle Accuracy' : '03. Accuracy Before Speed'}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {isHi
              ? 'Pehle 95% accuracy ka target rakho. Sahi ungli se dabane ki aadat banegi to speed apne aap badhegi.'
              : 'Aim for 95% accuracy first. Smooth, mistake-free keystrokes naturally turn into effortless high WPM.'}
          </p>
        </div>
      </div>

      {/* Stage Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 w-fit dark:border-slate-800 dark:bg-[#161b22]">
        <button
          type="button"
          onClick={() => setSelectedStage('all')}
          className={[
            'rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors',
            selectedStage === 'all'
              ? 'bg-blue-600 text-white'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100',
          ].join(' ')}
        >
          {isHi ? 'All Stages' : 'All Stages'}
        </button>
        {STAGE_ORDER.map((stage) => (
          <button
            key={stage}
            type="button"
            onClick={() => setSelectedStage(stage)}
            className={[
              'rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors',
              selectedStage === stage
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100',
            ].join(' ')}
          >
            {isHi
              ? STAGE_META[stage].labelHi.replace(/^Stage \d+: /, '')
              : STAGE_META[stage].labelEn.replace(/^Stage \d+: /, '')}
          </button>
        ))}
      </div>

      {/* Lesson Groups */}
      <div className="flex flex-col gap-8">
        {visibleStages.map((stage) => {
          const meta = STAGE_META[stage];
          const stageLessons = LESSONS.filter((l) => l.stage === stage);
          const stageCompleted = stageLessons.filter(
            (l) => (lessonProgress[l.id]?.completions ?? 0) > 0
          ).length;

          return (
            <section key={stage} className="flex flex-col gap-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
                    {isHi ? meta.labelHi : meta.labelEn}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {isHi ? meta.subtitleHi : meta.subtitleEn}
                  </p>
                </div>
                <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                  {stageCompleted} / {stageLessons.length} done
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {stageLessons.map((lesson) => {
                  const prog = lessonProgress[lesson.id];
                  const isDone = (prog?.completions ?? 0) > 0;
                  const isCurrent = activeLessonId === lesson.id;
                  const isLocked = !isPro && lesson.stage !== 'home-row';

                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => (isLocked ? onOpenPricing() : onSelectLesson(lesson))}
                      className={[
                        'group flex h-full flex-col justify-between rounded-xl border p-4 text-left transition-colors duration-150',
                        isLocked
                          ? 'border-slate-200 bg-slate-50/80 hover:border-blue-300 dark:border-slate-800/80 dark:bg-[#121720] dark:hover:border-blue-700'
                          : isCurrent
                          ? 'border-blue-500 bg-blue-50/40 dark:border-blue-500/70 dark:bg-blue-950/20'
                          : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-[#161b22] dark:hover:border-slate-700',
                      ].join(' ')}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                            {isHi ? 'Lesson' : 'Lesson'} {lesson.order}
                            <span aria-hidden="true"> · </span>
                            {lesson.targetWpm} WPM
                          </span>

                          {isLocked ? (
                            <span className="flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400">
                              <Lock className="h-3 w-3" />
                              Pro
                            </span>
                          ) : isDone ? (
                            <span className="flex items-center gap-0.5">
                              {[1, 2, 3].map((n) => (
                                <Star
                                  key={n}
                                  className={[
                                    'h-3.5 w-3.5',
                                    n <= (prog?.stars ?? 0)
                                      ? 'fill-amber-400 text-amber-500'
                                      : 'text-slate-300 dark:text-slate-700',
                                  ].join(' ')}
                                />
                              ))}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400 dark:text-slate-500">
                              {isHi ? 'Free' : 'Free'}
                            </span>
                          )}
                        </div>

                        <h3 className="mt-2 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                          {isHi ? lesson.titleHi : lesson.title}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          {isHi ? lesson.descriptionHi : lesson.description}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-slate-800/80">
                        <span className="font-mono text-slate-500 truncate max-w-[65%] dark:text-slate-400">
                          Keys: {lesson.targetKeys.slice(0, 6).join(' ')}
                          {lesson.targetKeys.length > 6 ? ' …' : ''}
                        </span>
                        <span className="flex items-center gap-1 font-medium text-blue-600 whitespace-nowrap dark:text-blue-400">
                          {isDone ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span className="tabular-nums">{prog?.bestWpm} WPM</span>
                            </>
                          ) : (
                            <>
                              <Play className="h-3 w-3" />
                              {isHi ? 'Start' : 'Practice'}
                            </>
                          )}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
