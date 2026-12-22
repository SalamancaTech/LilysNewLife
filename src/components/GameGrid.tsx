import { useState } from 'react';
import {
  BookOpen,
  DoorOpen,
  Image,
  Menu,
  MessageCircle,
  SlidersHorizontal,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';
import { GAME_CELLS } from '../data/gameConfig';
import { getLocationById, getSubLocationById } from '../data/locations';
import { INITIAL_NPCS } from '../data/npcs';
import { isNpcAtLocationAtStage } from '../data/npcSchedules';
import {
  formatSignedTemp,
  getFormattedWeatherModifiers,
  getWeatherEventById,
  getWeatherTempShift,
} from '../data/weather';
import type {
  ActiveLocationState,
  ActiveWeatherState,
  ClothingCategory,
  DiaryEntry,
  FinanceState,
  GameModalId,
  OutfitEvaluation,
  StatusBarState,
  WardrobeState,
} from '../types/game';
import { useStagedSwap } from '../utils/usePresenceTransition';
import { CharacterPortraitCell } from './cells/CharacterPortraitCell';
import { ClockCell } from './cells/ClockCell';
import { DiagonalSplitCell } from './cells/DiagonalSplitCell';
import { DiaryAndNpcCell } from './cells/DiaryAndNpcCell';
import { GameCell } from './cells/GameCell';
import { SceneNpcStrip } from './cells/SceneNpcStrip';
import { StatusCell } from './cells/StatusCell';
import { WeatherIcon } from './WeatherModalView';

interface GameGridProps {
  day: number;
  stageIndex: number;
  statusBars: Record<number, StatusBarState>;
  activeLocation: ActiveLocationState;
  weather: ActiveWeatherState;
  wardrobe: WardrobeState;
  outfitEvaluation: OutfitEvaluation;
  diaryEntries: ReadonlyArray<DiaryEntry>;
  interactingNpcId: string | null;
  isLocationIndoor: boolean;
  sceneImageUrl: string | null;
  finances: FinanceState;
  devMode: boolean;
  cheatMode: boolean;
  onAdvanceTime: () => void;
  onAdjustStatus: (cellId: number, delta: number) => void;
  onEquipClothing: (itemId: string) => void;
  onUnequipClothingSlot: (category: ClothingCategory) => void;
  onCheatAddAllToInventory: () => void;
  onReturnAllInventoryToCloset: () => void;
  onStartNpcInteraction: (npcId: string) => void;
  onEndNpcInteraction: () => void;
  onOpenModal: (modal: GameModalId) => void;
  onInspectNpc: (npcId: string) => void;
}

const STAT_CELL_IDS = [2, 3, 4, 5, 6, 7, 8] as const;

export function GameGrid({
  day,
  stageIndex,
  statusBars,
  activeLocation,
  weather,
  wardrobe,
  outfitEvaluation,
  diaryEntries,
  interactingNpcId,
  isLocationIndoor,
  sceneImageUrl,
  finances,
  devMode,
  cheatMode,
  onAdvanceTime,
  onAdjustStatus,
  onEquipClothing,
  onUnequipClothingSlot,
  onCheatAddAllToInventory,
  onReturnAllInventoryToCloset,
  onStartNpcInteraction,
  onEndNpcInteraction,
  onOpenModal,
  onInspectNpc,
}: GameGridProps) {
  const [failedSceneUrl, setFailedSceneUrl] = useState<string | null>(null);
  const isAtLilyCloset =
    activeLocation.locationId === 1 && activeLocation.subLocationId === '1.2';
  const currentLocation = getLocationById(activeLocation.locationId);
  const currentSubLocation = getSubLocationById(
    currentLocation,
    activeLocation.subLocationId
  );
  const sceneKey = `${activeLocation.locationId}:${activeLocation.subLocationId}`;
  const { displayed: displayedScene, phase: scenePhase } = useStagedSwap(
    {
      location: currentLocation,
      subLocation: currentSubLocation,
      imageUrl: sceneImageUrl,
    },
    sceneKey,
    140,
    240
  );
  const showSceneImage = Boolean(
    displayedScene.imageUrl && failedSceneUrl !== displayedScene.imageUrl
  );
  const weatherDef = getWeatherEventById(weather.eventId);
  const currentTempShift = getWeatherTempShift(isLocationIndoor, weather);
  const weatherModifiers = getFormattedWeatherModifiers(weather);

  const npcsAtCurrentLocation = INITIAL_NPCS.filter((npc) =>
    isNpcAtLocationAtStage(npc, activeLocation.locationId, stageIndex)
  );
  const interactingNpc = interactingNpcId
    ? (INITIAL_NPCS.find((npc) => npc.id === interactingNpcId) ?? null)
    : null;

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
            const mod = outfitEvaluation.statModifiers[cellId];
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
                modifierDelta={mod?.delta ?? 0}
                modifierReasons={mod?.reasons}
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

          {/* Cell 10: Interactive Finances Button with Live Balance */}
          <button
            type="button"
            onClick={() => onOpenModal('finances')}
            data-cell-id={10}
            data-cell-slot="action"
            aria-label={`Cell 10: Finances, current balance $${finances.balance.toLocaleString()}`}
            title={`Finances · $${finances.balance.toLocaleString()} (Click to open ledger)`}
            className="game-cell gel-cell-interactive col-start-3 row-start-4 row-span-2 relative flex h-full w-full min-h-0 min-w-0 cursor-pointer flex-col items-center justify-center gap-0.5 overflow-hidden px-1.5 py-1 text-center"
          >
            <span
              data-cell-layer="header"
              className="absolute top-1 left-1.5 text-[11px] font-bold tabular-nums leading-none opacity-75"
            >
              10
            </span>
            <div
              data-cell-layer="info"
              className="relative z-10 flex max-w-full flex-col items-center justify-center gap-0.5"
            >
              <Wallet className="h-3.5 w-3.5 shrink-0 opacity-90" aria-hidden="true" />
              <span className="max-w-full truncate text-xs font-bold tabular-nums leading-tight sm:text-[13px]">
                ${finances.balance.toLocaleString()}
              </span>
              <span className="max-w-full truncate text-[10px] leading-none opacity-75 cell-hide-tight">
                Finances
              </span>
            </div>
          </button>

          {/* Cell 11: Interactive Characters Roster Button */}
          <GameCell
            cell={GAME_CELLS[11]}
            className="col-start-3 row-start-6 row-span-2"
            icon={<Users className="h-4 w-4" aria-hidden="true" />}
            onClick={() => onOpenModal('characters')}
          />
        </div>

        {/* Left Bottom (70% height): Cell 12 — Character Portrait & Clothing Inventory */}
        <div className="min-h-0 min-w-0">
          <CharacterPortraitCell
            wardrobe={wardrobe}
            outfitEvaluation={outfitEvaluation}
            isAtLilyCloset={isAtLilyCloset}
            cheatMode={cheatMode}
            onEquipItem={onEquipClothing}
            onUnequipSlot={onUnequipClothingSlot}
            onOpenCloset={() => onOpenModal('closet')}
            onCheatAddAllToInventory={onCheatAddAllToInventory}
            onReturnAllInventoryToCloset={onReturnAllInventoryToCloset}
          />
        </div>
      </div>

      {/* MIDDLE COLUMN (50% desktop): Cells 13–17 */}
      <div className="grid min-h-0 min-w-0 grid-rows-[minmax(220px,auto)_minmax(200px,auto)_minmax(116px,auto)] lg:h-full lg:grid-rows-[45%_35%_20%]">
        {/* Middle Top (45% height): Cell 13 — Scene Visual + Docked NPC Portrait Strip */}
        <div className="min-h-0 min-w-0">
          <GameCell cell={GAME_CELLS[13]}>
            <div className="flex flex-1 min-h-0 flex-col justify-between gap-2">
              <div
                data-phase={scenePhase}
                className="subloc-stage-transition flex flex-1 min-h-[112px] flex-col overflow-hidden"
              >
                {showSceneImage && displayedScene.imageUrl ? (
                  <div className="relative flex flex-1 min-h-[112px] flex-col justify-between overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)]">
                    <img
                      src={displayedScene.imageUrl}
                      alt={`${displayedScene.subLocation.name} at ${displayedScene.location.name}`}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedSceneUrl(displayedScene.imageUrl)}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                    <div className="relative z-10 w-full bg-gradient-to-b from-black/75 via-black/35 to-transparent px-3 py-2 text-white">
                      <div className="truncate text-sm font-bold leading-snug">
                        {displayedScene.subLocation.name}
                      </div>
                      <div className="truncate text-xs text-white/80">
                        {displayedScene.location.name}
                        {displayedScene.location.subtitle
                          ? ` · ${displayedScene.location.subtitle}`
                          : ''}
                      </div>
                    </div>

                    <SceneNpcStrip
                      npcs={npcsAtCurrentLocation}
                      interactingNpcId={interactingNpcId}
                      hasSceneImage
                      onSelectNpc={onStartNpcInteraction}
                      onEndInteraction={onEndNpcInteraction}
                    />
                  </div>
                ) : (
                  <div className="flex flex-1 min-h-[112px] flex-col overflow-hidden rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--surface-slot)]">
                    <div className="flex flex-1 min-h-0 items-center justify-center p-3 text-center">
                      <div className="flex flex-col items-center gap-1">
                        <Image className="h-6 w-6 opacity-70" aria-hidden="true" />
                        <span className="text-sm font-bold leading-snug">
                          {displayedScene.subLocation.name}
                        </span>
                        <span className="text-xs text-[var(--ink-muted)]">
                          {displayedScene.location.name}
                          {displayedScene.location.subtitle
                            ? ` · ${displayedScene.location.subtitle}`
                            : ''}
                        </span>
                      </div>
                    </div>

                    <SceneNpcStrip
                      npcs={npcsAtCurrentLocation}
                      interactingNpcId={interactingNpcId}
                      hasSceneImage={false}
                      onSelectNpc={onStartNpcInteraction}
                      onEndInteraction={onEndNpcInteraction}
                    />
                  </div>
                )}
              </div>
              <div className="flex shrink-0 items-center justify-between gap-2">
                <p className="min-w-0 truncate text-xs text-[var(--ink-muted)]">
                  Location {displayedScene.location.id}.{displayedScene.subLocation.number}
                </p>
                <button
                  type="button"
                  onClick={() => onOpenModal('weather')}
                  title={`Day ${weather.day} Weather: ${weatherDef.name} (${formatSignedTemp(currentTempShift)}, Mood: ${weatherDef.moodName})`}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-slot)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:bg-[var(--surface-cell-hover)]"
                >
                  <WeatherIcon kind={weatherDef.icon} className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate max-w-[140px] sm:max-w-none">{weatherDef.name}</span>
                  <span className="tabular-nums opacity-75">
                    {formatSignedTemp(currentTempShift)}
                  </span>
                </button>
              </div>
            </div>
          </GameCell>
        </div>

        {/* Middle Mid (35% height): Cell 14 — Story & Dialogue + Morning Weather Bulletin */}
        <div className="min-h-0 min-w-0">
          <GameCell
            cell={GAME_CELLS[14]}
            icon={<BookOpen className="h-5 w-5" aria-hidden="true" />}
          >
            <div className="flex flex-col gap-2">
              {interactingNpc && (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--accent-primary)] bg-[var(--surface-cell-hover)] px-3 py-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <MessageCircle
                      className="h-4 w-4 shrink-0 text-[var(--ink-primary)]"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-[var(--ink-primary)]">
                        Interacting with {interactingNpc.name}
                      </div>
                      <div className="truncate text-[11px] text-[var(--ink-secondary)]">
                        {interactingNpc.role}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onEndNpcInteraction}
                    className="shrink-0 cursor-pointer rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-control)] px-2.5 py-1 text-[11px] font-bold text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--ink-primary)]"
                  >
                    End Talk
                  </button>
                </div>
              )}

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)] p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--ink-primary)]">
                    <WeatherIcon kind={weatherDef.icon} className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      Day {weather.day} Morning — {weatherDef.name}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenModal('weather')}
                    className="cursor-pointer text-[11px] font-semibold text-[var(--ink-secondary)] hover:underline"
                  >
                    Forecast
                  </button>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {weatherDef.moodSummary}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold text-[var(--ink-muted)]">
                  <span>Mood: {weatherDef.moodName}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {weatherModifiers.map((m) => m.formatted).join(', ')}
                  </span>
                </div>
              </div>
            </div>
          </GameCell>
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
          >
            {isAtLilyCloset || interactingNpc ? (
              <div className="flex flex-wrap items-center justify-center gap-1.5 py-0.5">
                {isAtLilyCloset && (
                  <button
                    type="button"
                    onClick={() => onOpenModal('closet')}
                    className="gel-btn inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold"
                  >
                    <DoorOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Open Lily&apos;s Closet ({wardrobe.closetIds.length})</span>
                  </button>
                )}

                {interactingNpc && (
                  <>
                    <button
                      type="button"
                      onClick={() => onInspectNpc(interactingNpc.id)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)] px-3 py-1.5 text-xs font-bold text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-primary)] hover:bg-[var(--surface-cell-hover)]"
                    >
                      <Users className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{interactingNpc.name}&apos;s Profile</span>
                    </button>
                    <button
                      type="button"
                      onClick={onEndNpcInteraction}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-control)] px-3 py-1.5 text-xs font-bold text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--ink-primary)]"
                    >
                      <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>End Talk</span>
                    </button>
                  </>
                )}
              </div>
            ) : undefined}
          </GameCell>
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

        {/* Right Bottom (75% height): Cell 21 — Daily Event Diary & Interacting NPC Portrait */}
        <div className="min-h-0 min-w-0">
          <DiaryAndNpcCell
            day={day}
            diaryEntries={diaryEntries}
            interactingNpc={interactingNpc}
            onInspectNpc={onInspectNpc}
            onEndInteraction={onEndNpcInteraction}
          />
        </div>
      </div>
    </main>
  );
}
