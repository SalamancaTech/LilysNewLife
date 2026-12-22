import { useEffect, useRef, useState } from 'react';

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
const OUTER_RADIUS = 112;
const LABEL_RADIUS = 69;
const DRAG_THRESHOLD_DEG = 4;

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

/**
 * Interactive 7-slice circular pie wheel for the V6 Dynamic Stance Matrix
 * (Cell 15: Stances / Cell 17: Intents).
 * Supports single-slice selection on click and smooth click-and-drag spinning.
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
  const [isDragging, setIsDragging] = useState(false);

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

  const stopMomentum = () => {
    if (momentumRafRef.current !== null) {
      cancelAnimationFrame(momentumRafRef.current);
      momentumRafRef.current = null;
    }
  };

  useEffect(() => stopMomentum, []);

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
      setRotationDeg((prev) => prev + delta);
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
          setRotationDeg((prev) => prev + vel);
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
          aria-label={`${title} — click a slice to select or drag to spin`}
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
                    isSelected ? 'stance-wheel-slice-selected' : ''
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

          {/* Inner Hub Ring */}
          <circle
            cx={CENTER}
            cy={CENTER}
            r={INNER_RADIUS}
            fill="var(--surface-control)"
            stroke="var(--border-cell)"
            strokeWidth="1.5"
            className="pointer-events-none"
          />
          <text
            x={CENTER}
            y={CENTER}
            textAnchor="middle"
            dominantBaseline="central"
            fill="var(--ink-primary)"
            className="pointer-events-none select-none font-extrabold tracking-wider opacity-85"
            style={{ fontSize: '7.5px' }}
          >
            {hubLabel}
          </text>
        </svg>
      </div>
    </section>
  );
}
