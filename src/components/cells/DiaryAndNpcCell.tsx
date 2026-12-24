import { useEffect, useMemo, useState } from 'react';
import {
  BookHeart,
  ChevronDown,
  Images,
  MapPin,
  MessageCircle,
  Shirt,
  Sun,
  UserRound,
  Wallet,
  X,
} from 'lucide-react';
import { getNpcAssetPaths } from '../../data/npcs';
import {
  resolveGithubNpcMoodImage,
  useGithubAssetRevision,
  type NpcMood,
} from '../../utils/githubAssets';
import type { DiaryEntry, DiaryEntryCategory, NpcProfile } from '../../types/game';
import { useStagedSwap } from '../../utils/usePresenceTransition';

interface DiaryAndNpcCellProps {
  day: number;
  currentStageName: string;
  diaryEntries: ReadonlyArray<DiaryEntry>;
  interactingNpc: NpcProfile | null;
  npcMood?: NpcMood;
  onInspectNpc: (npcId: string) => void;
  onEndInteraction: () => void;
}

type Cell21Mode = 'diary' | 'npc';

interface ConsolidatedTurnGroup {
  key: string;
  day: number;
  stageName: string;
  entries: DiaryEntry[];
  summary: string;
}

function DiaryCategoryIcon({ category }: { category: DiaryEntryCategory }) {
  switch (category) {
    case 'morning':
      return <Sun className="h-3 w-3 shrink-0 opacity-80" aria-hidden="true" />;
    case 'travel':
      return <MapPin className="h-3 w-3 shrink-0 opacity-80" aria-hidden="true" />;
    case 'outfit':
      return <Shirt className="h-3 w-3 shrink-0 opacity-80" aria-hidden="true" />;
    case 'interaction':
      return <MessageCircle className="h-3 w-3 shrink-0 opacity-80" aria-hidden="true" />;
    case 'finance':
      return <Wallet className="h-3 w-3 shrink-0 opacity-80" aria-hidden="true" />;
    default:
      return <BookHeart className="h-3 w-3 shrink-0 opacity-80" aria-hidden="true" />;
  }
}

/**
 * Picks a concise 1-line headline preview for a consolidated passed turn,
 * prioritizing story/dialogue/finance highlights over routine room movement.
 */
function buildTurnSummary(entries: ReadonlyArray<DiaryEntry>): string {
  const priority =
    entries.find((e) => e.category === 'interaction') ??
    entries.find((e) => e.category === 'note') ??
    entries.find((e) => e.category === 'finance') ??
    entries.find((e) => e.category === 'outfit') ??
    entries[0];
  return priority?.text ?? 'Turn events logged.';
}

function groupEntriesByTurn(entries: ReadonlyArray<DiaryEntry>): ConsolidatedTurnGroup[] {
  const map = new Map<string, ConsolidatedTurnGroup>();
  for (const entry of entries) {
    const key = `${entry.day}::${entry.stageName}`;
    const existing = map.get(key);
    if (existing) {
      existing.entries.push(entry);
    } else {
      map.set(key, {
        key,
        day: entry.day,
        stageName: entry.stageName,
        entries: [entry],
        summary: '',
      });
    }
  }
  const groups = Array.from(map.values());
  for (const group of groups) {
    group.summary = buildTurnSummary(group.entries);
  }
  return groups;
}

/**
 * Cell 21: Daily Event Diary <-> Active Interacting NPC Portrait.
 * - Current turn displays each entry individually as events happen.
 * - Each passed turn is consolidated into a single expandable entry containing
 *   all dialogue and events from that turn.
 * - Automatically displays the active NPC's image whenever an NPC is interacting
 *   with Lily, with a header toggle to switch over to the Diary at any time.
 */
