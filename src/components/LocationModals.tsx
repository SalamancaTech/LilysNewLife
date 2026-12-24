import { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  ChevronRight,
  Compass,
  Info,
  List,
  Lock,
  Map as MapIcon,
  MapPin,
  Search,
  Thermometer,
  Trees,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import {
  GAME_LOCATIONS,
  getLocationById,
  getSubLocationById,
  MAP_HOTSPOTS,
  MAP_IMAGE_HEIGHT,
  MAP_IMAGE_PATH,
  MAP_IMAGE_WIDTH,
} from '../data/locations';
import { getNpcAssetPaths, INITIAL_NPCS } from '../data/npcs';
import { useGithubAssetRevision } from '../utils/githubAssets';
import {
  getTimeSegmentFromStageIndex,
  isNpcAtLocationAtStage,
  TIME_SEGMENT_LABELS,
} from '../data/npcSchedules';
import {
  computeEffectiveTemperature,
  formatSignedTemp,
  getWeatherEventById,
  getWeatherTempShift,
} from '../data/weather';
import type {
  ActiveLocationState,
  ActiveWeatherState,
  GameLocation,
  NavigationGuide,
  NpcProfile,
} from '../types/game';
import {
  type PresencePhase,
  usePresenceTransition,
  useStagedSwap,
} from '../utils/usePresenceTransition';

interface LocationJsonMeta {
  defaultTemperature?: number;
  indoor?: boolean;
  notes?: string;
  stats?: Record<string, string | number>;
  subLocations?: Record<
    string,
    {
      temperature?: number;
      image?: string;
      notes?: string;
      stats?: Record<string, string | number>;
    }
  >;
}

interface MapModalViewProps {
  activeLocation: ActiveLocationState;
  stageIndex: number;
  weather: ActiveWeatherState;
  navigationGuide?: NavigationGuide;
  onSelectLocation: (locationId: number, subLocationId: string) => void;
  onInspectNpc?: (npcId: string) => void;
}

/**
 * Compact NPC card showing ONLY the NPC's profile picture and name.
 */
function LocationNpcTile({
  npc,
  onClick,
}: {
  npc: NpcProfile;
  onClick?: () => void;
}) {
  useGithubAssetRevision();
  const assets = getNpcAssetPaths(npc.id);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const portraitFailed = failedUrl === assets.profileImage;

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-cell)] p-2 text-left transition-colors duration-150 hover:border-[var(--accent-primary)] hover:bg-[var(--surface-cell-hover)]"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-slot)]">
        {!portraitFailed ? (
          <img
            key={assets.profileImage}
            src={assets.profileImage}
            alt={`${npc.name} profile`}
            referrerPolicy="no-referrer"
            onError={() => setFailedUrl(assets.profileImage)}
            className="h-full w-full object-cover"
          />
        ) : (
          <UserRound className="h-5 w-5 opacity-70" aria-hidden="true" />
        )}
      </div>
      <span className="min-w-0 truncate text-xs font-semibold sm:text-sm">
        {npc.name}
      </span>
    </button>
  );
}

/**
 * Pop-up panel for a clicked map location:
 * - Main location header + sub-locations list (selectable & travelable)
 * - Section information & stats area (auto-loads location.json + reserved placeholders)
 * - NPCs currently at that location (name + profile picture only)
 */
