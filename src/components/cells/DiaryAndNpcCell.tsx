import { useEffect, useMemo, useState } from 'react';
import {
  BookHeart,
  ChevronDown,
  MapPin,
  MessageCircle,
  Shirt,
  Sun,
  UserRound,
  Wallet,
  X,
} from 'lucide-react';
import { getNpcAssetPaths } from '../../data/npcs';
import type { DiaryEntry, DiaryEntryCategory, NpcProfile } from '../../types/game';
import { useStagedSwap } from '../../utils/usePresenceTransition';

interface DiaryAndNpcCellProps {
  day: number;
  diaryEntries: ReadonlyArray<DiaryEntry>;
  interactingNpc: NpcProfile | null;
  onInspectNpc: (npcId: string) => void;
  onEndInteraction: () => void;
}

type Cell21Mode = 'diary' | 'npc';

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
 * Cell 21: Daily Event Diary <-> Active Interacting NPC Portrait.
 * - Defaults to Lily's daily diary log of events.
 * - Automatically displays the active NPC's image whenever an NPC is interacting
 *   with Lily, with a header toggle to switch over to the Diary at any time.
 */
export function DiaryAndNpcCell({
  day,
  diaryEntries,
  interactingNpc,
  onInspectNpc,
  onEndInteraction,
}: DiaryAndNpcCellProps) {
  const [mode, setMode] = useState<Cell21Mode>(interactingNpc ? 'npc' : 'diary');
  const [earlierDaysOpen, setEarlierDaysOpen] = useState(false);
  const [imageStageByNpc, setImageStageByNpc] = useState<
    Record<string, 'neutral' | 'profile' | 'fallback'>
  >({});

  // Switch cleanly to NPC portrait when a new interaction begins, and back to Diary when it ends
  const interactingNpcId = interactingNpc?.id ?? null;
  useEffect(() => {
    if (interactingNpcId) {
      setMode('npc');
    } else {
      setMode('diary');
    }
  }, [interactingNpcId]);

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

  const { todayEntries, earlierDayGroups } = useMemo(() => {
    const today: DiaryEntry[] = [];
    const earlierMap = new Map<number, DiaryEntry[]>();

    for (const entry of diaryEntries) {
      if (entry.day === day) {
        today.push(entry);
      } else {
        const list = earlierMap.get(entry.day) ?? [];
        list.push(entry);
        earlierMap.set(entry.day, list);
      }
    }

    const groups = Array.from(earlierMap.entries()).sort((a, b) => b[0] - a[0]);
    return { todayEntries: today, earlierDayGroups: groups };
  }, [diaryEntries, day]);

  const activeNpcForRender = displayedView.npc;
  const npcAssetPaths = activeNpcForRender
    ? getNpcAssetPaths(activeNpcForRender.id)
    : null;
  const currentImgStage = activeNpcForRender
    ? (imageStageByNpc[activeNpcForRender.id] ?? 'neutral')
    : 'fallback';
  const currentNpcImageSrc =
    npcAssetPaths && currentImgStage === 'neutral'
      ? npcAssetPaths.neutralImage
      : npcAssetPaths && currentImgStage === 'profile'
        ? npcAssetPaths.profileImage
        : null;

  const handleNpcImageError = (npcId: string) => {
    setImageStageByNpc((prev) => {
      const cur = prev[npcId] ?? 'neutral';
      if (cur === 'neutral') {
        return { ...prev, [npcId]: 'profile' };
      }
      return { ...prev, [npcId]: 'fallback' };
    });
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
            {todayEntries.length} {todayEntries.length === 1 ? 'entry' : 'entries'}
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
                  src={currentNpcImageSrc}
                  alt={activeNpcForRender.name}
                  referrerPolicy="no-referrer"
                  onError={() => handleNpcImageError(activeNpcForRender.id)}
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
          /* DAILY DIARY LOG VIEW */
          <div className="cell-scroll flex flex-1 min-h-0 flex-col gap-2 overflow-y-auto pr-0.5">
            {todayEntries.length > 0 ? (
              <ol className="flex flex-col gap-1.5">
                {todayEntries.map((entry) => (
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

            {/* Collapsible Previous Days Archive */}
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
                    {earlierDayGroups.map(([pastDay, entries]) => (
                      <div key={pastDay} className="flex flex-col gap-1">
                        <div className="text-[10px] font-bold text-[var(--ink-muted)]">
                          Day {pastDay}
                        </div>
                        {entries.map((entry) => (
                          <div
                            key={entry.id}
                            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-cell)] px-2 py-1.5"
                          >
                            <div className="flex items-center gap-1 text-[10px] font-semibold text-[var(--ink-muted)]">
                              <DiaryCategoryIcon category={entry.category} />
                              <span>{entry.stageName}</span>
                            </div>
                            <p className="mt-0.5 text-[11px] leading-snug text-[var(--ink-secondary)]">
                              {entry.text}
                            </p>
                          </div>
                        ))}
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
