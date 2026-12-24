import { Compass, Map } from 'lucide-react';
import { GAME_CELLS } from '../../data/gameConfig';

interface DiagonalSplitCellProps {
  currentLocationName: string;
  currentSubLocationName: string;
  areaCount: number;
  highlightMap?: boolean;
  highlightAreas?: boolean;
  onOpenMap: () => void;
  onOpenSubLocations: () => void;
}

/**
 * Self-contained diagonal split wrapper for Cell 18 (Map) and Cell 19 (Areas).
 * Each triangle is an independent interactive button with safe inset content anchors,
 * optional subtle Day 1 next-stop glow guidance, and a crisp hairline SVG diagonal divider.
 */
export function DiagonalSplitCell({
  currentLocationName,
  currentSubLocationName,
  areaCount,
  highlightMap = false,
  highlightAreas = false,
  onOpenMap,
  onOpenSubLocations,
}: DiagonalSplitCellProps) {
  const mapCell = GAME_CELLS[18];
  const subLocCell = GAME_CELLS[19];

  return (
    <div className="relative h-full w-full min-h-[120px] min-w-0 overflow-hidden border border-[var(--border-cell)] bg-[var(--surface-cell)] shadow-[var(--glow-cell-inset)]">
      {/* Cell 18: Top-Left Triangle (Map) */}
      <button
        type="button"
        onClick={onOpenMap}
        data-cell-id={mapCell.id}
        data-cell-slot={mapCell.slot}
        aria-label={`Cell ${mapCell.id}: Map. Currently at ${currentLocationName}${highlightMap ? '. Recommended next stop' : ''}`}
        title={
          highlightMap
            ? `Next stop on Map · Currently at ${currentLocationName}`
            : `Map · Currently at ${currentLocationName}`
        }
        className="clip-diag-top-left gel-cell-interactive absolute inset-0 flex h-full w-full cursor-pointer items-start justify-start p-2.5 text-left"
      >
        <div
          data-cell-layer="visual"
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${
            highlightMap ? 'day1-nav-glow-wash' : ''
          }`}
        />
        <div
          data-cell-layer="info"
          className="relative z-10 flex max-w-[68%] flex-col items-start gap-0.5"
        >
          <span className="flex items-center gap-1 text-xs font-bold tabular-nums leading-none">
            <span>{mapCell.id}</span>
            <Map className="h-3.5 w-3.5 opacity-85 shrink-0" aria-hidden="true" />
          </span>
          <span className="truncate text-[11px] font-semibold leading-tight text-[var(--ink-secondary)] sm:text-xs">
            {mapCell.label}
          </span>
          {highlightMap && (
            <span className="text-[10px] font-extrabold leading-none text-[var(--accent-primary)]">
              Next →
            </span>
          )}
        </div>
      </button>

      {/* Cell 19: Bottom-Right Triangle (Areas / Sub-Locations) */}
      <button
        type="button"
        onClick={onOpenSubLocations}
        data-cell-id={subLocCell.id}
        data-cell-slot={subLocCell.slot}
        aria-label={`Cell ${subLocCell.id}: Areas in ${currentLocationName}. Currently in ${currentSubLocationName}${highlightAreas ? '. Recommended next room' : ''}`}
        title={
          highlightAreas
            ? `Next room inside Areas (${areaCount}) · Currently in ${currentSubLocationName}`
            : `Areas (${areaCount}) · ${currentSubLocationName}`
        }
        className="clip-diag-bottom-right gel-cell-interactive absolute inset-0 flex h-full w-full cursor-pointer items-end justify-end p-2.5 text-right"
      >
        <div
          data-cell-layer="visual"
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${
            highlightAreas ? 'day1-nav-glow-wash' : ''
          }`}
        />
        <div
          data-cell-layer="info"
          className="relative z-10 flex max-w-[74%] flex-col items-end gap-0.5"
        >
          {highlightAreas && (
            <span className="text-[10px] font-extrabold leading-none text-[var(--accent-primary)]">
              Next →
            </span>
          )}
          <span className="truncate text-[11px] font-semibold leading-tight text-[var(--ink-secondary)] sm:text-xs">
            Areas
          </span>
          <span className="flex items-center gap-1 text-xs font-bold tabular-nums leading-none">
            <Compass className="h-3.5 w-3.5 opacity-85 shrink-0" aria-hidden="true" />
            <span>{subLocCell.id}</span>
          </span>
        </div>
      </button>

      {/* Crisp Hairline Diagonal Divider */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        preserveAspectRatio="none"
        viewBox="0 0 100 100"
      >
        <line
          x1="100"
          y1="0"
          x2="0"
          y2="100"
          stroke="var(--border-cell)"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}