function LocationDetailPopup({
  location,
  activeLocation,
  stageIndex,
  weather,
  navigationGuide,
  phase,
  onClose,
  onSelectLocation,
  onInspectNpc,
}: {
  location: GameLocation;
  activeLocation: ActiveLocationState;
  stageIndex: number;
  weather: ActiveWeatherState;
  navigationGuide?: NavigationGuide;
  phase: PresencePhase;
  onClose: () => void;
  onSelectLocation: (locationId: number, subLocationId: string) => void;
  onInspectNpc?: (npcId: string) => void;
}) {
  const [selectedSubId, setSelectedSubId] = useState<string | null>(
    location.id === activeLocation.locationId ? activeLocation.subLocationId : null
  );
  const [locationMeta, setLocationMeta] = useState<LocationJsonMeta | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${location.assetFolder}/location.json`, { signal: controller.signal })
      .then((res) => (res.ok ? (res.json() as Promise<LocationJsonMeta>) : null))
      .then((data) => {
        if (!controller.signal.aborted) {
          setLocationMeta(data);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setLocationMeta(null);
        }
      });

    return () => controller.abort();
  }, [location.assetFolder]);

  // Intercept Escape so closing the location popup returns to the interactive map first
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [onClose]);

  const activeSegment = getTimeSegmentFromStageIndex(stageIndex);
  const npcsHere = useMemo(
    () =>
      INITIAL_NPCS.filter((npc) =>
        isNpcAtLocationAtStage(npc, location.id, stageIndex)
      ),
    [location.id, stageIndex]
  );

  const inspectedSub = selectedSubId
    ? location.subLocations.find((s) => s.id === selectedSubId) ?? null
    : null;
  const { displayed: displayedSub, phase: subSwapPhase } = useStagedSwap(
    inspectedSub,
    selectedSubId ?? 'overview',
    120,
    220
  );

  const subMeta = displayedSub ? locationMeta?.subLocations?.[displayedSub.id] : undefined;
  const baseTemp =
    typeof subMeta?.temperature === 'number'
      ? subMeta.temperature
      : typeof locationMeta?.defaultTemperature === 'number'
        ? locationMeta.defaultTemperature
        : null;
  const isIndoor =
    typeof locationMeta?.indoor === 'boolean' ? locationMeta.indoor : null;
  const weatherDef = getWeatherEventById(weather.eventId);
  const tempShift = getWeatherTempShift(isIndoor ?? true, weather);
  const displayTemp =
    baseTemp !== null
      ? computeEffectiveTemperature(baseTemp, isIndoor ?? true, weather)
      : null;
  const displayNotes = subMeta?.notes?.trim() || locationMeta?.notes?.trim() || '';
  const customStats = subMeta?.stats ?? locationMeta?.stats ?? null;

  const isCurrentMain = location.id === activeLocation.locationId;
  const isLocAllowed =
    !navigationGuide?.allowedLocationIds ||
    navigationGuide.allowedLocationIds.includes(location.id);
  const allowedSubsForLoc = navigationGuide?.allowedSubLocationIds?.[location.id] ?? null;
  const firstAllowedSubId = allowedSubsForLoc?.[0] ?? location.subLocations[0]?.id ?? `${location.id}.1`;
  const targetSubId = inspectedSub?.id ?? firstAllowedSubId;
  const isTargetSubAllowed =
    isLocAllowed && (!allowedSubsForLoc || allowedSubsForLoc.includes(targetSubId));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${location.name} details`}
      data-state={phase}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="modal-backdrop-transition absolute inset-0 z-20 flex items-center justify-center rounded-xl bg-black/60 p-2.5 backdrop-blur-xs sm:p-4"
    >
      <div
        data-state={phase}
        className="modal-panel-transition gel-panel flex max-h-full w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[var(--border-cell)] shadow-2xl"
      >
        {/* Popup Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              <span className="text-xs font-bold tabular-nums opacity-75">
                #{String(location.id).padStart(2, '0')}
              </span>
              <h3 className="truncate text-lg font-bold leading-snug sm:text-xl">
                {location.name}
              </h3>
            </div>
            <p className="text-xs text-[var(--ink-muted)]">
              {location.subtitle ? `${location.subtitle} · ` : ''}
              {location.subLocations.length} sub-locations
              {isCurrentMain ? ' · Current Location' : ''}
            </p>
            {!isTargetSubAllowed && navigationGuide?.lockReason && (
              <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{navigationGuide.lockReason}</span>
              </p>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              disabled={!isTargetSubAllowed}
              onClick={() => onSelectLocation(location.id, targetSubId)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                isTargetSubAllowed
                  ? 'gel-btn cursor-pointer'
                  : 'cursor-not-allowed border border-[var(--border-subtle)] bg-[var(--surface-slot)] text-[var(--ink-muted)] opacity-65'
              }`}
            >
              {!isTargetSubAllowed
                ? 'Locked'
                : inspectedSub
                  ? `Go to ${inspectedSub.name}`
                  : 'Travel Here'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Back to map"
              className="rounded-lg p-1.5 opacity-75 transition-opacity hover:opacity-100 cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Popup Body */}
        <div className="cell-scroll grid min-h-0 flex-1 grid-cols-1 gap-3.5 overflow-y-auto p-4 sm:grid-cols-[minmax(0,0.95fr)_minmax(0,1.2fr)] sm:p-5">
          {/* Left Column: Main Location & Sub-Locations List */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs font-bold text-[var(--ink-secondary)]">
              <span>Areas &amp; Sub-Locations</span>
              <span className="tabular-nums opacity-75">
                {location.subLocations.length}
              </span>
            </div>

            {/* Main Location Overview Selector */}
            <button
              type="button"
              onClick={() => setSelectedSubId(null)}
              className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-colors ${
                selectedSubId === null
                  ? 'border-[var(--accent-primary)] bg-[var(--surface-cell-hover)] shadow-[var(--glow-btn)]'
                  : 'border-[var(--border-subtle)] bg-[var(--surface-slot)] hover:bg-[var(--surface-cell-hover)]'
              }`}
            >
              <span className="truncate text-xs font-bold sm:text-sm">
                Main Location Overview
              </span>
              <span className="shrink-0 text-[11px] font-semibold text-[var(--ink-muted)]">
                Overview
              </span>
            </button>

            {/* Sub-Locations List */}
            <div className="flex flex-col gap-1.5">
              {location.subLocations.map((sub) => {
                const isSelected = selectedSubId === sub.id;
                const isCurrentArea =
                  isCurrentMain && sub.id === activeLocation.subLocationId;
                const isSubAllowed =
                  isLocAllowed &&
                  (!allowedSubsForLoc || allowedSubsForLoc.includes(sub.id));
                const isRecommendedSub = Boolean(
                  navigationGuide?.recommendedSubLocationIds.includes(sub.id)
                );
                return (
                  <div
                    key={sub.id}
                    className={`flex items-center justify-between gap-1.5 rounded-lg border px-2.5 py-1.5 transition-colors ${
                      isSelected
                        ? 'border-[var(--accent-primary)] bg-[var(--surface-cell-hover)] shadow-[var(--glow-btn)]'
                        : isRecommendedSub
                          ? 'border-[var(--accent-primary)] bg-[var(--surface-cell)]'
                          : 'border-[var(--border-subtle)] bg-[var(--surface-cell)] hover:border-[var(--accent-primary)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedSubId(sub.id)}
                      className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 py-0.5 text-left"
                    >
                      <span className="w-5 shrink-0 text-xs font-bold tabular-nums opacity-70">
                        {sub.number}.
                      </span>
                      <span className="truncate text-xs font-semibold sm:text-sm">
                        {sub.name}
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled={!isSubAllowed}
                      onClick={() => onSelectLocation(location.id, sub.id)}
                      className={`shrink-0 rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors ${
                        !isSubAllowed
                          ? 'cursor-not-allowed border-[var(--border-subtle)] bg-[var(--surface-slot)] text-[var(--ink-muted)] opacity-60'
                          : isCurrentArea
                            ? 'cursor-pointer border-[var(--accent-primary)] bg-[var(--surface-control)] text-[var(--ink-primary)]'
                            : 'cursor-pointer border-[var(--border-subtle)] bg-[var(--surface-slot)] text-[var(--ink-secondary)] hover:border-[var(--accent-primary)] hover:bg-[var(--surface-cell-hover)]'
                      }`}
                    >
                      {!isSubAllowed ? 'Locked' : isCurrentArea ? 'Here' : 'Travel'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Section Information & Stats + NPCs Present */}
          <div className="flex flex-col gap-3.5">
            {/* Section Information & Stats */}
            <section
              data-phase={subSwapPhase}
              className="subloc-stage-transition flex flex-col gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)] p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-1.5 text-xs font-bold text-[var(--ink-secondary)]">
                  <Info className="h-3.5 w-3.5 shrink-0 opacity-80" aria-hidden="true" />
                  <span className="truncate">
                    {displayedSub
                      ? `${displayedSub.name} · Info & Stats`
                      : 'Location Info & Stats'}
                  </span>
                </div>
              </div>

              {/* Stats Grid (live location.json fields + ready-to-populate slots) */}
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-cell)] px-2.5 py-2">
                  <div className="flex items-center gap-1 text-[10px] font-semibold text-[var(--ink-muted)]">
                    <Thermometer className="h-3 w-3 opacity-75" aria-hidden="true" />
                    <span>Temperature</span>
                  </div>
                  <div className="mt-0.5 flex items-baseline gap-1.5">
                    <span className="text-sm font-bold tabular-nums">
                      {displayTemp !== null ? `${displayTemp}°F` : '—'}
                    </span>
                    {displayTemp !== null && tempShift !== 0 && (
                      <span className="text-[10px] font-semibold tabular-nums text-[var(--ink-muted)]">
                        ({formatSignedTemp(tempShift)})
                      </span>
                    )}
                  </div>
                </div>

                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-cell)] px-2.5 py-2">
                  <div className="flex items-center gap-1 text-[10px] font-semibold text-[var(--ink-muted)]">
                    {isIndoor === false ? (
                      <Trees className="h-3 w-3 opacity-75" aria-hidden="true" />
                    ) : (
                      <Building2 className="h-3 w-3 opacity-75" aria-hidden="true" />
                    )}
                    <span>Environment</span>
                  </div>
                  <div className="mt-0.5 text-sm font-bold">
                    {isIndoor === null ? '—' : isIndoor ? 'Indoor' : 'Outdoor'}
                  </div>
                </div>

                {customStats && Object.keys(customStats).length > 0 ? (
                  Object.entries(customStats).map(([statKey, statVal]) => (
                    <div
                      key={statKey}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-cell)] px-2.5 py-2"
                    >
                      <div className="truncate text-[10px] font-semibold text-[var(--ink-muted)]">
                        {statKey}
                      </div>
                      <div className="mt-0.5 truncate text-sm font-bold tabular-nums">
                        {statVal}
                      </div>
                    </div>
                  ))
                ) : (
                  <>
                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-cell)] px-2.5 py-2">
                      <div className="text-[10px] font-semibold text-[var(--ink-muted)]">
                        Weather &amp; Mood
                      </div>
                      <div className="mt-0.5 truncate text-xs font-bold">
                        {weatherDef.name} · {weatherDef.moodName}
                      </div>
                    </div>
                    <div className="rounded-lg border border-dashed border-[var(--border-subtle)] bg-[var(--surface-cell)] px-2.5 py-2">
                      <div className="text-[10px] font-semibold text-[var(--ink-muted)]">
                        Activity / Crowd
                      </div>
                      <div className="mt-0.5 text-xs font-semibold text-[var(--ink-muted)]">
                        TBD
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Section Description / Notes Area */}
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-cell)] p-2.5">
                <div className="text-[10px] font-semibold text-[var(--ink-muted)]">
                  Section Notes
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {displayNotes ||
                    'Section description, events, and location details will appear here once populated.'}
                </p>
              </div>
            </section>

            {/* NPCs Present Indicator (Name + Profile Picture ONLY) */}
            <section className="flex flex-col gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)] p-3.5">
              <div className="flex items-center justify-between gap-2 text-xs font-bold text-[var(--ink-secondary)]">
                <span className="flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
                  <span>Characters Here · {TIME_SEGMENT_LABELS[activeSegment]}</span>
                </span>
                <span className="tabular-nums opacity-75">{npcsHere.length}</span>
              </div>

              {npcsHere.length > 0 ? (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {npcsHere.map((npc) => (
                    <LocationNpcTile
                      key={npc.id}
                      npc={npc}
                      onClick={onInspectNpc ? () => onInspectNpc(npc.id) : undefined}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-[var(--border-subtle)] bg-[var(--surface-cell)] px-3 py-4 text-center text-xs text-[var(--ink-muted)]">
                  No characters scheduled here during {TIME_SEGMENT_LABELS[activeSegment]}.
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Cell 18 (Map) modal body:
 * Interactive map image (`new-map-buttons.png`) where numbered blocks 1–21 open
 * a location detail popup, with an optional List View toggle for quick search.
 */
export function MapModalView({
  activeLocation,
  stageIndex,
  weather,
  navigationGuide,
  onSelectLocation,
  onInspectNpc,
}: MapModalViewProps) {
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [popupLocationId, setPopupLocationId] = useState<number | null>(null);
  const [renderedPopupId, setRenderedPopupId] = useState<number | null>(null);
  const [hoveredLocationId, setHoveredLocationId] = useState<number | null>(null);
  const [query, setQuery] = useState('');

  const { mounted: popupMounted, phase: popupPhase } = usePresenceTransition(
    popupLocationId !== null,
    220
  );

  useEffect(() => {
    if (popupLocationId !== null) {
      setRenderedPopupId(popupLocationId);
    }
  }, [popupLocationId]);

  const currentLocation = getLocationById(activeLocation.locationId);
  const currentSubLocation = getSubLocationById(
    currentLocation,
    activeLocation.subLocationId
  );

  const hoveredLocation =
    hoveredLocationId !== null ? getLocationById(hoveredLocationId) : null;
  const activePopupId = popupLocationId ?? renderedPopupId;
  const popupLocation =
    activePopupId !== null ? getLocationById(activePopupId) : null;

  const filteredLocations = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return GAME_LOCATIONS;
    return GAME_LOCATIONS.filter(
      (loc) =>
        loc.name.toLowerCase().includes(trimmed) ||
        (loc.subtitle && loc.subtitle.toLowerCase().includes(trimmed)) ||
        String(loc.id) === trimmed ||
        loc.subLocations.some((sub) => sub.name.toLowerCase().includes(trimmed))
    );
  }, [query]);

  return (
    <div className="relative flex flex-1 min-h-0 flex-col gap-2.5">
      {navigationGuide?.active && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2 text-xs">
          <span className="font-bold text-[var(--ink-primary)]">
            {navigationGuide.segmentLabel}
            <span className="mx-1.5 font-normal text-[var(--ink-muted)]" aria-hidden="true">
              ·
            </span>
            <span className="font-semibold text-[var(--ink-secondary)]">
              {navigationGuide.objectiveSummary}
            </span>
          </span>
        </div>
      )}

      {/* Top Bar: Current Location Breadcrumb + Hover Readout + View Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex min-w-0 items-center gap-1.5 text-xs text-[var(--ink-secondary)] sm:text-sm">
          <MapPin className="h-3.5 w-3.5 shrink-0 opacity-80" aria-hidden="true" />
          <span className="truncate">
            Current:{' '}
            <strong className="font-semibold">
              #{String(currentLocation.id).padStart(2, '0')} {currentLocation.name}
            </strong>
            <span aria-hidden="true"> · </span>
            <span>{currentSubLocation.name}</span>
          </span>
        </p>

        <div className="flex shrink-0 items-center gap-2">
          {viewMode === 'map' && (
            <span className="hidden text-xs text-[var(--ink-muted)] md:inline">
              {hoveredLocation
                ? `#${String(hoveredLocation.id).padStart(2, '0')} ${hoveredLocation.name}${
                    hoveredLocation.subtitle ? ` (${hoveredLocation.subtitle})` : ''
                  }`
                : 'Click any numbered area on the map'}
            </span>
          )}

          <button
            type="button"
            onClick={() => setViewMode((m) => (m === 'map' ? 'list' : 'map'))}
            className="gel-btn-secondary inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold whitespace-nowrap"
          >
            {viewMode === 'map' ? (
              <>
                <List className="h-3.5 w-3.5" aria-hidden="true" />
                <span>List View</span>
              </>
            ) : (
              <>
                <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Map View</span>
              </>
            )}
          </button>
        </div>
      </div>

      {viewMode === 'map' ? (
        /* Interactive Visual Map Canvas */
        <div className="flex flex-1 min-h-0 flex-col overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)] p-2 sm:p-3">
          <div
            className="flex flex-1 min-h-0 w-full items-center justify-center"
            style={{ containerType: 'size' }}
          >
            <div
              className="relative overflow-hidden rounded-lg border-2 border-[var(--border-cell)] shadow-lg"
              style={{
                width: `min(100cqw, calc(100cqh * ${MAP_IMAGE_WIDTH} / ${MAP_IMAGE_HEIGHT}))`,
                aspectRatio: `${MAP_IMAGE_WIDTH} / ${MAP_IMAGE_HEIGHT}`,
              }}
            >
              <img
                src={MAP_IMAGE_PATH}
                alt="Interactive city map with numbered locations 1 through 21"
                draggable={false}
                className="block h-full w-full select-none object-fill"
              />

              {/* 21 Clickable Numbered Location Hotspots */}
              {MAP_HOTSPOTS.map((spot) => {
                const loc = getLocationById(spot.locationId);
                const isCurrent = loc.id === activeLocation.locationId;
                const isHovered = loc.id === hoveredLocationId;
                const isAllowed =
                  !navigationGuide?.allowedLocationIds ||
                  navigationGuide.allowedLocationIds.includes(loc.id);
                const isRecommended = Boolean(
                  navigationGuide?.active &&
                    navigationGuide.recommendedLocationIds.includes(loc.id)
                );
                const npcCount = INITIAL_NPCS.filter((n) =>
                  isNpcAtLocationAtStage(n, loc.id, stageIndex)
                ).length;

                return (
                  <button
                    key={spot.locationId}
                    type="button"
                    onClick={() => setPopupLocationId(spot.locationId)}
                    onMouseEnter={() => setHoveredLocationId(spot.locationId)}
                    onMouseLeave={() =>
                      setHoveredLocationId((cur) =>
                        cur === spot.locationId ? null : cur
                      )
                    }
                    onFocus={() => setHoveredLocationId(spot.locationId)}
                    onBlur={() =>
                      setHoveredLocationId((cur) =>
                        cur === spot.locationId ? null : cur
                      )
                    }
                    title={`#${loc.id} ${loc.name}${loc.subtitle ? ` — ${loc.subtitle}` : ''}${!isAllowed ? ` (Locked: ${navigationGuide?.lockReason ?? ''})` : isRecommended ? ' (Day 1 Objective)' : ''}`}
                    aria-label={`Location ${loc.id}: ${loc.name}${loc.subtitle ? `, ${loc.subtitle}` : ''}${isCurrent ? ' (Current location)' : ''}${!isAllowed ? ' (Locked)' : ''}`}
                    style={{
                      left: `${spot.left}%`,
                      top: `${spot.top}%`,
                      width: `${spot.width}%`,
                      height: `${spot.height}%`,
                    }}
                    className={`group absolute cursor-pointer transition-all duration-150 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-white ${
                      isRecommended
                        ? 'z-10 bg-amber-300/25 ring-3 ring-inset ring-amber-300 shadow-[inset_0_0_16px_rgba(252,211,77,0.55)] hover:bg-amber-300/35'
                        : !isAllowed
                          ? 'bg-black/45 hover:bg-black/35'
                          : isCurrent
                            ? 'z-10 bg-white/15 ring-3 ring-inset ring-white shadow-[inset_0_0_16px_rgba(255,255,255,0.65)]'
                            : isHovered
                              ? 'z-10 bg-white/25 ring-2 ring-inset ring-white/95'
                              : 'bg-transparent hover:bg-white/25'
                    }`}
                  >
                    {isCurrent && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1 right-1 flex h-2.5 w-2.5"
                      >
                        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-white shadow" />
                      </span>
                    )}
                    {!isAllowed && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1 left-1 rounded bg-black/75 p-0.5 text-white/85"
                      >
                        <Lock className="h-2.5 w-2.5" />
                      </span>
                    )}
                    {npcCount > 0 && isAllowed && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-1 bottom-1 hidden rounded bg-black/70 px-1 py-0.5 text-[9px] font-bold leading-none text-white sm:inline-block"
                      >
                        {npcCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hover Caption Bar */}
          <div className="mt-2 flex w-full shrink-0 items-center justify-between gap-2 px-1 text-[11px] text-[var(--ink-muted)]">
            <span className="truncate font-semibold text-[var(--ink-secondary)]">
              {hoveredLocation
                ? `#${String(hoveredLocation.id).padStart(2, '0')} · ${hoveredLocation.name}${
                    hoveredLocation.subtitle ? ` (${hoveredLocation.subtitle})` : ''
                  }`
                : 'Select a numbered cell (1–21) to inspect areas, stats, and characters'}
            </span>
            <span className="shrink-0 tabular-nums">21 Locations</span>
          </div>
        </div>
      ) : (
        /* Optional Quick-Search List View (still opens the same Location Detail Popup) */
        <div className="flex flex-1 min-h-0 flex-col gap-2">
          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 opacity-65"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter locations or sub-locations..."
              aria-label="Filter locations or sub-locations"
              className="gel-control w-full rounded-lg py-1.5 pr-3 pl-8 text-xs outline-none sm:text-sm"
            />
          </div>

          <div className="cell-scroll grid flex-1 min-h-0 content-start grid-cols-1 gap-2 overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)] p-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredLocations.length === 0 ? (
              <p className="col-span-full py-8 text-center text-xs text-[var(--ink-muted)]">
                No locations match &ldquo;{query}&rdquo;.
              </p>
            ) : (
              filteredLocations.map((location) => {
                const isCurrent = location.id === activeLocation.locationId;
                const npcCount = INITIAL_NPCS.filter((n) =>
                  isNpcAtLocationAtStage(n, location.id, stageIndex)
                ).length;
                return (
                  <button
                    key={location.id}
                    type="button"
                    onClick={() => setPopupLocationId(location.id)}
                    className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-colors ${
                      isCurrent
                        ? 'border-[var(--accent-primary)] bg-[var(--surface-cell-hover)] shadow-[var(--glow-btn)]'
                        : 'border-[var(--border-subtle)] bg-[var(--surface-cell)] hover:border-[var(--accent-primary)] hover:bg-[var(--surface-cell-hover)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-xs font-bold tabular-nums opacity-75">
                          {String(location.id).padStart(2, '0')}.
                        </span>
                        <span className="truncate text-xs font-semibold sm:text-sm">
                          {location.name}
                        </span>
                      </div>
                      <div className="truncate text-[11px] text-[var(--ink-muted)]">
                        {location.subtitle ? `${location.subtitle} · ` : ''}
                        {location.subLocations.length} areas
                        {npcCount > 0 ? ` · ${npcCount} NPCs` : ''}
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 opacity-65" aria-hidden="true" />
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Location Detail Popup Overlay */}
      {popupMounted && popupLocation && (
        <LocationDetailPopup
          key={popupLocation.id}
          location={popupLocation}
          activeLocation={activeLocation}
          stageIndex={stageIndex}
          weather={weather}
          navigationGuide={navigationGuide}
          phase={popupPhase}
          onClose={() => setPopupLocationId(null)}
          onSelectLocation={(locId, subId) => {
            setPopupLocationId(null);
            onSelectLocation(locId, subId);
          }}
          onInspectNpc={onInspectNpc}
        />
      )}
    </div>
  );
}

interface SubLocationsModalViewProps {
  activeLocation: ActiveLocationState;
  navigationGuide?: NavigationGuide;
  onSelectSubLocation: (subLocationId: string) => void;
  onOpenFullMap: () => void;
}

/**
 * Cell 19 (Areas / Sub-Locations) modal body:
 * Shows only the sub-locations belonging to the current main location.
 */
export function SubLocationsModalView({
  activeLocation,
  navigationGuide,
  onSelectSubLocation,
  onOpenFullMap,
}: SubLocationsModalViewProps) {
  const currentLocation = getLocationById(activeLocation.locationId);
  const currentSubLocation = getSubLocationById(
    currentLocation,
    activeLocation.subLocationId
  );
  const allowedSubs =
    navigationGuide?.allowedSubLocationIds?.[currentLocation.id] ?? null;

  return (
    <div className="flex flex-1 min-h-0 flex-col gap-3">
      {navigationGuide?.active && (
        <div className="border-b border-[var(--border-subtle)] pb-2 text-xs">
          <span className="font-bold text-[var(--ink-primary)]">
            {navigationGuide.segmentLabel}
          </span>
          <span className="mx-1.5 text-[var(--ink-muted)]" aria-hidden="true">
            ·
          </span>
          <span className="font-semibold text-[var(--ink-secondary)]">
            {navigationGuide.objectiveSummary}
          </span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-base font-bold">
            <Compass className="h-4 w-4 shrink-0 opacity-85" aria-hidden="true" />
            <span className="truncate">
              <span className="tabular-nums opacity-75">
                {String(currentLocation.id).padStart(2, '0')}.{' '}
              </span>
              {currentLocation.name}
            </span>
          </div>
          <p className="text-xs text-[var(--ink-muted)]">
            {currentLocation.subtitle ? `${currentLocation.subtitle} · ` : ''}
            Currently in{' '}
            <strong className="text-[var(--ink-secondary)]">
              {currentSubLocation.name}
            </strong>
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenFullMap}
          className="gel-btn-secondary whitespace-nowrap shrink-0 cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold"
        >
          Open Full Map
        </button>
      </div>

      <div className="cell-scroll grid flex-1 min-h-0 content-start grid-cols-1 gap-2.5 overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)] p-3 sm:grid-cols-2">
        {currentLocation.subLocations.map((sub) => {
          const isCurrent = sub.id === activeLocation.subLocationId;
          const isAllowed = !allowedSubs || allowedSubs.includes(sub.id);
          const isRecommended = Boolean(
            navigationGuide?.active &&
              navigationGuide.recommendedSubLocationIds.includes(sub.id)
          );
          return (
            <button
              key={sub.id}
              type="button"
              disabled={!isAllowed}
              onClick={() => onSelectSubLocation(sub.id)}
              title={!isAllowed ? navigationGuide?.lockReason : undefined}
              className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-all duration-150 ${
                !isAllowed
                  ? 'cursor-not-allowed border-[var(--border-subtle)] bg-[var(--surface-slot)] opacity-55'
                  : isCurrent
                    ? 'cursor-pointer border-[var(--accent-primary)] bg-[var(--surface-cell-hover)] shadow-[var(--glow-btn)]'
                    : isRecommended
                      ? 'cursor-pointer border-[var(--accent-primary)] bg-[var(--surface-cell)] hover:bg-[var(--surface-cell-hover)]'
                      : 'cursor-pointer border-[var(--border-subtle)] bg-[var(--surface-cell)] hover:border-[var(--accent-primary)] hover:bg-[var(--surface-cell-hover)]'
              }`}
            >
              <span className="flex min-w-0 items-center gap-2 text-sm font-semibold">
                <span className="w-5 shrink-0 text-xs font-bold tabular-nums opacity-75">
                  {sub.number}.
                </span>
                <span className="truncate">{sub.name}</span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--ink-secondary)]">
                {!isAllowed && <Lock className="h-3 w-3 opacity-75" aria-hidden="true" />}
                <span>
                  {!isAllowed
                    ? 'Locked'
                    : isCurrent
                      ? 'Current'
                      : isRecommended
                        ? 'Objective'
                        : 'Go'}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
