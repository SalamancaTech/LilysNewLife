import { useEffect, useRef, useState } from 'react';
import {
  Brain,
  Feather,
  Flame,
  HeartPulse,
  Minus,
  Plus,
  Scale,
  Shield,
  Sparkles,
  Thermometer,
} from 'lucide-react';
import type {
  StatusBarOrientation,
  StatusDisplayMode,
  StatusMetricKind,
} from '../../types/game';

export interface StatusCellProps {
  cellId: number;
  label: string;
  fullName?: string;
  focus?: string;
  kind: StatusMetricKind;
  value: number;
  max?: number;
  step?: number;
  displayMode?: StatusDisplayMode;
  orientation?: StatusBarOrientation;
  className?: string;
  showControls?: boolean;
  modifierDelta?: number;
  modifierReasons?: ReadonlyArray<string>;
  onAdjust?: (delta: number) => void;
}

interface MetricStyle {
  barGradient: string;
  ambientTint: string;
  glowShadow: string;
  waveColor: string;
}

function getMetricStyle(kind: StatusMetricKind, percent: number): MetricStyle {
  if (kind === 'temperature') {
    if (percent <= 40) {
      return {
        barGradient:
          'from-blue-600 via-sky-400 to-cyan-300 dark:from-blue-500 dark:via-sky-400 dark:to-cyan-200',
        ambientTint: 'bg-sky-400/18 dark:bg-sky-400/16',
        glowShadow: 'shadow-[0_0_10px_rgba(56,189,248,0.48)]',
        waveColor: 'rgba(255, 255, 255, 0.65)',
      };
    }
    if (percent <= 60) {
      return {
        barGradient:
          'from-cyan-500 via-teal-400 to-emerald-300 dark:from-cyan-400 dark:via-teal-400 dark:to-emerald-300',
        ambientTint: 'bg-teal-400/18 dark:bg-teal-400/16',
        glowShadow: 'shadow-[0_0_10px_rgba(45,212,191,0.45)]',
        waveColor: 'rgba(255, 255, 255, 0.6)',
      };
    }
    if (percent <= 78) {
      return {
        barGradient:
          'from-emerald-400 via-amber-400 to-orange-400 dark:from-emerald-400 dark:via-amber-300 dark:to-orange-300',
        ambientTint: 'bg-amber-400/18 dark:bg-amber-400/16',
        glowShadow: 'shadow-[0_0_10px_rgba(251,191,36,0.45)]',
        waveColor: 'rgba(255, 255, 255, 0.6)',
      };
    }
    return {
      barGradient:
        'from-amber-500 via-orange-500 to-rose-500 dark:from-orange-500 dark:via-rose-500 dark:to-red-400',
      ambientTint: 'bg-rose-500/18 dark:bg-rose-500/16',
      glowShadow: 'shadow-[0_0_10px_rgba(244,63,94,0.5)]',
      waveColor: 'rgba(255, 255, 255, 0.65)',
    };
  }

  if (kind === 'vitality') {
    if (percent <= 20) {
      return {
        barGradient:
          'from-rose-600 via-red-500 to-orange-400 dark:from-red-500 dark:via-rose-500 dark:to-orange-400',
        ambientTint: 'bg-rose-500/20 dark:bg-rose-500/18',
        glowShadow: 'shadow-[0_0_10px_rgba(244,63,94,0.5)]',
        waveColor: 'rgba(255, 255, 255, 0.6)',
      };
    }
    if (percent <= 45) {
      return {
        barGradient:
          'from-amber-500 via-amber-400 to-yellow-300 dark:from-amber-500 dark:via-yellow-400 dark:to-amber-200',
        ambientTint: 'bg-amber-400/18 dark:bg-amber-400/16',
        glowShadow: 'shadow-[0_0_10px_rgba(245,158,11,0.45)]',
        waveColor: 'rgba(255, 255, 255, 0.55)',
      };
    }
    return {
      barGradient:
        'from-emerald-500 via-teal-400 to-cyan-300 dark:from-emerald-500 dark:via-teal-400 dark:to-emerald-200',
      ambientTint: 'bg-emerald-400/18 dark:bg-emerald-400/16',
      glowShadow: 'shadow-[0_0_10px_rgba(16,185,129,0.45)]',
      waveColor: 'rgba(255, 255, 255, 0.55)',
    };
  }

  const staticStyles: Record<
    Exclude<StatusMetricKind, 'temperature' | 'vitality'>,
    MetricStyle
  > = {
    confidence: {
      barGradient:
        'from-amber-400 via-orange-400 to-pink-400 dark:from-amber-400 dark:via-orange-300 dark:to-rose-300',
      ambientTint: 'bg-amber-400/16 dark:bg-amber-400/14',
      glowShadow: 'shadow-[0_0_9px_rgba(251,146,60,0.42)]',
      waveColor: 'rgba(255, 255, 255, 0.55)',
    },
    wit: {
      barGradient:
        'from-sky-500 via-cyan-400 to-indigo-400 dark:from-cyan-400 dark:via-sky-400 dark:to-indigo-300',
      ambientTint: 'bg-sky-400/16 dark:bg-cyan-400/14',
      glowShadow: 'shadow-[0_0_9px_rgba(56,189,248,0.42)]',
      waveColor: 'rgba(255, 255, 255, 0.55)',
    },
    grace: {
      barGradient:
        'from-pink-400 via-fuchsia-400 to-rose-400 dark:from-pink-400 dark:via-fuchsia-400 dark:to-rose-300',
      ambientTint: 'bg-pink-400/16 dark:bg-pink-400/14',
      glowShadow: 'shadow-[0_0_9px_rgba(244,114,182,0.42)]',
      waveColor: 'rgba(255, 255, 255, 0.55)',
    },
    intimidation: {
      barGradient:
        'from-rose-600 via-fuchsia-600 to-purple-500 dark:from-rose-500 dark:via-fuchsia-500 dark:to-purple-400',
      ambientTint: 'bg-rose-500/16 dark:bg-rose-500/14',
      glowShadow: 'shadow-[0_0_9px_rgba(225,29,72,0.42)]',
      waveColor: 'rgba(255, 255, 255, 0.55)',
    },
    nba: {
      barGradient:
        'from-violet-500 via-fuchsia-500 to-cyan-400 dark:from-cyan-400 dark:via-fuchsia-400 dark:to-violet-400',
      ambientTint: 'bg-violet-500/16 dark:bg-fuchsia-400/14',
      glowShadow: 'shadow-[0_0_9px_rgba(167,139,250,0.45)]',
      waveColor: 'rgba(255, 255, 255, 0.6)',
    },
    will: {
      barGradient:
        'from-pink-400 via-purple-500 to-indigo-500 dark:from-pink-400 dark:via-violet-400 dark:to-indigo-400',
      ambientTint: 'bg-purple-500/16 dark:bg-violet-400/14',
      glowShadow: 'shadow-[0_0_9px_rgba(168,85,247,0.45)]',
      waveColor: 'rgba(255, 255, 255, 0.58)',
    },
  };

  return staticStyles[kind];
}

