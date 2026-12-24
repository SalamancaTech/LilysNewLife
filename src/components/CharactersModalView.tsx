import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Clock,
  MapPin,
  Minus,
  Plus,
  Search,
  UserRound,
} from 'lucide-react';
import { getLocationById } from '../data/locations';
import {
  getGroupLabel,
  getNpcAssetPaths,
  getRelationshipTier,
  INITIAL_NPCS,
  NPC_GROUPS,
  RELATIONAL_SCORE_META,
} from '../data/npcs';
import { useGithubAssetRevision } from '../utils/githubAssets';
import {
  getNpcCurrentSpot,
  getNpcSchedule,
  getTimeSegmentFromStageIndex,
  isNpcAtLocationAtStage,
  TIME_SEGMENT_LABELS,
  TIME_SEGMENTS,
} from '../data/npcSchedules';
import type {
  ActiveLocationState,
  NpcGroupId,
  RelationalScoreKey,
  RelationalScores,
} from '../types/game';

interface CharactersModalViewProps {
  npcScores: Record<string, RelationalScores>;
  activeLocation: ActiveLocationState;
  stageIndex: number;
  initialSelectedNpcId?: string | null;
  devMode: boolean;
  onAdjustNpcScore: (npcId: string, key: RelationalScoreKey, delta: number) => void;
  onTravelToNpc: (locationId: number, subLocationId: string) => void;
}

