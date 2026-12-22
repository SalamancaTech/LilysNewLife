import { useEffect, useRef, useState } from 'react';

export type PresencePhase = 'open' | 'closed';

/**
 * Keeps an element mounted long enough for CSS exit transitions to complete,
 * and triggers CSS enter transitions on the frame after mount.
 */
export function usePresenceTransition(
  isOpen: boolean,
  exitDurationMs = 220
): { mounted: boolean; phase: PresencePhase } {
  const [mounted, setMounted] = useState(isOpen);
  const [phase, setPhase] = useState<PresencePhase>('closed');

  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      let raf2 = 0;
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          setPhase('open');
        });
      });
      return () => {
        cancelAnimationFrame(raf1);
        cancelAnimationFrame(raf2);
      };
    }

    setPhase('closed');
    const timer = window.setTimeout(() => {
      setMounted(false);
    }, exitDurationMs);
    return () => window.clearTimeout(timer);
  }, [isOpen, exitDurationMs]);

  return { mounted, phase };
}

export type SwapPhase = 'idle' | 'exiting' | 'entering';

/**
 * Stages a smooth exit -> swap -> enter transition whenever `transitionKey` changes
 * (for example, when moving between sub-locations or previewing different areas).
 * Only reacts to `transitionKey` changes so inline object values never trigger re-render loops.
 */
export function useStagedSwap<T>(
  value: T,
  transitionKey: string,
  exitDurationMs = 140,
  enterDurationMs = 240
): { displayed: T; phase: SwapPhase } {
  const [committed, setCommitted] = useState<{ key: string; snapshot: T }>({
    key: transitionKey,
    snapshot: value,
  });
  const [phase, setPhase] = useState<SwapPhase>('idle');

  const committedKeyRef = useRef<string>(transitionKey);
  const latestValueRef = useRef<T>(value);
  latestValueRef.current = value;

  const committedValueRef = useRef<T>(value);
  if (committed.key === transitionKey) {
    committedValueRef.current = value;
  }

  useEffect(() => {
    if (transitionKey === committedKeyRef.current) return;

    // Freeze the outgoing snapshot while playing the exit transition
    setCommitted({ key: committedKeyRef.current, snapshot: committedValueRef.current });
    setPhase('exiting');

    let enterTimer = 0;
    const exitTimer = window.setTimeout(() => {
      const nextVal = latestValueRef.current;
      committedKeyRef.current = transitionKey;
      committedValueRef.current = nextVal;
      setCommitted({ key: transitionKey, snapshot: nextVal });
      setPhase('entering');
      enterTimer = window.setTimeout(() => {
        setPhase('idle');
      }, enterDurationMs);
    }, exitDurationMs);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(enterTimer);
    };
  }, [transitionKey, exitDurationMs, enterDurationMs]);

  const displayed = committed.key === transitionKey ? value : committed.snapshot;
  return { displayed, phase };
}