function getQualitativeLevel(kind: StatusMetricKind, percent: number): string {
  if (kind === 'temperature') {
    if (percent <= 40) return 'Cold';
    if (percent <= 60) return 'Cool';
    if (percent <= 78) return 'Mild';
    return 'Hot';
  }
  if (kind === 'will') {
    if (percent <= 35) return 'Submissive';
    if (percent >= 65) return 'Dominant';
    return 'Balanced';
  }
  if (kind === 'vitality') {
    if (percent <= 20) return 'Critical';
    if (percent <= 45) return 'Low';
    if (percent >= 75) return 'High';
    return 'Steady';
  }
  if (percent <= 25) return 'Low';
  if (percent >= 75) return 'High';
  return 'Moderate';
}

function formatReadout(
  value: number,
  max: number,
  percent: number,
  displayMode: StatusDisplayMode
): string {
  if (displayMode === 'degrees') return `${value}°`;
  if (displayMode === 'fraction') return `${value}/${max}`;
  return `${percent}%`;
}

function MetricIcon({ kind }: { kind: StatusMetricKind }) {
  const cls = 'h-3 w-3 shrink-0 opacity-85';
  switch (kind) {
    case 'temperature':
      return <Thermometer className={cls} aria-hidden="true" />;
    case 'confidence':
      return <Shield className={cls} aria-hidden="true" />;
    case 'wit':
      return <Brain className={cls} aria-hidden="true" />;
    case 'grace':
      return <Feather className={cls} aria-hidden="true" />;
    case 'intimidation':
      return <Flame className={cls} aria-hidden="true" />;
    case 'vitality':
      return <HeartPulse className={cls} aria-hidden="true" />;
    case 'nba':
      return <Sparkles className={cls} aria-hidden="true" />;
    case 'will':
      return <Scale className={cls} aria-hidden="true" />;
  }
}

