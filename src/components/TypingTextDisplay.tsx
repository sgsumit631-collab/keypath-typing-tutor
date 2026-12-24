import { useEffect, useMemo, useRef } from 'react';

interface TypingTextDisplayProps {
  text: string;
  typed: string;
  isCompleted: boolean;
  onFocusRequest?: () => void;
  compact?: boolean;
}

export function TypingTextDisplay({
  text,
  typed,
  isCompleted,
  onFocusRequest,
  compact = false,
}: TypingTextDisplayProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const caretRef = useRef<HTMLSpanElement>(null);

  // Split text into word tokens while keeping exact global character index for each char
  const tokens = useMemo(() => {
    const out: Array<{ startIdx: number; chars: string[]; isSpace: boolean }> = [];
    let i = 0;
    while (i < text.length) {
      if (text[i] === ' ') {
        out.push({ startIdx: i, chars: [' '], isSpace: true });
        i += 1;
      } else {
        const start = i;
        const chars: string[] = [];
        while (i < text.length && text[i] !== ' ') {
          chars.push(text[i]);
          i += 1;
        }
        out.push({ startIdx: start, chars, isSpace: false });
      }
    }
    return out;
  }, [text]);

  useEffect(() => {
    const container = containerRef.current;
    const caret = caretRef.current;
    if (!container || !caret) return;
    const containerRect = container.getBoundingClientRect();
    const caretRect = caret.getBoundingClientRect();
    const topOffset = caretRect.top - containerRect.top + container.scrollTop;
    const targetScroll = Math.max(0, topOffset - container.clientHeight * 0.35);
    container.scrollTo({ top: targetScroll, behavior: 'smooth' });
  }, [typed.length]);

  const renderChar = (ch: string, idx: number) => {
    const isTyped = idx < typed.length;
    const isCurrent = !isCompleted && idx === typed.length;
    const isCorrect = isTyped && typed[idx] === ch;
    const isWrong = isTyped && typed[idx] !== ch;
    const display = ch === ' ' ? '\u00A0' : ch;

    return (
      <span
        key={idx}
        ref={isCurrent ? caretRef : undefined}
        className={[
          'relative inline-block rounded-[3px] transition-colors duration-75',
          ch === ' ' ? 'min-w-[0.55em]' : '',
          isCurrent
            ? 'bg-blue-600/15 text-blue-900 dark:bg-blue-500/25 dark:text-blue-200'
            : '',
          isCorrect
            ? 'text-slate-900 dark:text-slate-100'
            : '',
          isWrong
            ? 'bg-rose-100 text-rose-700 underline decoration-rose-500 decoration-wavy underline-offset-4 dark:bg-rose-950/70 dark:text-rose-300'
            : '',
          !isTyped && !isCurrent
            ? 'text-slate-400 dark:text-slate-500'
            : '',
        ].join(' ')}
      >
        {isCurrent && (
          <span
            aria-hidden="true"
            className="animate-caret absolute inset-x-0 bottom-0 h-[2.5px] rounded-full bg-blue-600 dark:bg-blue-400"
          />
        )}
        {display}
      </span>
    );
  };

  return (
    <div
      ref={containerRef}
      onClick={onFocusRequest}
      className={[
        'relative w-full cursor-text overflow-y-auto rounded-xl border border-slate-200 bg-white px-5 py-6 sm:px-8 sm:py-7 dark:border-slate-800 dark:bg-[#161b22]',
        compact ? 'max-h-[190px]' : 'max-h-[210px] min-h-[132px]',
      ].join(' ')}
    >
      <div
        className={[
          'font-mono tracking-[0.02em] select-none',
          compact
            ? 'text-xl leading-[2.05] sm:text-2xl sm:leading-[2.1]'
            : 'text-[22px] leading-[2.1] sm:text-[26px] sm:leading-[2.15]',
        ].join(' ')}
      >
        {tokens.map((tok) =>
          tok.isSpace ? (
            <span key={tok.startIdx} className="inline">
              {renderChar(' ', tok.startIdx)}
            </span>
          ) : (
            <span key={tok.startIdx} className="inline-block whitespace-nowrap">
              {tok.chars.map((c, offset) => renderChar(c, tok.startIdx + offset))}
            </span>
          )
        )}
      </div>
    </div>
  );
}
