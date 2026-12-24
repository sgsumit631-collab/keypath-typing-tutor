import { useCallback, useEffect, useRef, useState } from 'react';
import { normalizeKeyForStats } from '../data/keyboardLayout';
import type { WpmSample } from '../types';
import { playKeySound } from '../utils/sound';

export interface TypingResult {
  wpm: number;
  rawWpm: number;
  accuracy: number;
  errors: number;
  correctChars: number;
  incorrectChars: number;
  durationSeconds: number;
  samples: WpmSample[];
  keyStats: Record<string, { hits: number; misses: number }>;
  consistency: number;
}

interface UseTypingEngineOptions {
  text: string;
  soundEnabled: boolean;
  timeLimitSeconds?: number; // undefined = complete when end of text reached
  active: boolean; // listen for global keystrokes only when true
  onComplete?: (result: TypingResult) => void;
}

function calcConsistency(samples: WpmSample[]): number {
  const wpms = samples.map((s) => s.wpm).filter((v) => v > 0);
  if (wpms.length < 2) return 100;
  const mean = wpms.reduce((a, b) => a + b, 0) / wpms.length;
  if (mean <= 0) return 100;
  const variance = wpms.reduce((sum, v) => sum + (v - mean) ** 2, 0) / wpms.length;
  const stdDev = Math.sqrt(variance);
  const cv = stdDev / mean;
  return Math.max(0, Math.min(100, Math.round((1 - cv * 0.8) * 100)));
}

