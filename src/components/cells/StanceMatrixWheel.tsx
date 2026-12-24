import { useCallback, useEffect, useRef, useState } from 'react';

interface WheelOptionItem<T extends string> {
  id: T;
  label: string;
  tooltip: string;
}

interface StanceMatrixWheelProps<T extends string> {
  cellId: 15 | 17;
  title: string;
  hubLabel: string;
  options: ReadonlyArray<WheelOptionItem<T>>;
  selectedId: T | null;
  onSelect: (id: T | null) => void;
}

const CENTER = 120;
const INNER_RADIUS = 23;
const HUB_HIT_RADIUS = 27;
const OUTER_RADIUS = 112;
const LABEL_RADIUS = 69;
const DRAG_THRESHOLD_DEG = 4;
const BURST_DURATION_MS = 600;
const SHIMMER_RAY_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315] as const;

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function createSlicePath(startDeg: number, endDeg: number): string {
  const outerStart = polarToCartesian(CENTER, CENTER, OUTER_RADIUS, startDeg);
  const outerEnd = polarToCartesian(CENTER, CENTER, OUTER_RADIUS, endDeg);
  const innerEnd = polarToCartesian(CENTER, CENTER, INNER_RADIUS, endDeg);
  const innerStart = polarToCartesian(CENTER, CENTER, INNER_RADIUS, startDeg);
  const largeArcFlag = endDeg - startDeg > 180 ? 1 : 0;

  return [
    `M ${outerStart.x.toFixed(2)} ${outerStart.y.toFixed(2)}`,
    `A ${OUTER_RADIUS} ${OUTER_RADIUS} 0 ${largeArcFlag} 1 ${outerEnd.x.toFixed(2)} ${outerEnd.y.toFixed(2)}`,
    `L ${innerEnd.x.toFixed(2)} ${innerEnd.y.toFixed(2)}`,
    `A ${INNER_RADIUS} ${INNER_RADIUS} 0 ${largeArcFlag} 0 ${innerStart.x.toFixed(2)} ${innerStart.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

function normalizeAngleDelta(delta: number): number {
  let d = delta;
  while (d > 180) d -= 360;
  while (d < -180) d += 360;
  return d;
}

function getTopSliceIndex(rotationDeg: number, sliceCount: number): number {
  if (sliceCount <= 0) return 0;
  const sliceSweep = 360 / sliceCount;
  const shifted = (((-rotationDeg + sliceSweep / 2) % 360) + 360) % 360;
  return Math.floor(shifted / sliceSweep) % sliceCount;
}

/**
 * Interactive 7-slice circular pie wheel for the V6 Dynamic Stance Matrix
 * (Cell 15: Stances / Cell 17: Intents).
 * Supports single-slice selection on click, click-and-drag inertial spinning,
 * and clicking the center hub for a rapid, randomized roulette spin with
 * slice tick flashes and a landing shimmer burst (selection untouched).
 */
export function StanceMatrixWheel<T extends string>({
  cellId,
  title,
  hubLabel,
  options,
  selectedId,
  onSelect,
}: StanceMatrixWheelProps<T>) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [rotationDeg, setRotationDeg] = useState(0);
  const rotationRef = useRef(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isHubSpinning, setIsHubSpinning] = useState(false);
  const [tickSliceIndex, setTickSliceIndex] = useState<number | null>(null);
  const [trailSliceIndex, setTrailSliceIndex] = useState<number | null>(null);
  const [tickPulseKey, setTickPulseKey] = useState(0);
  const [burstState, setBurstState] = useState<{
    active: boolean;
    burstKey: number;
    landedSliceIndex: number | null;
  }>({
    active: false,
    burstKey: 0,
    landedSliceIndex: null,
  });

  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number | null;
    lastAngle: number;
    totalAbsDelta: number;
    didDrag: boolean;
    velocity: number;
    lastTimestamp: number;
  }>({
    active: false,
    pointerId: null,
    lastAngle: 0,
    totalAbsDelta: 0,
    didDrag: false,
    velocity: 0,
    lastTimestamp: 0,
  });

  const momentumRafRef = useRef<number | null>(null);
  const hubSpinRafRef = useRef<number | null>(null);
  const burstTimeoutRef = useRef<number | null>(null);
  const lastDirectionRef = useRef<1 | -1>(1);

  const setRotationBoth = useCallback((next: number | ((prev: number) => number)) => {
    setRotationDeg((prev) => {
      const resolved = typeof next === 'function' ? next(prev) : next;
      rotationRef.current = resolved;
      return resolved;
    });
  }, []);

  const stopMomentum = useCallback(() => {
    if (momentumRafRef.current !== null) {
      cancelAnimationFrame(momentumRafRef.current);
      momentumRafRef.current = null;
    }
  }, []);

  const stopHubSpin = useCallback(() => {
    if (hubSpinRafRef.current !== null) {
      cancelAnimationFrame(hubSpinRafRef.current);
      hubSpinRafRef.current = null;
    }
    setIsHubSpinning(false);
    setTickSliceIndex(null);
    setTrailSliceIndex(null);
  }, []);

  const clearBurstTimer = useCallback(() => {
    if (burstTimeoutRef.current !== null) {
      window.clearTimeout(burstTimeoutRef.current);
      burstTimeoutRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopMomentum();
      stopHubSpin();
      clearBurstTimer();
    };
  }, [stopMomentum, stopHubSpin, clearBurstTimer]);

  const triggerLandingBurst = useCallback(
    (landedIndex: number) => {
      clearBurstTimer();
      setBurstState((prev) => ({
        active: true,
        burstKey: prev.burstKey + 1,
        landedSliceIndex: landedIndex,
      }));
      burstTimeoutRef.current = window.setTimeout(() => {
        setBurstState((prev) => ({
          ...prev,
          active: false,
          landedSliceIndex: null,
        }));
        burstTimeoutRef.current = null;
      }, BURST_DURATION_MS);
    },
    [clearBurstTimer]
  );

  const triggerHubSpin = useCallback(() => {
    stopMomentum();
    stopHubSpin();
    clearBurstTimer();
    setBurstState((prev) => ({
      ...prev,
      active: false,
      landedSliceIndex: null,
    }));

    const sliceCount = options.length;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Randomized direction (slight bias toward alternating feel, still genuinely random)
    const direction: 1 | -1 =
      Math.random() < 0.65 ? (lastDirectionRef.current === 1 ? -1 : 1) : lastDirectionRef.current;
    lastDirectionRef.current = direction;

    // Human-readable roulette velocity (~18-24°/frame peak so the eye clearly tracks every slice):
    // 1.8 to 3.2 full turns over 1.95s to 2.65s (gentler 1.1 turns for reduced-motion preference)
    const fullTurns = prefersReducedMotion
      ? 1.0 + Math.random() * 0.4
      : 1.8 + Math.random() * 1.4;
    const extraOffset = Math.random() * 360;
    const totalDelta = direction * (fullTurns * 360 + extraOffset);
    const durationMs = prefersReducedMotion ? 1350 : 1950 + Math.random() * 700;

    const startAngle = rotationRef.current;
    const startTime = performance.now();
    let lastSliceIdx = getTopSliceIndex(startAngle, sliceCount);

    setIsHubSpinning(true);
    setTickSliceIndex(lastSliceIdx);
    setTrailSliceIndex(null);
    setTickPulseKey((prev) => prev + 1);

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      // Smooth cubic ease-out: brisk launch into a dramatic, clearly trackable roulette deceleration
      const eased = 1 - Math.pow(1 - t, 3);
      const currentAngle = startAngle + totalDelta * eased;

      setRotationBoth(currentAngle);

      const currentSliceIdx = getTopSliceIndex(currentAngle, sliceCount);
      if (currentSliceIdx !== lastSliceIdx) {
        const prevIdx = lastSliceIdx;
        lastSliceIdx = currentSliceIdx;
        setTrailSliceIndex(prevIdx);
        setTickSliceIndex(currentSliceIdx);
        setTickPulseKey((prev) => prev + 1);
      }

      if (t < 1) {
        hubSpinRafRef.current = requestAnimationFrame(animate);
      } else {
        hubSpinRafRef.current = null;
        setIsHubSpinning(false);
        setTickSliceIndex(null);
        setTrailSliceIndex(null);
        triggerLandingBurst(currentSliceIdx);
      }
    };

    hubSpinRafRef.current = requestAnimationFrame(animate);
  }, [
    clearBurstTimer,
    options.length,
    setRotationBoth,
    stopHubSpin,
    stopMomentum,
    triggerLandingBurst,
  ]);

  const getPointerAngleDeg = (clientX: number, clientY: number): number => {
    const svg = svgRef.current;
    if (!svg) return 0;
    const rect = svg.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    stopMomentum();
    stopHubSpin();
    const angle = getPointerAngleDeg(e.clientX, e.clientY);
    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      lastAngle: angle,
      totalAbsDelta: 0,
      didDrag: false,
      velocity: 0,
      lastTimestamp: performance.now(),
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const state = dragStateRef.current;
    if (!state.active || state.pointerId !== e.pointerId) return;

    const now = performance.now();
    const currentAngle = getPointerAngleDeg(e.clientX, e.clientY);
    const delta = normalizeAngleDelta(currentAngle - state.lastAngle);

    state.lastAngle = currentAngle;
    state.totalAbsDelta += Math.abs(delta);

    const dt = Math.max(8, now - state.lastTimestamp);
    state.velocity = delta / (dt / 16.67);
    state.lastTimestamp = now;

    if (!state.didDrag && state.totalAbsDelta >= DRAG_THRESHOLD_DEG) {
      state.didDrag = true;
      setIsDragging(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unsupported
      }
    }

    if (state.didDrag) {
      setRotationBoth((prev) => prev + delta);
    }
  };

  const finishDrag = (e: React.PointerEvent<SVGSVGElement>) => {
    const state = dragStateRef.current;
    if (!state.active || state.pointerId !== e.pointerId) return;

    const wasDragging = state.didDrag;
    const releaseVelocity = state.velocity;
    state.active = false;
    state.pointerId = null;
    setIsDragging(false);

    if (wasDragging) {
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore release errors
      }

      // Gentle inertial spin coast (skip when user prefers reduced motion)
      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (!prefersReducedMotion && Math.abs(releaseVelocity) > 0.6) {
        let vel = Math.max(-18, Math.min(18, releaseVelocity));
        const step = () => {
          vel *= 0.92;
          if (Math.abs(vel) < 0.12) {
            momentumRafRef.current = null;
            return;
          }
          setRotationBoth((prev) => prev + vel);
          momentumRafRef.current = requestAnimationFrame(step);
        };
        momentumRafRef.current = requestAnimationFrame(step);
      }

      // Keep didDrag true for one tick so any trailing synthetic click is ignored
      window.setTimeout(() => {
        dragStateRef.current.didDrag = false;
      }, 0);
    }
  };

  const sliceCount = options.length;
  const sliceSweep = 360 / sliceCount;
  // Offset so slice 0 sits centered at 12 o'clock (-90°) when rotationDeg === 0
  const startOffset = -90 - sliceSweep / 2;

  const selectedOption = options.find((opt) => opt.id === selectedId) ?? null;

  return (
    <section
      data-cell-id={cellId}
      data-cell-slot="control"
      aria-label={`Cell ${cellId}: ${title}`}
      className="game-cell relative flex h-full w-full min-h-0 min-w-0 flex-col items-center justify-center overflow-hidden p-1.5"
    >
      {/* Top-Left Cell Number */}
      <span
        data-cell-layer="header"
        className="pointer-events-none absolute top-1 left-1.5 z-10 text-[10px] font-bold tabular-nums leading-none opacity-80"
      >
        {cellId}
      </span>

      {/* Top-Right Compact Selected Readout */}
      <span
        data-cell-layer="info"
        className="pointer-events-none absolute top-1 right-1.5 z-10 max-w-[68%] truncate text-[9px] font-extrabold tracking-wide leading-none opacity-85"
      >
        {selectedOption ? selectedOption.label : title}
      </span>

      {/* 7-Slice Interactive & Spinnable SVG Pie Wheel */}
      <div className="flex h-full w-full min-h-0 min-w-0 items-center justify-center pt-2">
        <svg
          ref={svgRef}
          viewBox="0 0 240 240"
          role="radiogroup"
          aria-label={`${title} — click a slice to select, drag to spin, or press the center hub to spin`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          className={`h-full max-h-full w-full max-w-full touch-none select-none overflow-visible ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {options.map((opt, index) => {
            const startDeg = startOffset + rotationDeg + index * sliceSweep;
            const endDeg = startDeg + sliceSweep;
            const midDeg = startDeg + sliceSweep / 2;
            const pathD = createSlicePath(startDeg, endDeg);
            const labelPos = polarToCartesian(CENTER, CENTER, LABEL_RADIUS, midDeg);

            // Keep radial text upright & left-to-right dynamically at any spin angle
            const normalizedMid = ((midDeg % 360) + 360) % 360;
            const textRotation =
              normalizedMid > 90 && normalizedMid < 270 ? midDeg + 180 : midDeg;

            const isSelected = selectedId === opt.id;
            const isTickHighlighted = isHubSpinning && tickSliceIndex === index && !isSelected;
            const isTrailHighlighted = isHubSpinning && trailSliceIndex === index && !isSelected;
            const isLandedGlow =
              burstState.active && burstState.landedSliceIndex === index && !isSelected;

            return (
              <g
                key={opt.id}
                role="radio"
                aria-checked={isSelected}
                aria-label={`${opt.label}: ${opt.tooltip}`}
                tabIndex={0}
                onClick={() => {
                  if (dragStateRef.current.didDrag) return;
                  onSelect(isSelected ? null : opt.id);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelect(isSelected ? null : opt.id);
                  }
                }}
                className={`stance-wheel-group outline-none ${
                  isDragging ? 'cursor-grabbing' : 'cursor-pointer'
                } ${isSelected ? 'stance-wheel-group-selected' : ''}`}
              >
                <title>{`${opt.label} — ${opt.tooltip} (Click to select · Drag to spin)`}</title>
                <path
                  d={pathD}
                  className={`stance-wheel-slice ${
                    isSelected
                      ? 'stance-wheel-slice-selected'
                      : isTickHighlighted
                        ? 'stance-wheel-slice-tick'
                        : isTrailHighlighted
                          ? 'stance-wheel-slice-trail'
                          : isLandedGlow
                            ? 'stance-wheel-slice-landed'
                            : ''
                  }`}
                />
                <text
                  x={labelPos.x}
                  y={labelPos.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  transform={`rotate(${textRotation.toFixed(2)} ${labelPos.x.toFixed(2)} ${labelPos.y.toFixed(2)})`}
                  className="stance-wheel-label font-bold tracking-[0.03em]"
                  style={{ fontSize: opt.label.length >= 9 ? '9.5px' : '10.5px' }}
                >
                  {opt.label}
                </text>
              </g>
            );
          })}

          {/* Landing Shimmer Burst Layer (Outer Glow Ring + Inner Halo + Radial Spark Ticks) */}
          {burstState.active && (
            <g key={burstState.burstKey} className="pointer-events-none" aria-hidden="true">
              <circle
                cx={CENTER}
                cy={CENTER}
                r={OUTER_RADIUS + 2}
                className="stance-wheel-shimmer-ring"
              />
              <circle
                cx={CENTER}
                cy={CENTER}
                r={INNER_RADIUS + 4}
                className="stance-wheel-shimmer-ring-inner"
              />
              <g className="stance-wheel-shimmer-rays">
                {SHIMMER_RAY_ANGLES.map((angle) => {
                  const innerPt = polarToCartesian(CENTER, CENTER, OUTER_RADIUS - 3, angle);
                  const outerPt = polarToCartesian(CENTER, CENTER, OUTER_RADIUS + 7, angle);
                  return (
                    <line
                      key={angle}
                      x1={innerPt.x.toFixed(2)}
                      y1={innerPt.y.toFixed(2)}
                      x2={outerPt.x.toFixed(2)}
                      y2={outerPt.y.toFixed(2)}
                    />
                  );
                })}
              </g>
            </g>
          )}

          {/* Top 12 o'clock Roulette Pointer Notch (kicks on each wedge crossing) */}
          <g className="pointer-events-none" aria-hidden="true">
            <polygon
              key={tickPulseKey}
              points={`${CENTER - 6.5},1 ${CENTER + 6.5},1 ${CENTER},14`}
              className={`stance-wheel-pointer ${
                isHubSpinning ? 'stance-wheel-pointer-kick' : ''
              }`}
            />
          </g>

          {/* Interactive Center Hub Spin Button */}
          <g
            role="button"
            tabIndex={0}
            aria-label={`Spin ${title} wheel`}
            onPointerDown={(e) => {
              e.stopPropagation();
            }}
            onClick={(e) => {
              e.stopPropagation();
              triggerHubSpin();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                triggerHubSpin();
              }
            }}
            className={`stance-wheel-hub ${
              isHubSpinning ? 'stance-wheel-hub-spinning' : ''
            }`}
          >
            <title>{`Spin ${title} wheel (keeps current selection)`}</title>
            {/* Expanded hit area for guaranteed pointer & touch capture */}
            <circle
              cx={CENTER}
              cy={CENTER}
              r={HUB_HIT_RADIUS}
              fill="transparent"
              pointerEvents="all"
            />
            {isHubSpinning && (
              <circle
                cx={CENTER}
                cy={CENTER}
                r={INNER_RADIUS + 3.5}
                className="stance-wheel-hub-halo pointer-events-none"
              />
            )}
            <circle cx={CENTER} cy={CENTER} r={INNER_RADIUS} className="stance-wheel-hub-circle" />
            <text
              x={CENTER}
              y={CENTER}
              textAnchor="middle"
              dominantBaseline="central"
              fill="var(--ink-primary)"
              className="pointer-events-none select-none font-extrabold tracking-wider opacity-90"
              style={{ fontSize: '7.5px' }}
            >
              {hubLabel}
            </text>
          </g>
        </svg>
      </div>
    </section>
  );
}
