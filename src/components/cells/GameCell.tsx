import type { ReactNode } from 'react';
import type { CellDefinition } from '../../types/game';

interface GameCellProps {
  cell: CellDefinition;
  className?: string;
  icon?: ReactNode;
  onClick?: () => void;
  visual?: ReactNode;
  children?: ReactNode;
}

/**
 * Self-contained cell primitive for Lily's Life 21-cell HUD.
 * Enforces strict box isolation (min-w-0, min-h-0, overflow-hidden, container-type: size)
 * and separates dedicated visual and information layers inside each numbered region.
 */
export function GameCell({
  cell,
  className = '',
  icon,
  onClick,
  visual,
  children,
}: GameCellProps) {
  const baseClasses = `game-cell relative flex min-h-0 min-w-0 h-full w-full overflow-hidden ${className}`;

  // Cell 1: Vertical compact rail
  if (cell.slot === 'rail') {
    return (
      <section
        data-cell-id={cell.id}
        data-cell-slot={cell.slot}
        aria-label={`Cell ${cell.id}: ${cell.label}`}
        title={`Cell ${cell.id} · ${cell.label}`}
        className={`${baseClasses} flex-col items-center justify-between py-1.5 px-1`}
      >
        <span
          data-cell-layer="header"
          className="text-xs font-bold tabular-nums leading-none opacity-90"
        >
          {cell.id}
        </span>
        <div
          data-cell-layer="visual"
          className="my-1.5 w-1.5 flex-1 rounded-full bg-[var(--surface-slot)] border border-[var(--border-subtle)]"
        />
        <span
          data-cell-layer="info"
          className="text-[10px] leading-none opacity-70 [writing-mode:vertical-rl] rotate-180 select-none truncate max-h-14"
        >
          Rail
        </span>
      </section>
    );
  }

  // Cells 2–8: Compact single-row stat/attribute slot
  if (cell.slot === 'stat') {
    return (
      <section
        data-cell-id={cell.id}
        data-cell-slot={cell.slot}
        aria-label={`Cell ${cell.id}: ${cell.label}`}
        className={`${baseClasses} items-center justify-between gap-2 px-2.5 py-1`}
      >
        {/* Background visual fill layer ready for future progress bar width */}
        <div
          data-cell-layer="visual"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[var(--surface-slot)] opacity-45"
        />

        <div
          data-cell-layer="header"
          className="relative z-10 flex min-w-0 items-center gap-1.5 text-xs sm:text-[13px] leading-none"
        >
          <span className="font-bold tabular-nums shrink-0">{cell.id}</span>
          <span aria-hidden="true" className="opacity-50 shrink-0">
            ·
          </span>
          <span className="truncate font-semibold">{cell.label}</span>
        </div>

        <div
          data-cell-layer="info"
          className="relative z-10 flex shrink-0 items-center gap-2"
        >
          <div className="hidden sm:block h-1.5 w-12 overflow-hidden rounded-full border border-[var(--border-subtle)] bg-[var(--surface-control)]">
            <div className="h-full w-0 bg-[var(--accent-primary)] transition-all duration-200" />
          </div>
          <span className="text-[11px] tabular-nums opacity-75">--</span>
        </div>
      </section>
    );
  }

  // Cells 9, 10, 11: Interactive action buttons (Menu, Clothing, Characters)
  if (cell.slot === 'action') {
    return (
      <button
        type="button"
        onClick={onClick}
        data-cell-id={cell.id}
        data-cell-slot={cell.slot}
        aria-label={`Cell ${cell.id}: ${cell.label}`}
        className={`${baseClasses} gel-cell-interactive cursor-pointer flex-col items-center justify-center gap-1 px-2 py-1.5 text-center`}
      >
        <div
          data-cell-layer="visual"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          {visual}
        </div>
        <span
          data-cell-layer="header"
          className="absolute top-1 left-1.5 text-[11px] font-bold tabular-nums leading-none opacity-75"
        >
          {cell.id}
        </span>
        <div
          data-cell-layer="info"
          className="relative z-10 flex flex-col items-center justify-center gap-0.5 min-w-0 max-w-full"
        >
          {icon && <span className="opacity-90 shrink-0">{icon}</span>}
          <span className="w-full truncate text-xs font-semibold leading-tight sm:text-[13px]">
            {cell.label}
          </span>
        </div>
      </button>
    );
  }

  // Standard multi-layer module cells (Cells 12, 13, 14, 15, 16, 17, 21)
  const isScrollable = cell.slot === 'narrative' || cell.slot === 'sidebar';
  const isVisualPrimary = cell.slot === 'portrait' || cell.slot === 'stage';

  return (
    <section
      data-cell-id={cell.id}
      data-cell-slot={cell.slot}
      aria-label={`Cell ${cell.id}: ${cell.label}`}
      className={`${baseClasses} flex-col`}
    >
      {/* Dedicated Visual Layer */}
      <div
        data-cell-layer="visual"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {visual}
      </div>

      {/* Quiet Unboxed Cell Header Strip */}
      <header
        data-cell-layer="header"
        className="relative z-10 flex shrink-0 items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-3 py-1.5 text-xs"
      >
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="font-bold tabular-nums shrink-0">{cell.id}</span>
          <span aria-hidden="true" className="opacity-50 shrink-0">
            ·
          </span>
          <span className="truncate font-semibold text-[var(--ink-secondary)]">
            {cell.label}
          </span>
        </div>
      </header>

      {/* Bounded Information / Content Slot */}
      <div
        data-cell-layer="info"
        className={`relative z-10 flex flex-1 min-h-0 flex-col p-3 ${
          isScrollable ? 'cell-scroll overflow-y-auto' : 'overflow-hidden'
        }`}
      >
        {children ?? (
          <div className="flex flex-1 min-h-0 flex-col justify-between gap-2">
            {isVisualPrimary && (
              <div className="flex flex-1 min-h-[72px] items-center justify-center rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--surface-slot)] p-3 text-center">
                <div className="flex flex-col items-center gap-1.5 max-w-[26ch]">
                  {icon && <span className="opacity-70">{icon}</span>}
                  <span className="text-xs font-semibold opacity-85">{cell.visualHint}</span>
                </div>
              </div>
            )}

            <div
              className={`flex flex-col justify-center ${
                isVisualPrimary ? 'shrink-0 pt-1' : 'flex-1 items-center text-center'
              }`}
            >
              {!isVisualPrimary && icon && (
                <span className="mb-1 opacity-70 cell-hide-tight">{icon}</span>
              )}
              <p className="text-xs leading-relaxed text-[var(--ink-muted)] cell-hide-narrow">
                {cell.infoHint}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