const STAT_PULSE_DURATION_MS = 1400;

/**
 * Self-contained dynamic status bar cell supporting animated liquid fill/drain,
 * live change-pulse highlights, and floating delta feedback for Location Temperature
 * and Lily's 7 Core Attributes.
 */
export function StatusCell({
  cellId,
  label,
  fullName,
  focus,
  kind,
  value,
  max = 100,
  step = 10,
  displayMode = 'percent',
  orientation = 'horizontal',
  className = '',
  showControls = false,
  modifierDelta = 0,
  modifierReasons,
  onAdjust,
}: StatusCellProps) {
  const safeMax = max > 0 ? max : 100;
  const clampedValue = Math.max(0, Math.min(safeMax, value));
  const percent = Math.round((clampedValue / safeMax) * 100);
  const style = getMetricStyle(kind, percent);
  const qualitative = getQualitativeLevel(kind, percent);
  const displayName = fullName ?? label;
  const readout = formatReadout(clampedValue, safeMax, percent, displayMode);

  // Track live stat value deltas to fire a crisp visual pulse + floating delta label
  const prevValueRef = useRef<number>(clampedValue);
  const pulseTimerRef = useRef<number | null>(null);
  const [pulseState, setPulseState] = useState<{
    delta: number;
    key: number;
  } | null>(null);

  useEffect(() => {
    const prev = prevValueRef.current;
    prevValueRef.current = clampedValue;
    const diff = clampedValue - prev;
    if (diff === 0) return;

    if (pulseTimerRef.current !== null) {
      window.clearTimeout(pulseTimerRef.current);
    }

    setPulseState((cur) => ({
      delta: diff,
      key: (cur?.key ?? 0) + 1,
    }));

    pulseTimerRef.current = window.setTimeout(() => {
      setPulseState(null);
      pulseTimerRef.current = null;
    }, STAT_PULSE_DURATION_MS);
  }, [clampedValue]);

  useEffect(() => {
    return () => {
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current);
      }
    };
  }, []);

  const signedDelta =
    modifierDelta !== 0
      ? modifierDelta > 0
        ? `+${modifierDelta}`
        : `${modifierDelta}`
      : null;
  const modifierTooltip =
    signedDelta && modifierReasons && modifierReasons.length > 0
      ? ` | Outfit ${signedDelta} (${modifierReasons.join(', ')})`
      : signedDelta
        ? ` | Outfit ${signedDelta}`
        : '';
  const tooltipText = `Cell ${cellId} · ${displayName}: ${readout} (${qualitative})${modifierTooltip}${focus ? ` — ${focus}` : ''}`;

  const pulseLabel = pulseState
    ? `${pulseState.delta > 0 ? '+' : ''}${pulseState.delta}${displayMode === 'degrees' ? '°' : ''}`
    : null;
  const pulsePositive = (pulseState?.delta ?? 0) > 0;

  if (orientation === 'vertical') {
    return (
      <section
        data-cell-id={cellId}
        data-cell-slot="rail"
        data-metric-kind={kind}
        aria-label={tooltipText}
        title={tooltipText}
        className={`game-cell relative flex h-full w-full min-h-0 min-w-0 flex-col items-center justify-between overflow-hidden px-1 py-1.5 ${className}`}
      >
        {/* Ambient Vertical Temperature Wash */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 transition-transform duration-300 ease-out ${style.ambientTint}`}
          style={{ transform: `translateY(${100 - percent}%)` }}
        />

        {/* Value-Change Pulse Overlay */}
        {pulseState && (
          <div
            key={pulseState.key}
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 z-0 ${
              pulsePositive ? 'stat-cell-pulse-up' : 'stat-cell-pulse-down'
            }`}
          />
        )}

        {/* Top: Cell Index + Thermometer Icon */}
        <div
          data-cell-layer="header"
          className="relative z-10 flex flex-col items-center gap-0.5"
        >
          <span className="text-[11px] font-bold tabular-nums leading-none opacity-90">
            {cellId}
          </span>
          <MetricIcon kind={kind} />
          {showControls && onAdjust && (
            <button
              type="button"
              onClick={() => onAdjust(step)}
              aria-label={`Increase ${displayName}`}
              title={`Increase ${displayName} (+${step})`}
              className="mt-0.5 flex h-4 w-4 cursor-pointer items-center justify-center rounded border border-[var(--border-cell)] bg-[var(--surface-control)] transition-transform duration-150 hover:scale-105 active:scale-95"
            >
              <Plus className="h-2.5 w-2.5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Center: Animated Vertical Liquid Thermometer Column */}
        <div
          data-cell-layer="visual"
          role="progressbar"
          aria-label={displayName}
          aria-valuemin={0}
          aria-valuemax={safeMax}
          aria-valuenow={clampedValue}
          className="relative z-10 my-1 w-2.5 flex-1 overflow-hidden rounded-full border border-[var(--border-subtle)] bg-[var(--surface-control)]"
        >
          <div
            className={`relative h-full w-full bg-gradient-to-t transition-transform duration-300 ease-out ${style.barGradient} ${style.glowShadow}`}
            style={{ transform: `translateY(${100 - percent}%)` }}
          >
            {percent > 4 && percent < 100 && (
              <div
                aria-hidden="true"
                className="animate-liquid-wave-y absolute -top-1 -left-1/2 h-2 w-[200%] rounded-full"
                style={{ backgroundColor: style.waveColor }}
              />
            )}
          </div>
        </div>

        {/* Bottom: Readout + Optional Dev Drain */}
        <div
          data-cell-layer="info"
          className="relative z-10 flex flex-col items-center gap-0.5"
        >
          {pulseState && pulseLabel && (
            <span
              key={pulseState.key}
              aria-hidden="true"
              className={`stat-delta-float pointer-events-none text-[10px] font-extrabold tabular-nums leading-none ${
                pulsePositive
                  ? 'text-emerald-600 dark:text-emerald-300'
                  : 'text-rose-600 dark:text-rose-300'
              }`}
            >
              {pulseLabel}
            </span>
          )}
          {showControls && onAdjust && (
            <button
              type="button"
              onClick={() => onAdjust(-step)}
              aria-label={`Decrease ${displayName}`}
              title={`Decrease ${displayName} (-${step})`}
              className="mb-0.5 flex h-4 w-4 cursor-pointer items-center justify-center rounded border border-[var(--border-cell)] bg-[var(--surface-control)] transition-transform duration-150 hover:scale-105 active:scale-95"
            >
              <Minus className="h-2.5 w-2.5" aria-hidden="true" />
            </button>
          )}
          <span className="text-[10px] font-bold tabular-nums leading-none opacity-95">
            {readout}
          </span>
        </div>
      </section>
    );
  }

  return (
    <section
      data-cell-id={cellId}
      data-cell-slot="stat"
      data-metric-kind={kind}
      aria-label={tooltipText}
      title={tooltipText}
      className={`game-cell relative flex h-full w-full min-h-0 min-w-0 items-center justify-between gap-1.5 overflow-hidden px-2 py-1 ${className}`}
    >
      {/* Subtle Ambient Fill Wash Behind Content */}
      <div
        data-cell-layer="visual"
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-transform duration-300 ease-out ${style.ambientTint}`}
        style={{ transform: `translateX(${percent - 100}%)` }}
      />

      {/* Value-Change Pulse Flash Sheen */}
      {pulseState && (
        <div
          key={pulseState.key}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-0 ${
            pulsePositive ? 'stat-cell-pulse-up' : 'stat-cell-pulse-down'
          }`}
        />
      )}

      {/* Left: Cell Number + Icon + Metric Name */}
      <div
        data-cell-layer="header"
        className="relative z-10 flex min-w-0 shrink items-center gap-1 text-[11px] leading-none sm:text-xs"
      >
        <span className="shrink-0 font-bold tabular-nums">{cellId}</span>
        <MetricIcon kind={kind} />
        <span className="truncate font-semibold">{label}</span>
      </div>

      {/* Right: Animated Liquid Track + Tabular Readout + Floating Delta + Optional Dev Controls */}
      <div
        data-cell-layer="info"
        className="relative z-10 flex shrink-0 items-center gap-1.5"
      >
        {pulseState && pulseLabel && (
          <span
            key={pulseState.key}
            aria-hidden="true"
            className={`stat-delta-float pointer-events-none text-[11px] font-extrabold tabular-nums leading-none ${
              pulsePositive
                ? 'text-emerald-700 dark:text-emerald-300'
                : 'text-rose-700 dark:text-rose-300'
            }`}
          >
            {pulseLabel}
          </span>
        )}

        <div
          role="progressbar"
          aria-label={displayName}
          aria-valuemin={0}
          aria-valuemax={safeMax}
          aria-valuenow={clampedValue}
          className={`relative h-2.5 overflow-hidden rounded-full border border-[var(--border-subtle)] bg-[var(--surface-control)] ${
            showControls ? 'w-9 sm:w-11' : 'w-12 sm:w-14'
          }`}
        >
          {/* Clipped Liquid Fill Bar */}
          <div
            className={`relative h-full w-full overflow-hidden rounded-full bg-gradient-to-r transition-transform duration-300 ease-out ${style.barGradient} ${style.glowShadow}`}
            style={{ transform: `translateX(${percent - 100}%)` }}
          >
            {percent > 0 && (
              <div
                aria-hidden="true"
                className="animate-liquid-shimmer absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/45 to-transparent"
              />
            )}
            {percent > 4 && percent < 100 && (
              <div
                aria-hidden="true"
                className="animate-liquid-wave-x absolute -right-0.5 -inset-y-1 w-1.5 rounded-full blur-[0.5px]"
                style={{ backgroundColor: style.waveColor }}
              />
            )}
          </div>

          {/* Midpoint Balance Tick for Will (0=Submissive, 100=Dominant) */}
          {kind === 'will' && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-1/2 w-[1.5px] -translate-x-1/2 bg-white/80 dark:bg-slate-950/80"
            />
          )}
        </div>

        <span className="flex shrink-0 items-baseline justify-end gap-0.5 text-right text-[11px] font-bold tabular-nums leading-none opacity-90">
          <span>{readout}</span>
          {signedDelta && (
            <span
              className={`text-[9px] font-extrabold leading-none ${
                modifierDelta > 0
                  ? 'text-emerald-600 dark:text-emerald-300'
                  : 'text-rose-600 dark:text-rose-300'
              }`}
            >
              {signedDelta}
            </span>
          )}
        </span>

        {showControls && onAdjust && (
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => onAdjust(-step)}
              aria-label={`Decrease ${displayName}`}
              title={`Decrease ${displayName} (-${step})`}
              className="flex h-4.5 w-4.5 cursor-pointer items-center justify-center rounded border border-[var(--border-cell)] bg-[var(--surface-control)] transition-transform duration-150 hover:scale-105 active:scale-95"
            >
              <Minus className="h-2.5 w-2.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onAdjust(step)}
              aria-label={`Increase ${displayName}`}
              title={`Increase ${displayName} (+${step})`}
              className="flex h-4.5 w-4.5 cursor-pointer items-center justify-center rounded border border-[var(--border-cell)] bg-[var(--surface-control)] transition-transform duration-150 hover:scale-105 active:scale-95"
            >
              <Plus className="h-2.5 w-2.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
