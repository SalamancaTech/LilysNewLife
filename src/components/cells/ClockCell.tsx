import { useState } from 'react';
import { Clock } from 'lucide-react';
import { CLOCK_ASSET_BASE, GAME_CELLS, TIME_STAGES } from '../../data/gameConfig';

interface ClockCellProps {
  day: number;
  stageIndex: number;
  stageOverrideLabel?: string | null;
  locked?: boolean;
  onAdvanceTime: () => void;
}

/**
 * Cell 20: Self-contained interactive Clock & Day Tracker cell.
 * Displays the current local 16-stage clock illustration and Day counter,
 * advancing time on click (soft-locked during guided Day 1 story beats).
 */
export function ClockCell({
  day,
  stageIndex,
  stageOverrideLabel,
  locked = false,
  onAdvanceTime,
}: ClockCellProps) {
  const cell = GAME_CELLS[20];
  const stage = TIME_STAGES[stageIndex] ?? TIME_STAGES[1];
  const displayStageName = stageOverrideLabel || stage.name;
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const currentSrc = `${CLOCK_ASSET_BASE}${stage.file}`;
  const isImageBroken = failedSrc === currentSrc;

  return (
    <button
      type="button"
      onClick={() => {
        if (!locked) onAdvanceTime();
      }}
      data-cell-id={cell.id}
      data-cell-slot={cell.slot}
      aria-label={`Cell ${cell.id}: ${locked ? 'Time advances with Day 1 story beats.' : 'Advance time.'} Currently Day ${day}, ${displayStageName}`}
      title={
        locked
          ? `Day ${day} · ${displayStageName} (Advances automatically as you complete Day 1 beats)`
          : `Day ${day} · ${displayStageName} (Click to advance time)`
      }
      className={`game-cell relative flex h-full w-full min-h-[120px] min-w-0 flex-col items-center justify-center overflow-hidden p-2 ${
        locked ? 'cursor-default' : 'gel-cell-interactive cursor-pointer'
      }`}
    >
      {/* Top-Left Cell Number */}
      <span
        data-cell-layer="header"
        className="absolute top-1 left-1.5 z-20 text-[11px] font-bold tabular-nums leading-none opacity-80"
      >
        {cell.id}
      </span>

      {/* Clock Visual Layer */}
      <div
        data-cell-layer="visual"
        className="relative flex h-full w-full items-center justify-center overflow-hidden"
      >
        {!isImageBroken ? (
          <img
            src={currentSrc}
            alt={`Game clock — ${displayStageName}`}
            referrerPolicy="no-referrer"
            onError={() => setFailedSrc(currentSrc)}
            className="max-h-full max-w-full object-contain drop-shadow-[0_0_10px_rgba(255,100,255,0.28)]"
          />
        ) : (
          <div className="flex flex-col items-center justify-center gap-1 opacity-75">
            <Clock className="h-8 w-8" aria-hidden="true" />
            <span className="text-[11px] font-semibold">{displayStageName}</span>
          </div>
        )}
      </div>

      {/* Day & Stage Info Layer */}
      <div
        data-cell-layer="info"
        className="pointer-events-none absolute inset-x-1 bottom-1 z-20 flex flex-col items-center justify-center"
      >
        <span className="rounded-lg border border-[var(--accent-primary)] bg-[var(--surface-control)] px-2 py-0.5 text-xs font-bold tabular-nums leading-tight shadow-[var(--glow-btn)] backdrop-blur-sm sm:text-sm">
          D {day}
        </span>
        <span className="mt-0.5 truncate max-w-full text-[10px] font-semibold leading-none opacity-80 cell-hide-tight">
          {displayStageName}
        </span>
      </div>
    </button>
  );
}