export function CharactersModalView({
  npcScores,
  activeLocation,
  stageIndex,
  initialSelectedNpcId,
  devMode,
  onAdjustNpcScore,
  onTravelToNpc,
}: CharactersModalViewProps) {
  const [selectedNpcId, setSelectedNpcId] = useState<string>(
    initialSelectedNpcId ?? INITIAL_NPCS[0].id
  );
  const [selectedGroup, setSelectedGroup] = useState<'all' | NpcGroupId>('all');
  const [mobileShowDetail, setMobileShowDetail] = useState(Boolean(initialSelectedNpcId));
  useGithubAssetRevision();
  const [query, setQuery] = useState('');
  const [failedPortraitUrls, setFailedPortraitUrls] = useState<Record<string, boolean>>({});
  const activeSegment = getTimeSegmentFromStageIndex(stageIndex);

  const filteredNpcs = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    return INITIAL_NPCS.filter((npc) => {
      if (selectedGroup !== 'all' && npc.group !== selectedGroup) return false;
      if (!trimmed) return true;
      return (
        npc.name.toLowerCase().includes(trimmed) ||
        npc.role.toLowerCase().includes(trimmed) ||
        npc.subgroup.toLowerCase().includes(trimmed) ||
        npc.primaryZones.toLowerCase().includes(trimmed)
      );
    });
  }, [query, selectedGroup]);

  const selectedNpc =
    INITIAL_NPCS.find((npc) => npc.id === selectedNpcId) ?? INITIAL_NPCS[0];
  const scores = npcScores[selectedNpc.id] ?? selectedNpc.scores;
  const currentSpot = getNpcCurrentSpot(selectedNpc, stageIndex);
  const selectedSchedule = getNpcSchedule(selectedNpc.id);
  const currentNpcLocation =
    currentSpot.locationId !== null ? getLocationById(currentSpot.locationId) : null;
  const isAtNpcLocation = isNpcAtLocationAtStage(
    selectedNpc,
    activeLocation.locationId,
    stageIndex
  );
  const selectedNpcAssets = getNpcAssetPaths(selectedNpc.id);
  const showPortrait = !failedPortraitUrls[selectedNpcAssets.profileImage];

  return (
    <div className="flex flex-1 min-h-0 flex-col gap-2.5">
      {/* Search & Count */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-[var(--ink-secondary)] sm:text-sm">
          Character Roster ·{' '}
          <span className="font-semibold tabular-nums">
            {filteredNpcs.length} / {INITIAL_NPCS.length}
          </span>
        </p>

        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 opacity-65"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter name, role, or zone..."
            aria-label="Filter characters"
            className="gel-control w-full rounded-lg py-1.5 pr-3 pl-8 text-xs outline-none sm:text-sm"
          />
        </div>
      </div>

      {/* Section Filter Bar */}
      <div
        role="tablist"
        aria-label="Character categories"
        className="flex flex-wrap items-center gap-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedGroup === 'all'}
          onClick={() => setSelectedGroup('all')}
          className={`whitespace-nowrap shrink-0 cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
            selectedGroup === 'all'
              ? 'border-[var(--accent-primary)] bg-[var(--surface-cell-hover)] shadow-[var(--glow-btn)]'
              : 'border-[var(--border-subtle)] bg-[var(--surface-cell)] hover:bg-[var(--surface-cell-hover)]'
          }`}
        >
          All ({INITIAL_NPCS.length})
        </button>
        {NPC_GROUPS.map((group) => {
          const isActive = selectedGroup === group.id;
          return (
            <button
              key={group.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSelectedGroup(group.id)}
              className={`whitespace-nowrap shrink-0 cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                isActive
                  ? 'border-[var(--accent-primary)] bg-[var(--surface-cell-hover)] shadow-[var(--glow-btn)]'
                  : 'border-[var(--border-subtle)] bg-[var(--surface-cell)] hover:bg-[var(--surface-cell-hover)]'
              }`}
            >
              {group.label}
            </button>
          );
        })}
      </div>

      {/* Master-Detail Roster */}
      <div className="grid flex-1 min-h-0 grid-cols-1 gap-3 md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.2fr)]">
        {/* Left Roster List */}
        <div
          className={`cell-scroll flex min-h-0 flex-col gap-1.5 overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)] p-2.5 ${
            mobileShowDetail ? 'hidden md:flex' : 'flex'
          }`}
        >
          {filteredNpcs.length === 0 ? (
            <p className="py-8 text-center text-xs text-[var(--ink-muted)]">
              No characters match your filter.
            </p>
          ) : (
            filteredNpcs.map((npc) => {
              const isSelected = npc.id === selectedNpc.id;
              const isNearby = isNpcAtLocationAtStage(
                npc,
                activeLocation.locationId,
                stageIndex
              );
              const npcScore = npcScores[npc.id] ?? npc.scores;
              return (
                <button
                  key={npc.id}
                  type="button"
                  onClick={() => {
                    setSelectedNpcId(npc.id);
                    setMobileShowDetail(true);
                  }}
                  aria-current={isSelected ? 'true' : undefined}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-colors duration-150 ${
                    isSelected
                      ? 'border-[var(--accent-primary)] bg-[var(--surface-cell-hover)] shadow-[var(--glow-btn)]'
                      : 'border-transparent bg-[var(--surface-cell)] hover:border-[var(--border-subtle)] hover:bg-[var(--surface-cell-hover)]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-sm font-semibold">{npc.name}</span>
                      {isNearby && (
                        <span className="shrink-0 text-[11px] font-semibold text-[var(--ink-secondary)]">
                          · Nearby
                        </span>
                      )}
                    </div>
                    <div className="truncate text-[11px] text-[var(--ink-muted)]">
                      {npc.role} · {npc.subgroup} · Fam {npcScore.familiarity}%
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 opacity-65" aria-hidden="true" />
                </button>
              );
            })
          )}
        </div>

        {/* Right Character Profile & Relational Scores */}
        <div
          className={`cell-scroll flex min-h-0 flex-col gap-4 overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)] p-4 ${
            mobileShowDetail ? 'flex' : 'hidden md:flex'
          }`}
        >
          <div>
            <button
              type="button"
              onClick={() => setMobileShowDetail(false)}
              className="mb-2 inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[var(--ink-secondary)] hover:underline md:hidden"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>All Characters</span>
            </button>

            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-cell)]">
                  {showPortrait ? (
                    <img
                      key={selectedNpcAssets.profileImage}
                      src={selectedNpcAssets.profileImage}
                      alt={`${selectedNpc.name} portrait`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedPortraitUrls((prev) =>
                          prev[selectedNpcAssets.profileImage]
                            ? prev
                            : { ...prev, [selectedNpcAssets.profileImage]: true }
                        )
                      }
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <UserRound className="h-6 w-6 opacity-75" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="truncate text-lg font-bold leading-snug">
                    {selectedNpc.name}
                  </h3>
                  <p className="truncate text-xs text-[var(--ink-secondary)]">
                    {selectedNpc.role}
                  </p>
                  <p className="truncate text-[11px] text-[var(--ink-muted)]">
                    {getGroupLabel(selectedNpc.group)} · {selectedNpc.subgroup}
                  </p>
                </div>
              </div>

              {currentNpcLocation && currentSpot.subLocationId && (
                <button
                  type="button"
                  onClick={() =>
                    onTravelToNpc(currentNpcLocation.id, currentSpot.subLocationId!)
                  }
                  className="gel-btn-secondary whitespace-nowrap shrink-0 cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold"
                >
                  {isAtNpcLocation ? 'At Location' : `Visit ${currentNpcLocation.name}`}
                </button>
              )}
            </div>

            <div className="mt-2.5 flex flex-col gap-1.5 text-xs text-[var(--ink-secondary)]">
              <div className="flex items-start gap-1.5">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
                <span>
                  <strong className="font-semibold">
                    Now ({TIME_SEGMENT_LABELS[activeSegment]}):
                  </strong>{' '}
                  {currentNpcLocation
                    ? `${currentNpcLocation.name} · ${currentSpot.label}`
                    : currentSpot.label}
                </span>
              </div>
              <div className="flex items-start gap-1.5 text-[11px] text-[var(--ink-muted)]">
                <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
                <span>
                  <strong className="font-semibold">Primary Zones:</strong>{' '}
                  {selectedNpc.primaryZones}
                </span>
              </div>
            </div>

            {selectedSchedule && (
              <div className="mt-3 grid grid-cols-5 gap-1">
                {TIME_SEGMENTS.map((seg) => {
                  const spot = selectedSchedule[seg];
                  const isNow = seg === activeSegment;
                  return (
                    <div
                      key={seg}
                      title={`${TIME_SEGMENT_LABELS[seg]}: ${spot.label}`}
                      className={`rounded-lg border px-1.5 py-1 text-center ${
                        isNow
                          ? 'border-[var(--accent-primary)] bg-[var(--surface-cell-hover)] shadow-[var(--glow-btn)]'
                          : 'border-[var(--border-subtle)] bg-[var(--surface-cell)]'
                      }`}
                    >
                      <div className="text-[10px] font-bold leading-none opacity-80">
                        {TIME_SEGMENT_LABELS[seg]}
                      </div>
                      <div className="mt-1 truncate text-[10px] text-[var(--ink-muted)]">
                        {spot.label}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 4 Relational Scores */}
          <div className="flex flex-col gap-3">
            <h4 className="text-xs font-bold text-[var(--ink-secondary)]">
              Relational Scores
            </h4>

            {RELATIONAL_SCORE_META.map((metric) => {
              const rawValue = scores[metric.key];
              const clamped = Math.max(0, Math.min(100, rawValue));
              const tier = getRelationshipTier(clamped);
              return (
                <div
                  key={metric.key}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-cell)] p-3"
                >
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-xs font-bold sm:text-sm">
                        {metric.label}
                      </span>
                      <span className="ml-1.5 text-[11px] text-[var(--ink-muted)]">
                        · {tier}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="text-xs font-bold tabular-nums">
                        {clamped}/100
                      </span>
                      {devMode && (
                        <>
                          <button
                            type="button"
                            onClick={() => onAdjustNpcScore(selectedNpc.id, metric.key, -10)}
                            aria-label={`Decrease ${selectedNpc.name} ${metric.label}`}
                            className="flex h-5 w-5 cursor-pointer items-center justify-center rounded border border-[var(--border-cell)] bg-[var(--surface-control)]"
                          >
                            <Minus className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onAdjustNpcScore(selectedNpc.id, metric.key, 10)}
                            aria-label={`Increase ${selectedNpc.name} ${metric.label}`}
                            className="flex h-5 w-5 cursor-pointer items-center justify-center rounded border border-[var(--border-cell)] bg-[var(--surface-control)]"
                          >
                            <Plus className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  <div
                    role="progressbar"
                    aria-label={`${selectedNpc.name} ${metric.label}`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={clamped}
                    className="relative h-2.5 w-full overflow-hidden rounded-full border border-[var(--border-subtle)] bg-[var(--surface-control)]"
                  >
                    <div
                      className={`relative h-full w-full overflow-hidden rounded-full bg-gradient-to-r transition-transform duration-300 ease-out ${metric.gradient}`}
                      style={{ transform: `translateX(${clamped - 100}%)` }}
                    >
                      {clamped > 0 && (
                        <div
                          aria-hidden="true"
                          className="animate-liquid-shimmer absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                        />
                      )}
                    </div>
                  </div>

                  <p className="mt-1.5 text-[11px] text-[var(--ink-muted)]">
                    {metric.focus}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