export function DiaryAndNpcCell({
  day,
  currentStageName,
  diaryEntries,
  interactingNpc,
  npcMood = 'neutral',
  onInspectNpc,
  onEndInteraction,
}: DiaryAndNpcCellProps) {
  const [mode, setMode] = useState<Cell21Mode>(interactingNpc ? 'npc' : 'diary');
  const [expandedTurns, setExpandedTurns] = useState<Record<string, boolean>>({});
  const [earlierDaysOpen, setEarlierDaysOpen] = useState(false);
  useGithubAssetRevision();
  const [failedImageUrls, setFailedImageUrls] = useState<Record<string, boolean>>({});
  const [poseOffsetByNpc, setPoseOffsetByNpc] = useState<Record<string, number>>({});

  // Switch cleanly to NPC portrait when a new interaction begins, and back to Diary when it ends
  const interactingNpcId = interactingNpc?.id ?? null;
  useEffect(() => {
    if (interactingNpcId) {
      setMode('npc');
    } else {
      setMode('diary');
    }
  }, [interactingNpcId]);

  // Reset manual pose override when mood shifts so mood portrait takes immediate visual effect
  useEffect(() => {
    if (!interactingNpcId || npcMood === 'neutral') return;
    setPoseOffsetByNpc((prev) =>
      prev[interactingNpcId] ? { ...prev, [interactingNpcId]: 0 } : prev
    );
  }, [interactingNpcId, npcMood]);

  const effectiveMode: Cell21Mode = interactingNpc ? mode : 'diary';
  const swapKey =
    effectiveMode === 'npc' && interactingNpc
      ? `npc:${interactingNpc.id}`
      : 'diary';

  const { displayed: displayedView, phase: swapPhase } = useStagedSwap(
    { mode: effectiveMode, npc: interactingNpc },
    swapKey,
    120,
    220
  );

  const { currentTurnEntries, passedTodayTurns, earlierDayGroups, todayEntryCount } =
    useMemo(() => {
      const current: DiaryEntry[] = [];
      const passedToday: DiaryEntry[] = [];
      const earlierMap = new Map<number, DiaryEntry[]>();

      for (const entry of diaryEntries) {
        if (entry.day === day) {
          if (entry.stageName === currentStageName) {
            current.push(entry);
          } else {
            passedToday.push(entry);
          }
        } else {
          const list = earlierMap.get(entry.day) ?? [];
          list.push(entry);
          earlierMap.set(entry.day, list);
        }
      }

      const earlierDays = Array.from(earlierMap.entries())
        .sort((a, b) => b[0] - a[0])
        .map(([pastDay, entries]) => ({
          day: pastDay,
          turns: groupEntriesByTurn(entries),
          totalEntries: entries.length,
        }));

      return {
        currentTurnEntries: current,
        passedTodayTurns: groupEntriesByTurn(passedToday),
        earlierDayGroups: earlierDays,
        todayEntryCount: current.length + passedToday.length,
      };
    }, [diaryEntries, day, currentStageName]);

  const toggleTurn = (key: string) => {
    setExpandedTurns((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const activeNpcForRender = displayedView.npc;
  const npcAssetPaths = activeNpcForRender
    ? getNpcAssetPaths(activeNpcForRender.id)
    : null;
  const activeMoodImage = activeNpcForRender
    ? resolveGithubNpcMoodImage(activeNpcForRender.id, npcMood)
    : null;

  // Build ordered unique candidate portrait list: mood portrait -> neutral poses -> emotional poses -> profile fallback
  const poseCandidates = (() => {
    if (!npcAssetPaths) return [] as string[];
    const ordered: string[] = [];
    const pushUnique = (url: string | null | undefined) => {
      if (url && !ordered.includes(url)) ordered.push(url);
    };
    pushUnique(activeMoodImage);
    pushUnique(npcAssetPaths.neutralImage);
    npcAssetPaths.neutralImages.forEach(pushUnique);
    npcAssetPaths.emotionalImages.forEach(pushUnique);
    return ordered;
  })();

  const availableWorkingPoses = poseCandidates.filter((url) => !failedImageUrls[url]);
  const poseOffset = activeNpcForRender
    ? (poseOffsetByNpc[activeNpcForRender.id] ?? 0)
    : 0;
  const activePoseIndex =
    availableWorkingPoses.length > 0 ? poseOffset % availableWorkingPoses.length : 0;

  const currentNpcImageSrc = (() => {
    if (!npcAssetPaths) return null;
    if (availableWorkingPoses.length > 0) {
      return availableWorkingPoses[activePoseIndex];
    }
    if (!failedImageUrls[npcAssetPaths.profileImage]) {
      return npcAssetPaths.profileImage;
    }
    return null;
  })();

  const handleCyclePose = () => {
    if (!activeNpcForRender || availableWorkingPoses.length < 2) return;
    setPoseOffsetByNpc((prev) => ({
      ...prev,
      [activeNpcForRender.id]: ((prev[activeNpcForRender.id] ?? 0) + 1) % availableWorkingPoses.length,
    }));
  };

  const handleNpcImageError = (failedSrc: string) => {
    setFailedImageUrls((prev) =>
      prev[failedSrc] ? prev : { ...prev, [failedSrc]: true }
    );
  };

  const renderConsolidatedTurn = (turn: ConsolidatedTurnGroup, showDayPrefix = false) => {
    const isExpanded = Boolean(expandedTurns[turn.key]);
    const chronologicalEntries = [...turn.entries].reverse();

    return (
      <div
        key={turn.key}
        className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)]"
      >
        <button
          type="button"
          aria-expanded={isExpanded}
          onClick={() => toggleTurn(turn.key)}
          className="flex w-full cursor-pointer flex-col gap-0.5 px-2.5 py-2 text-left transition-colors hover:bg-[var(--surface-cell-hover)]"
        >
          <div className="flex w-full items-center justify-between gap-2">
            <span className="truncate text-[11px] font-bold text-[var(--ink-primary)]">
              {showDayPrefix ? `Day ${turn.day} · ${turn.stageName}` : turn.stageName}
            </span>
            <span className="flex shrink-0 items-center gap-1 text-[10px] font-semibold tabular-nums text-[var(--ink-muted)]">
              <span>
                {turn.entries.length}{' '}
                {turn.entries.length === 1 ? 'event' : 'events'}
              </span>
              <ChevronDown
                className={`h-3 w-3 transition-transform duration-200 ${
                  isExpanded ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </span>
          </div>
          {!isExpanded && (
            <p className="w-full truncate text-[11px] leading-snug text-[var(--ink-secondary)]">
              {turn.summary}
            </p>
          )}
        </button>

        {isExpanded && (
          <ol className="flex flex-col divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] bg-[var(--surface-cell)]/70 px-2.5 py-1">
            {chronologicalEntries.map((entry) => (
              <li key={entry.id} className="flex items-start gap-1.5 py-1.5">
                <span className="mt-0.5 text-[var(--ink-muted)]">
                  <DiaryCategoryIcon category={entry.category} />
                </span>
                <p className="min-w-0 flex-1 text-[11px] leading-relaxed text-[var(--ink-primary)]">
                  {entry.text}
                </p>
              </li>
            ))}
          </ol>
        )}
      </div>
    );
  };

  return (
    <section
      data-cell-id={21}
      data-cell-slot="sidebar"
      aria-label="Cell 21: Daily Diary and Active NPC"
      className="game-cell relative flex h-full w-full min-h-0 min-w-0 flex-col overflow-hidden p-2.5"
    >
      {/* Header Row: Cell Index + Title + Diary/NPC Toggle when interacting */}
      <div
        data-cell-layer="header"
        className="mb-2 flex shrink-0 items-center justify-between gap-2"
      >
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="text-[11px] font-bold tabular-nums leading-none opacity-80">
            21
          </span>
          <span className="truncate text-xs font-bold leading-none opacity-85">
            {effectiveMode === 'npc' && interactingNpc
              ? interactingNpc.name
              : `Diary · Day ${day}`}
          </span>
        </div>

        {interactingNpc ? (
          <div
            role="tablist"
            aria-label="Toggle active NPC portrait and daily diary"
            className="inline-flex shrink-0 items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-slot)] p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={effectiveMode === 'npc'}
              onClick={() => setMode('npc')}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold leading-none transition-colors ${
                effectiveMode === 'npc'
                  ? 'bg-[var(--surface-control)] text-[var(--ink-primary)] shadow-[var(--glow-btn)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <UserRound className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>NPC</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={effectiveMode === 'diary'}
              onClick={() => setMode('diary')}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold leading-none transition-colors ${
                effectiveMode === 'diary'
                  ? 'bg-[var(--surface-control)] text-[var(--ink-primary)] shadow-[var(--glow-btn)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <BookHeart className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>Diary</span>
            </button>
          </div>
        ) : (
          <span className="shrink-0 text-[10px] font-semibold tabular-nums text-[var(--ink-muted)]">
            {todayEntryCount} {todayEntryCount === 1 ? 'entry' : 'entries'}
          </span>
        )}
      </div>

      {/* Transitioning Body */}
      <div
        data-phase={swapPhase}
        className="subloc-stage-transition flex flex-1 min-h-0 flex-col overflow-hidden"
      >
        {displayedView.mode === 'npc' && activeNpcForRender ? (
          /* ACTIVE INTERACTING NPC PORTRAIT VIEW */
          <div className="flex flex-1 min-h-0 flex-col gap-2 overflow-hidden">
            <div className="relative flex flex-1 min-h-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)] p-2">
              {currentNpcImageSrc ? (
                <img
                  key={currentNpcImageSrc}
                  src={currentNpcImageSrc}
                  alt={activeNpcForRender.name}
                  referrerPolicy="no-referrer"
                  onError={() => handleNpcImageError(currentNpcImageSrc)}
                  className="max-h-full max-w-full object-contain drop-shadow-[0_0_12px_rgba(255,100,180,0.28)]"
                />
              ) : (
                <div className="flex flex-col items-center justify-center gap-2 px-4 text-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface-cell)] text-[var(--ink-secondary)]">
                    <UserRound className="h-10 w-10 opacity-75" aria-hidden="true" />
                  </div>
                  <div className="text-sm font-bold text-[var(--ink-primary)]">
                    {activeNpcForRender.name}
                  </div>
                  <div className="text-[11px] text-[var(--ink-muted)]">
                    {activeNpcForRender.role}
                  </div>
                </div>
              )}
            </div>

            {/* Compact Interaction Footer */}
            <div className="flex shrink-0 items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)] px-2.5 py-2">
              <div className="min-w-0">
                <div className="truncate text-xs font-bold text-[var(--ink-primary)]">
                  {activeNpcForRender.name}
                </div>
                <div className="truncate text-[10px] text-[var(--ink-muted)]">
                  {activeNpcForRender.role}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                {availableWorkingPoses.length > 1 && (
                  <button
                    type="button"
                    onClick={handleCyclePose}
                    title={`Switch portrait pose (${activePoseIndex + 1} of ${availableWorkingPoses.length})`}
                    aria-label={`Switch ${activeNpcForRender.name} portrait pose`}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-control)] px-1.5 py-1 text-[10px] font-bold tabular-nums text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-primary)] hover:bg-[var(--surface-cell-hover)]"
                  >
                    <Images className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>
                      {activePoseIndex + 1}/{availableWorkingPoses.length}
                    </span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onInspectNpc(activeNpcForRender.id)}
                  className="cursor-pointer rounded-md border border-[var(--border-subtle)] bg-[var(--surface-control)] px-2 py-1 text-[10px] font-bold text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-primary)] hover:bg-[var(--surface-cell-hover)]"
                >
                  Profile
                </button>
                <button
                  type="button"
                  onClick={onEndInteraction}
                  title={`Finish talking with ${activeNpcForRender.name}`}
                  className="inline-flex cursor-pointer items-center gap-0.5 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-control)] px-2 py-1 text-[10px] font-bold text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:bg-[var(--surface-cell-hover)]"
                >
                  <X className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>Leave</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* DAILY DIARY LOG VIEW — Live Current Turn + Consolidated Expandable Passed Turns */
          <div className="cell-scroll flex flex-1 min-h-0 flex-col gap-2.5 overflow-y-auto pr-0.5">
            {todayEntryCount > 0 ? (
              <>
                {/* Current Turn — Expanded Individual Entries */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2 px-0.5 text-[10px] font-bold text-[var(--ink-muted)]">
                    <span>Current · {currentStageName}</span>
                    <span className="tabular-nums">
                      {currentTurnEntries.length}{' '}
                      {currentTurnEntries.length === 1 ? 'event' : 'events'}
                    </span>
                  </div>

                  {currentTurnEntries.length > 0 ? (
                    <ol className="flex flex-col gap-1.5">
                      {currentTurnEntries.map((entry) => (
                        <li
                          key={entry.id}
                          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)] px-2.5 py-2"
                        >
                          <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-[var(--ink-muted)]">
                            <span className="inline-flex items-center gap-1">
                              <DiaryCategoryIcon category={entry.category} />
                              <span>{entry.stageName}</span>
                            </span>
                            <span className="tabular-nums opacity-75">Day {entry.day}</span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-[var(--ink-primary)]">
                            {entry.text}
                          </p>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p className="px-0.5 text-[11px] text-[var(--ink-muted)]">
                      No events recorded yet for {currentStageName}.
                    </p>
                  )}
                </div>

                {/* Passed Turns Today — Consolidated 1 Entry Per Turn (Expandable) */}
                {passedTodayTurns.length > 0 && (
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2 px-0.5 text-[10px] font-bold text-[var(--ink-muted)]">
                      <span>Passed Turns</span>
                      <span className="tabular-nums">{passedTodayTurns.length}</span>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      {passedTodayTurns.map((turn) => renderConsolidatedTurn(turn, false))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--surface-slot)] p-4 text-center">
                <BookHeart className="h-6 w-6 opacity-65" aria-hidden="true" />
                <p className="mt-1.5 text-xs font-semibold text-[var(--ink-secondary)]">
                  Day {day} Diary
                </p>
                <p className="mt-0.5 text-[11px] text-[var(--ink-muted)]">
                  Today&apos;s events will be recorded here as the day unfolds.
                </p>
              </div>
            )}

            {/* Collapsible Earlier Days Archive (also consolidated by turn) */}
            {earlierDayGroups.length > 0 && (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)]">
                <button
                  type="button"
                  aria-expanded={earlierDaysOpen}
                  onClick={() => setEarlierDaysOpen((open) => !open)}
                  className="flex w-full cursor-pointer items-center justify-between gap-2 px-2.5 py-1.5 text-left transition-colors hover:bg-[var(--surface-cell-hover)]"
                >
                  <span className="text-[11px] font-bold text-[var(--ink-secondary)]">
                    Earlier Days
                  </span>
                  <span className="flex items-center gap-1 text-[10px] font-semibold tabular-nums text-[var(--ink-muted)]">
                    <span>{earlierDayGroups.length}</span>
                    <ChevronDown
                      className={`h-3 w-3 transition-transform duration-200 ${
                        earlierDaysOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </span>
                </button>

                {earlierDaysOpen && (
                  <div className="flex flex-col gap-2 border-t border-[var(--border-subtle)] p-2">
                    {earlierDayGroups.map((dayGroup) => (
                      <div key={dayGroup.day} className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between px-0.5 text-[10px] font-bold text-[var(--ink-muted)]">
                          <span>Day {dayGroup.day}</span>
                          <span className="tabular-nums">
                            {dayGroup.turns.length}{' '}
                            {dayGroup.turns.length === 1 ? 'turn' : 'turns'}
                          </span>
                        </div>
                        {dayGroup.turns.map((turn) => renderConsolidatedTurn(turn, false))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
