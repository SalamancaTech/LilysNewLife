import { useMemo, useState } from 'react';
import {
  BookOpen,
  DoorOpen,
  Image,
  Menu,
  MessageCircle,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';
import { GAME_CELLS, TIME_STAGES } from '../data/gameConfig';
import { getLocationById, getSubLocationById } from '../data/locations';
import { INITIAL_NPCS } from '../data/npcs';
import { isNpcAtLocationAtStage } from '../data/npcSchedules';
import { INTENT_OPTIONS, STANCE_OPTIONS } from '../data/stanceMatrix';
import {
  formatSignedTemp,
  getWeatherEventById,
  getWeatherTempShift,
} from '../data/weather';
import {
  type Day1ContextualPanelConfig,
  getArchetypeById,
  getDay1ClockBadgeLabel,
} from '../data/day1Path';
import type {
  ActiveLocationState,
  ActiveWeatherState,
  ClothingCategory,
  Day1StoryState,
  DiaryEntry,
  FinanceState,
  GameModalId,
  IntentId,
  NavigationGuide,
  OutfitEvaluation,
  StanceId,
  StanceMatrixChoice,
  StanceMatrixResult,
  StatusBarState,
  WardrobeState,
} from '../types/game';
import {
  resolveGithubLocationBackdrop,
  useGithubAssetRevision,
  type NpcMood,
} from '../utils/githubAssets';
import { useStagedSwap } from '../utils/usePresenceTransition';
import { CharacterPortraitCell } from './cells/CharacterPortraitCell';
import { ClockCell } from './cells/ClockCell';
import { DiagonalSplitCell } from './cells/DiagonalSplitCell';
import { DiaryAndNpcCell } from './cells/DiaryAndNpcCell';
import { GameCell } from './cells/GameCell';
import { SceneNpcStrip } from './cells/SceneNpcStrip';
import { StanceMatrixActionCell } from './cells/StanceMatrixActionCell';
import { StanceMatrixWheel } from './cells/StanceMatrixWheel';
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
  selectedStance: StanceId | null;
  selectedIntent: IntentId | null;
  stanceMatrixLoading: boolean;
  stanceMatrixError: string | null;
  stanceMatrixResult: StanceMatrixResult | null;
  day1Story: Day1StoryState;
  navigationGuide: NavigationGuide;
  contextualPanel: Day1ContextualPanelConfig | null;
  latestActionBeat: {
    id: string;
    pairLabel: string;
    text: string;
    targetName?: string;
    statFocus: string;
    effectSummary?: string;
    effectTone?: 'positive' | 'mixed' | 'negative';
  } | null;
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
  onSelectStance: (stance: StanceId | null) => void;
  onSelectIntent: (intent: IntentId | null) => void;
  onSubmitStanceMatrix: () => void;
  onUseScriptedFallback: () => void;
  onContextualAction: (actionId: string) => void;
  onChooseStanceOption: (option: StanceMatrixChoice) => void;
  onResetStanceMatrix: () => void;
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
  selectedStance,
  selectedIntent,
  stanceMatrixLoading,
  stanceMatrixError,
  stanceMatrixResult,
  day1Story,
  navigationGuide,
  contextualPanel,
  latestActionBeat,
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
  onSelectStance,
  onSelectIntent,
  onSubmitStanceMatrix,
  onUseScriptedFallback,
  onContextualAction,
  onChooseStanceOption,
  onResetStanceMatrix,
  onOpenModal,
  onInspectNpc,
}: GameGridProps) {
  useGithubAssetRevision();
  const [failedSceneUrls, setFailedSceneUrls] = useState<Record<string, boolean>>({});
  const archetypeDef = getArchetypeById(day1Story.archetype);
  const clockStageOverride = getDay1ClockBadgeLabel(day1Story);
  const currentStageName =
    clockStageOverride ?? (TIME_STAGES[stageIndex]?.name ?? 'Dawn-1');
  const currentStoryBeat = day1Story.storyLog[0] ?? null;
  const isClockLocked = day1Story.active && !devMode;
  const isAtLilyCloset =
    activeLocation.locationId === 1 && activeLocation.subLocationId === '1.2';
  const currentLocation = getLocationById(activeLocation.locationId);
  const currentSubLocation = getSubLocationById(
    currentLocation,
    activeLocation.subLocationId
  );

  // Resolve local scene image first, falling back seamlessly to GitHub location/sub-location backdrops
  const githubBackdropUrl = resolveGithubLocationBackdrop(
    currentLocation.slug,
    currentSubLocation.slug
  );
  const resolvedSceneImageUrl =
    sceneImageUrl && !failedSceneUrls[sceneImageUrl]
      ? sceneImageUrl
      : githubBackdropUrl && !failedSceneUrls[githubBackdropUrl]
        ? githubBackdropUrl
        : null;

  const sceneKey = `${activeLocation.locationId}:${activeLocation.subLocationId}`;
  const { displayed: displayedScene, phase: scenePhase } = useStagedSwap(
    {
      location: currentLocation,
      subLocation: currentSubLocation,
      imageUrl: resolvedSceneImageUrl,
    },
    sceneKey,
    140,
    240
  );
  const showSceneImage = Boolean(
    displayedScene.imageUrl && !failedSceneUrls[displayedScene.imageUrl]
  );
  const weatherDef = getWeatherEventById(weather.eventId);
  const currentTempShift = getWeatherTempShift(isLocationIndoor, weather);

  // Day 1 next-stop subtle glow cues (Map Cell 18 vs. Areas Cell 19 vs. Closet quick-open)
  const needsMapTravel =
    navigationGuide.active &&
    navigationGuide.recommendedLocationIds.length > 0 &&
    !navigationGuide.recommendedLocationIds.includes(activeLocation.locationId);
  const needsRoomChange =
    navigationGuide.active &&
    !needsMapTravel &&
    navigationGuide.recommendedSubLocationIds.length > 0 &&
    !navigationGuide.recommendedSubLocationIds.includes(activeLocation.subLocationId);
  const needsClosetOpen =
    navigationGuide.active &&
    isAtLilyCloset &&
    day1Story.segment === 'intro' &&
    day1Story.slot === 2;

  const npcsAtCurrentLocation = INITIAL_NPCS.filter((npc) =>
    isNpcAtLocationAtStage(npc, activeLocation.locationId, stageIndex)
  );
  const interactingNpc = interactingNpcId
    ? (INITIAL_NPCS.find((npc) => npc.id === interactingNpcId) ?? null)
    : null;

  const activeNpcMood: NpcMood =
    interactingNpc && latestActionBeat?.targetName === interactingNpc.name
      ? latestActionBeat.effectTone === 'positive'
        ? 'positive'
        : latestActionBeat.effectTone === 'negative'
          ? 'negative'
          : 'neutral'
      : 'neutral';

  const stanceWheelItems = useMemo(
    () =>
      STANCE_OPTIONS.map((s) => ({
        id: s.id,
        label: s.label,
        tooltip: `${s.vibe} ${s.statSynergy} · Risk: ${s.riskProfile} · Best: ${s.bestTargets.join(', ')}`,
      })),
    []
  );

  const intentWheelItems = useMemo(
    () =>
      INTENT_OPTIONS.map((i) => ({
        id: i.id,
        label: i.label,
        tooltip: i.verbs,
      })),
    []
  );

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
      <div className="grid min-h-0 min-w-0 grid-rows-[minmax(220px,auto)_minmax(190px,auto)_minmax(180px,auto)] lg:h-full lg:grid-rows-[42%_32%_26%]">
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
                      key={displayedScene.imageUrl}
                      src={displayedScene.imageUrl}
                      alt={`${displayedScene.subLocation.name} at ${displayedScene.location.name}`}
                      referrerPolicy="no-referrer"
                      onError={() => {
                        const failed = displayedScene.imageUrl;
                        if (failed) {
                          setFailedSceneUrls((prev) =>
                            prev[failed] ? prev : { ...prev, [failed]: true }
                          );
                        }
                      }}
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
                <div className="flex shrink-0 items-center gap-1.5">
                  {isAtLilyCloset && (
                    <button
                      type="button"
                      onClick={() => onOpenModal('closet')}
                      className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-[var(--accent-primary)] bg-[var(--surface-control)] px-2 py-0.5 text-[11px] font-bold text-[var(--ink-primary)] shadow-[var(--glow-btn)] transition-colors hover:bg-[var(--surface-cell-hover)] ${
                        needsClosetOpen ? 'day1-nav-glow-ring' : ''
                      }`}
                    >
                      <DoorOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Closet ({wardrobe.closetIds.length})</span>
                    </button>
                  )}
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
            </div>
          </GameCell>
        </div>

        {/* Middle Mid (32% height): Cell 14 — Current Story & Active Dialogue Only */}
        <div className="min-h-0 min-w-0">
          <GameCell
            cell={GAME_CELLS[14]}
            icon={<BookOpen className="h-5 w-5" aria-hidden="true" />}
          >
            <div className="flex flex-col gap-2">
              {navigationGuide.active && (
                <div className="border-b border-[var(--border-subtle)] pb-1.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-bold text-[var(--ink-primary)]">
                    <span>{navigationGuide.segmentLabel}</span>
                    {archetypeDef && (
                      <>
                        <span className="font-normal text-[var(--ink-muted)]" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-[var(--ink-secondary)]">
                          Archetype: {archetypeDef.label}
                        </span>
                      </>
                    )}
                    {day1Story.activeBuffLabel && (
                      <>
                        <span className="font-normal text-[var(--ink-muted)]" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-[var(--ink-muted)]">
                          {day1Story.activeBuffLabel}
                        </span>
                      </>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs font-semibold leading-snug text-[var(--ink-secondary)]">
                    <span>{navigationGuide.objectiveSummary}</span>
                    {needsMapTravel && (
                      <span className="ml-1.5 font-bold text-[var(--accent-primary)]">
                        · Open Map (18)
                      </span>
                    )}
                    {needsRoomChange && (
                      <span className="ml-1.5 font-bold text-[var(--accent-primary)]">
                        · Open Areas (19)
                      </span>
                    )}
                  </p>
                </div>
              )}

              {interactingNpc && (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--accent-primary)] bg-[var(--surface-cell-hover)] px-3 py-1.5">
                  <div className="flex min-w-0 items-center gap-2">
                    <MessageCircle
                      className="h-3.5 w-3.5 shrink-0 text-[var(--ink-primary)]"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <span className="truncate text-xs font-bold text-[var(--ink-primary)]">
                        {interactingNpc.name}
                      </span>
                      <span className="mx-1.5 text-[11px] text-[var(--ink-muted)]" aria-hidden="true">
                        ·
                      </span>
                      <span className="truncate text-[11px] text-[var(--ink-secondary)]">
                        {interactingNpc.role}
                      </span>
                    </div>
                  </div>
                  {!day1Story.active && (
                    <button
                      type="button"
                      onClick={onEndNpcInteraction}
                      className="shrink-0 cursor-pointer rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-control)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--ink-primary)]"
                    >
                      End Talk
                    </button>
                  )}
                </div>
              )}

              {currentStoryBeat && (
                <article className="rounded-xl border border-[var(--accent-primary)]/70 bg-[var(--surface-slot)] px-3 py-2.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                    <span className="text-xs font-bold text-[var(--ink-primary)]">
                      {currentStoryBeat.title}
                    </span>
                    {currentStoryBeat.speaker && (
                      <span className="text-[11px] font-semibold text-[var(--ink-muted)]">
                        {currentStoryBeat.speaker}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {currentStoryBeat.body}
                  </p>
                  {currentStoryBeat.outcome && (
                    <p
                      className={`mt-1.5 text-[11px] font-bold tabular-nums ${
                        currentStoryBeat.tone === 'success'
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : currentStoryBeat.tone === 'warning'
                            ? 'text-amber-700 dark:text-amber-300'
                            : 'text-[var(--ink-muted)]'
                      }`}
                    >
                      {currentStoryBeat.outcome}
                    </p>
                  )}
                </article>
              )}

              {latestActionBeat && (
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-cell-hover)] px-3 py-2">
                  <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-[var(--ink-muted)]">
                    <span className="inline-flex items-center gap-1 text-[var(--ink-primary)]">
                      <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>
                        {latestActionBeat.pairLabel}
                        {latestActionBeat.targetName
                          ? ` → ${latestActionBeat.targetName}`
                          : ''}
                      </span>
                    </span>
                    <span className="uppercase">{latestActionBeat.statFocus}</span>
                  </div>
                  <p className="mt-1 text-xs font-semibold leading-relaxed text-[var(--ink-primary)]">
                    “{latestActionBeat.text}”
                  </p>
                  {latestActionBeat.effectSummary && (
                    <p
                      className={`mt-1.5 text-[11px] font-bold tabular-nums ${
                        latestActionBeat.effectTone === 'positive'
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : latestActionBeat.effectTone === 'negative'
                            ? 'text-amber-700 dark:text-amber-300'
                            : 'text-[var(--ink-muted)]'
                      }`}
                    >
                      {latestActionBeat.effectSummary}
                    </p>
                  )}
                </div>
              )}

              {!currentStoryBeat && !latestActionBeat && (
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)]/75 px-3 py-2.5">
                  <div className="text-xs font-bold text-[var(--ink-primary)]">
                    {currentSubLocation.name} · {currentLocation.name}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {interactingNpc
                      ? `Choose a Stance (15) and Intent (17) to speak with ${interactingNpc.name}.`
                      : 'Choose a Stance (15) and Intent (17) to act in this scene, or select someone nearby to talk.'}
                  </p>
                </div>
              )}
            </div>
          </GameCell>
        </div>

        {/* Middle Bottom (26% height): Cells 15 (Stances), 16 (Submit / Contextual Actions), 17 (Intents) */}
        <div className="grid min-h-0 min-w-0 grid-cols-[27%_46%_27%]">
          <StanceMatrixWheel
            cellId={15}
            title="Stance"
            hubLabel="STANCE"
            options={stanceWheelItems}
            selectedId={selectedStance}
            onSelect={onSelectStance}
          />
          <StanceMatrixActionCell
            selectedStance={selectedStance}
            selectedIntent={selectedIntent}
            isLoading={stanceMatrixLoading}
            error={stanceMatrixError}
            result={stanceMatrixResult}
            contextualPanel={contextualPanel}
            onContextualAction={onContextualAction}
            onUseScriptedFallback={onUseScriptedFallback}
            onOpenAiSettings={() => onOpenModal('pause-ai-settings')}
            onSubmit={onSubmitStanceMatrix}
            onChooseOption={onChooseStanceOption}
            onReset={onResetStanceMatrix}
          />
          <StanceMatrixWheel
            cellId={17}
            title="Intent"
            hubLabel="INTENT"
            options={intentWheelItems}
            selectedId={selectedIntent}
            onSelect={onSelectIntent}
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
            highlightMap={needsMapTravel}
            highlightAreas={needsRoomChange}
            onOpenMap={() => onOpenModal('map')}
            onOpenSubLocations={() => onOpenModal('sub-locations')}
          />
          <ClockCell
            day={day}
            stageIndex={stageIndex}
            stageOverrideLabel={clockStageOverride}
            locked={isClockLocked}
            onAdvanceTime={onAdvanceTime}
          />
        </div>

        {/* Right Bottom (75% height): Cell 21 — Daily Event Diary & Interacting NPC Portrait */}
        <div className="min-h-0 min-w-0">
          <DiaryAndNpcCell
            day={day}
            currentStageName={currentStageName}
            diaryEntries={diaryEntries}
            interactingNpc={interactingNpc}
            npcMood={activeNpcMood}
            onInspectNpc={onInspectNpc}
            onEndInteraction={onEndNpcInteraction}
          />
        </div>
      </div>
    </main>
  );
}
