import { useState } from 'react';
import {
  BookOpen,
  Image,
  LayoutList,
  Menu,
  Shirt,
  SlidersHorizontal,
  Sparkles,
  UserRound,
  Users,
} from 'lucide-react';
import { GAME_CELLS } from '../data/gameConfig';
import { getLocationById, getSubLocationById } from '../data/locations';
import type { ActiveLocationState, GameModalId, StatusBarState } from '../types/game';
import { ClockCell } from './cells/ClockCell';
import { DiagonalSplitCell } from './cells/DiagonalSplitCell';
import { GameCell } from './cells/GameCell';
import { StatusCell } from './cells/StatusCell';

interface GameGridProps {
  day: number;
  stageIndex: number;
  statusBars: Record<number, StatusBarState>;
  activeLocation: ActiveLocationState;
  sceneImageUrl: string | null;
  devMode: boolean;
  onAdvanceTime: () => void;
  onAdjustStatus: (cellId: number, delta: number) => void;
  onOpenModal: (modal: GameModalId) => void;
}

const STAT_CELL_IDS = [2, 3, 4, 5, 6, 7, 8] as const;

export function GameGrid({
  day,
  stageIndex,
  statusBars,
  activeLocation,
  sceneImageUrl,
  devMode,
  onAdvanceTime,
  onAdjustStatus,
  onOpenModal,
}: GameGridProps) {
  const [failedSceneUrl, setFailedSceneUrl] = useState<string | null>(null);
  const currentLocation = getLocationById(activeLocation.locationId);
  const currentSubLocation = getSubLocationById(
    currentLocation,
    activeLocation.subLocationId
  );
  const showSceneImage = Boolean(sceneImageUrl && failedSceneUrl !== sceneImageUrl);

  return (
    <main
      aria-label="Main game interface"
      className="relative z-10 grid min-h-dvh w-full grid-cols-1 lg:h-dvh lg:w-screen lg:grid-cols-[25%_50%_25%] lg:overflow-hidden"
    >
      {/* LEFT COLUMN (25% desktop): Cells 1–12 */}
      <div className="grid min-h-0 min-w-0 grid-rows-[minmax(224px,auto)_minmax(260px,1fr)] lg:h-full lg:grid-rows-[30%_70%]">
        {/* Left Top Cluster (30% height): Cells 1–11 */}
        <div className="grid min-h-0 min-w-0 grid-cols-[12%_58%_30%] grid-rows-7 lg:grid-cols-[10%_60%_30%]">
          {/* Cell 1: Vertical Location Temperature Gauge */}
          {(() => {
            const tempBar = statusBars[1];
            return (
              <StatusCell
                cellId={1}
                label={tempBar.label}
                fullName={tempBar.fullName}
                focus={tempBar.focus}
                kind={tempBar.kind}
                value={tempBar.value}
                max={tempBar.max}
                step={tempBar.step}
                displayMode={tempBar.displayMode}
                orientation="vertical"
                showControls={devMode}
                onAdjust={(delta) => onAdjustStatus(1, delta)}
                className="col-start-1 row-start-1 row-span-7"
              />
            );
          })()}

          {/* Cells 2–8: Core Attributes (Confidence, Wit, Grace, Intimidation, Vitality, NBA, Will) */}
          {STAT_CELL_IDS.map((cellId, index) => {
            const bar = statusBars[cellId];
            return (
              <StatusCell
                key={cellId}
                cellId={cellId}
                label={bar.label}
                fullName={bar.fullName}
                focus={bar.focus}
                kind={bar.kind}
                value={bar.value}
                max={bar.max}
                step={bar.step}
                displayMode={bar.displayMode}
                showControls={devMode}
                onAdjust={(delta) => onAdjustStatus(cellId, delta)}
                className={`col-start-2 ${
                  index === 0
                    ? 'row-start-1'
                    : index === 1
                      ? 'row-start-2'
                      : index === 2
                        ? 'row-start-3'
                        : index === 3
                          ? 'row-start-4'
                          : index === 4
                            ? 'row-start-5'
                            : index === 5
                              ? 'row-start-6'
                              : 'row-start-7'
                }`}
              />
            );
          })}

          {/* Cell 9: Interactive Menu Button */}
          <GameCell
            cell={GAME_CELLS[9]}
            className="col-start-3 row-start-1 row-span-3"
            icon={<Menu className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />}
            onClick={() => onOpenModal('pause')}
          />

          {/* Cell 10: Interactive Clothing Button */}
          <GameCell
            cell={GAME_CELLS[10]}
            className="col-start-3 row-start-4 row-span-2"
            icon={<Shirt className="h-4 w-4" aria-hidden="true" />}
            onClick={() => onOpenModal('clothing')}
          />

          {/* Cell 11: Interactive Characters Button */}
          <GameCell
            cell={GAME_CELLS[11]}
            className="col-start-3 row-start-6 row-span-2"
            icon={<Users className="h-4 w-4" aria-hidden="true" />}
            onClick={() => onOpenModal('characters')}
          />
        </div>

        {/* Left Bottom (70% height): Cell 12 — Character Portrait */}
        <div className="min-h-0 min-w-0">
          <GameCell
            cell={GAME_CELLS[12]}
            icon={<UserRound className="h-7 w-7" aria-hidden="true" />}
          />
        </div>
      </div>

      {/* MIDDLE COLUMN (50% desktop): Cells 13–17 */}
      <div className="grid min-h-0 min-w-0 grid-rows-[minmax(220px,auto)_minmax(200px,auto)_minmax(116px,auto)] lg:h-full lg:grid-rows-[45%_35%_20%]">
        {/* Middle Top (45% height): Cell 13 — Scene Visual */}
        <div className="min-h-0 min-w-0">
          <GameCell cell={GAME_CELLS[13]}>
            <div className="flex flex-1 min-h-0 flex-col justify-between gap-2">
              {showSceneImage && sceneImageUrl ? (
                <div className="relative flex flex-1 min-h-[72px] items-end overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)]">
                  <img
                    src={sceneImageUrl}
                    alt={`${currentSubLocation.name} at ${currentLocation.name}`}
                    referrerPolicy="no-referrer"
                    onError={() => setFailedSceneUrl(sceneImageUrl)}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <div className="relative z-10 w-full bg-gradient-to-t from-black/75 via-black/35 to-transparent px-3 py-2 text-white">
                    <div className="truncate text-sm font-bold leading-snug">
                      {currentSubLocation.name}
                    </div>
                    <div className="truncate text-xs text-white/80">
                      {currentLocation.name}
                      {currentLocation.subtitle ? ` · ${currentLocation.subtitle}` : ''}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-1 min-h-[72px] items-center justify-center rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--surface-slot)] p-3 text-center">
                  <div className="flex flex-col items-center gap-1.5">
                    <Image className="h-7 w-7 opacity-70" aria-hidden="true" />
                    <span className="text-sm font-bold leading-snug">
                      {currentSubLocation.name}
                    </span>
                    <span className="text-xs text-[var(--ink-muted)]">
                      {currentLocation.name}
                      {currentLocation.subtitle ? ` · ${currentLocation.subtitle}` : ''}
                    </span>
                  </div>
                </div>
              )}
              <p className="shrink-0 truncate text-xs text-[var(--ink-muted)]">
                Location {currentLocation.id}.{currentSubLocation.number} · Scene assets ready
              </p>
            </div>
          </GameCell>
        </div>

        {/* Middle Mid (35% height): Cell 14 — Story & Dialogue */}
        <div className="min-h-0 min-w-0">
          <GameCell
            cell={GAME_CELLS[14]}
            icon={<BookOpen className="h-5 w-5" aria-hidden="true" />}
          />
        </div>

        {/* Middle Bottom (20% height): Cells 15, 16, 17 */}
        <div className="grid min-h-0 min-w-0 grid-cols-[25%_50%_25%]">
          <GameCell
            cell={GAME_CELLS[15]}
            icon={<SlidersHorizontal className="h-4 w-4" aria-hidden="true" />}
          />
          <GameCell
            cell={GAME_CELLS[16]}
            icon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
          />
          <GameCell
            cell={GAME_CELLS[17]}
            icon={<SlidersHorizontal className="h-4 w-4" aria-hidden="true" />}
          />
        </div>
      </div>

      {/* RIGHT COLUMN (25% desktop): Cells 18–21 */}
      <div className="grid min-h-0 min-w-0 grid-rows-[minmax(144px,auto)_minmax(240px,1fr)] lg:h-full lg:grid-rows-[25%_75%]">
        {/* Right Top (25% height): Cells 18 & 19 (Diagonal) + Cell 20 (Clock) */}
        <div className="grid min-h-0 min-w-0 grid-cols-2">
          <DiagonalSplitCell
            currentLocationName={currentLocation.name}
            currentSubLocationName={currentSubLocation.name}
            areaCount={currentLocation.subLocations.length}
            onOpenMap={() => onOpenModal('map')}
            onOpenSubLocations={() => onOpenModal('sub-locations')}
          />
          <ClockCell
            day={day}
            stageIndex={stageIndex}
            onAdvanceTime={onAdvanceTime}
          />
        </div>

        {/* Right Bottom (75% height): Cell 21 — Side Context */}
        <div className="min-h-0 min-w-0">
          <GameCell
            cell={GAME_CELLS[21]}
            icon={<LayoutList className="h-6 w-6" aria-hidden="true" />}
          />
        </div>
      </div>
    </main>
  );
}