export function useTypingEngine({
  text,
  soundEnabled,
  timeLimitSeconds,
  active,
  onComplete,
}: UseTypingEngineOptions) {
  const [typed, setTyped] = useState('');
  const [status, setStatus] = useState<'idle' | 'running' | 'completed'>('idle');
  const [elapsedMs, setElapsedMs] = useState(0);
  const [pressedCodes, setPressedCodes] = useState<Set<string>>(new Set());
  const [lastMistakeCode, setLastMistakeCode] = useState<string | null>(null);
  const [totalKeystrokes, setTotalKeystrokes] = useState(0);
  const [totalErrors, setTotalErrors] = useState(0);
  const [streak, setStreak] = useState(0);
  const [samples, setSamples] = useState<WpmSample[]>([]);
  const [result, setResult] = useState<TypingResult | null>(null);

  const startedAtRef = useRef<number | null>(null);
  const typedRef = useRef('');
  const totalKeystrokesRef = useRef(0);
  const totalErrorsRef = useRef(0);
  const periodErrorsRef = useRef(0);
  const keyStatsRef = useRef<Record<string, { hits: number; misses: number }>>({});
  const samplesRef = useRef<WpmSample[]>([]);
  const lastSampleSecondRef = useRef(0);
  const mistakeTimerRef = useRef<number | null>(null);
  const onCompleteRef = useRef(onComplete);
  const soundEnabledRef = useRef(soundEnabled);
  const textRef = useRef(text);
  const statusRef = useRef(status);

  onCompleteRef.current = onComplete;
  soundEnabledRef.current = soundEnabled;
  textRef.current = text;
  statusRef.current = status;

  const computeMetrics = useCallback((currentTyped: string, durationSec: number) => {
    let correct = 0;
    let incorrect = 0;
    const target = textRef.current;
    for (let i = 0; i < currentTyped.length; i++) {
      if (currentTyped[i] === target[i]) correct++;
      else incorrect++;
    }
    const safeMins = Math.max(durationSec / 60, 1 / 60);
    const wpm = Math.max(0, Math.round(correct / 5 / safeMins));
    const rawWpm = Math.max(0, Math.round(totalKeystrokesRef.current / 5 / safeMins));
    const accuracy =
      totalKeystrokesRef.current > 0
        ? Math.max(0, Math.min(100, Math.round(((totalKeystrokesRef.current - totalErrorsRef.current) / totalKeystrokesRef.current) * 100)))
        : 100;
    return { correct, incorrect, wpm, rawWpm, accuracy };
  }, []);

  const finalize = useCallback(
    (finalTyped: string, overrideDurationSec?: number) => {
      if (statusRef.current === 'completed') return;
      const now = performance.now();
      const rawDuration =
        overrideDurationSec ??
        (startedAtRef.current ? (now - startedAtRef.current) / 1000 : 1);
      const durationSeconds = Math.max(0.5, rawDuration);
      const metrics = computeMetrics(finalTyped, durationSeconds);

      const finalSamples = [...samplesRef.current];
      const endSec = Math.max(1, Math.round(durationSeconds));
      if (
        finalSamples.length === 0 ||
        finalSamples[finalSamples.length - 1].second < endSec
      ) {
        finalSamples.push({
          second: endSec,
          wpm: metrics.wpm,
          rawWpm: metrics.rawWpm,
          errors: periodErrorsRef.current,
        });
      }

      const finalResult: TypingResult = {
        wpm: metrics.wpm,
        rawWpm: metrics.rawWpm,
        accuracy: metrics.accuracy,
        errors: totalErrorsRef.current,
        correctChars: metrics.correct,
        incorrectChars: metrics.incorrect,
        durationSeconds,
        samples: finalSamples,
        keyStats: { ...keyStatsRef.current },
        consistency: calcConsistency(finalSamples),
      };

      statusRef.current = 'completed';
      setStatus('completed');
      setElapsedMs(durationSeconds * 1000);
      setSamples(finalSamples);
      setResult(finalResult);
      if (soundEnabledRef.current) {
        playKeySound('complete');
      }
      onCompleteRef.current?.(finalResult);
    },
    [computeMetrics]
  );

  const reset = useCallback(() => {
    startedAtRef.current = null;
    typedRef.current = '';
    totalKeystrokesRef.current = 0;
    totalErrorsRef.current = 0;
    periodErrorsRef.current = 0;
    keyStatsRef.current = {};
    samplesRef.current = [];
    lastSampleSecondRef.current = 0;
    statusRef.current = 'idle';

    setTyped('');
    setStatus('idle');
    setElapsedMs(0);
    setPressedCodes(new Set());
    setLastMistakeCode(null);
    setTotalKeystrokes(0);
    setTotalErrors(0);
    setStreak(0);
    setSamples([]);
    setResult(null);
  }, []);

  // Reset whenever text or time limit changes
  useEffect(() => {
    reset();
  }, [text, timeLimitSeconds, reset]);

  // High-frequency elapsed timer + per-second WPM sampling
  useEffect(() => {
    if (status !== 'running') return;
    const interval = window.setInterval(() => {
      if (!startedAtRef.current) return;
      const nowMs = performance.now() - startedAtRef.current;
      const sec = nowMs / 1000;

      if (timeLimitSeconds && sec >= timeLimitSeconds) {
        finalize(typedRef.current, timeLimitSeconds);
        return;
      }

      setElapsedMs(nowMs);
      const wholeSec = Math.floor(sec);
      if (wholeSec >= 1 && wholeSec > lastSampleSecondRef.current) {
        lastSampleSecondRef.current = wholeSec;
        const m = computeMetrics(typedRef.current, sec);
        const sample: WpmSample = {
          second: wholeSec,
          wpm: m.wpm,
          rawWpm: m.rawWpm,
          errors: periodErrorsRef.current,
        };
        periodErrorsRef.current = 0;
        samplesRef.current = [...samplesRef.current, sample];
        setSamples(samplesRef.current);
      }
    }, 100);
    return () => window.clearInterval(interval);
  }, [status, timeLimitSeconds, finalize, computeMetrics]);

  // Global keyboard listeners
  useEffect(() => {
    if (!active) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Allow typing inside real form controls if any are focused
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      // Never hijack browser shortcuts (Cmd/Ctrl combos)
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      // Ignore function keys
      if (e.key.startsWith('F') && e.key.length > 1) return;

      setPressedCodes((prev) => {
        const next = new Set(prev);
        next.add(e.code);
        return next;
      });

      if (e.key === 'Escape') {
        e.preventDefault();
        reset();
        return;
      }

      if (statusRef.current === 'completed') return;

      // Prevent scrolling on Spacebar
      if (e.key === ' ') {
        e.preventDefault();
      }

      if (e.key === 'Backspace') {
        e.preventDefault();
        if (typedRef.current.length > 0) {
          typedRef.current = typedRef.current.slice(0, -1);
          setTyped(typedRef.current);
          if (soundEnabledRef.current) {
            playKeySound('backspace');
          }
        }
        return;
      }

      // Only accept single printable characters
      if (e.key.length !== 1) return;

      const targetText = textRef.current;
      const idx = typedRef.current.length;
      if (idx >= targetText.length) return;

      if (statusRef.current === 'idle') {
        startedAtRef.current = performance.now();
        statusRef.current = 'running';
        setStatus('running');
      }

      const expectedChar = targetText[idx];
      const isCorrect = e.key === expectedChar;
      const statKey = normalizeKeyForStats(expectedChar);
      const existingStat = keyStatsRef.current[statKey] ?? { hits: 0, misses: 0 };

      totalKeystrokesRef.current += 1;
      setTotalKeystrokes(totalKeystrokesRef.current);

      if (isCorrect) {
        keyStatsRef.current[statKey] = {
          hits: existingStat.hits + 1,
          misses: existingStat.misses,
        };
        setStreak((s) => s + 1);
        if (soundEnabledRef.current) {
          playKeySound(e.key === ' ' ? 'space' : 'correct');
        }
      } else {
        keyStatsRef.current[statKey] = {
          hits: existingStat.hits,
          misses: existingStat.misses + 1,
        };
        totalErrorsRef.current += 1;
        periodErrorsRef.current += 1;
        setTotalErrors(totalErrorsRef.current);
        setStreak(0);
        setLastMistakeCode(e.code);
        if (mistakeTimerRef.current) window.clearTimeout(mistakeTimerRef.current);
        mistakeTimerRef.current = window.setTimeout(() => {
          setLastMistakeCode(null);
        }, 240);
        if (soundEnabledRef.current) {
          playKeySound('error');
        }
      }

      const nextTyped = typedRef.current + e.key;
      typedRef.current = nextTyped;
      setTyped(nextTyped);

      if (!timeLimitSeconds && nextTyped.length >= targetText.length) {
        finalize(nextTyped);
      } else if (timeLimitSeconds && nextTyped.length >= targetText.length) {
        finalize(nextTyped);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      setPressedCodes((prev) => {
        if (!prev.has(e.code)) return prev;
        const next = new Set(prev);
        next.delete(e.code);
        return next;
      });
    };

    const handleBlur = () => {
      setPressedCodes(new Set());
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
      if (mistakeTimerRef.current) window.clearTimeout(mistakeTimerRef.current);
    };
  }, [active, reset, finalize, timeLimitSeconds]);

  const elapsedSeconds = elapsedMs / 1000;
  let correctChars = 0;
  let incorrectChars = 0;
  for (let i = 0; i < typed.length; i++) {
    if (typed[i] === text[i]) correctChars++;
    else incorrectChars++;
  }

  const liveWpm =
    status === 'idle'
      ? 0
      : Math.max(0, Math.round(correctChars / 5 / Math.max(elapsedSeconds / 60, 1 / 60)));

  const liveAccuracy =
    totalKeystrokes === 0
      ? 100
      : Math.max(0, Math.min(100, Math.round(((totalKeystrokes - totalErrors) / totalKeystrokes) * 100)));

  const progress = text.length > 0 ? Math.min(100, (typed.length / text.length) * 100) : 0;
  const remainingSeconds =
    timeLimitSeconds !== undefined ? Math.max(0, Math.ceil(timeLimitSeconds - elapsedSeconds)) : null;

  return {
    typed,
    status,
    elapsedSeconds,
    remainingSeconds,
    pressedCodes,
    lastMistakeCode,
    correctChars,
    incorrectChars,
    totalErrors,
    totalKeystrokes,
    streak,
    liveWpm,
    liveAccuracy,
    progress,
    samples,
    result,
    currentChar: status === 'completed' ? undefined : text[typed.length],
    reset,
    finishEarly: () => finalize(typedRef.current),
  };
}
