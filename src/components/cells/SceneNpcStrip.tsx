import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getNpcAssetPaths } from '../../data/npcs';
import { useGithubAssetRevision } from '../../utils/githubAssets';
import type { NpcProfile } from '../../types/game';

interface SceneNpcStripProps {
  npcs: ReadonlyArray<NpcProfile>;
  interactingNpcId: string | null;
  hasSceneImage: boolean;
  onSelectNpc: (npcId: string) => void;
  onEndInteraction: () => void;
}

function getNpcInitials(name: string): string {
  const cleaned = name.replace(/["'“”()]/g, ' ').trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

/**
 * Docked horizontal NPC portrait strip anchored along the bottom of Cell 13.
 * Renders only when at least one NPC is present at the current location/stage.
 */
export function SceneNpcStrip({
  npcs,
  interactingNpcId,
  hasSceneImage,
  onSelectNpc,
  onEndInteraction,
}: SceneNpcStripProps) {
  useGithubAssetRevision();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [failedPortraitUrls, setFailedPortraitUrls] = useState<Record<string, boolean>>({});
  const [scrollState, setScrollState] = useState({
    canLeft: false,
    canRight: false,
  });

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setScrollState({
      canLeft: el.scrollLeft > 4,
      canRight: maxScroll > 4 && el.scrollLeft < maxScroll - 4,
    });
  }, []);

  useEffect(() => {
    updateScrollState();
    const el = scrollRef.current;
    if (!el) return;

    const observer = new ResizeObserver(() => updateScrollState());
    observer.observe(el);
    return () => observer.disconnect();
  }, [npcs.length, updateScrollState]);

  if (npcs.length === 0) return null;

  const interactingNpc = interactingNpcId
    ? (npcs.find((n) => n.id === interactingNpcId) ?? null)
    : null;
  const showArrows = scrollState.canLeft || scrollState.canRight;

  const scrollByAmount = (direction: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction * Math.max(160, el.clientWidth * 0.65),
      behavior: 'smooth',
    });
  };

  return (
    <div
      aria-label="Characters present in this location"
      className={`relative z-10 w-full shrink-0 border-t px-2.5 py-2 ${
        hasSceneImage
          ? 'border-white/15 bg-black/65 text-white backdrop-blur-sm'
          : 'border-[var(--border-subtle)] bg-[var(--surface-cell)]/90 text-[var(--ink-primary)]'
      }`}
    >
      {/* Header Row: Unboxed Present Count + Active Cue + Overflow Scroll Arrows */}
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <div
          className={`flex min-w-0 items-center gap-1.5 text-[11px] font-semibold ${
            hasSceneImage ? 'text-white/85' : 'text-[var(--ink-muted)]'
          }`}
        >
          <span>Present</span>
          <span aria-hidden="true">·</span>
          <span className="font-bold tabular-nums">{npcs.length}</span>
          {interactingNpc && (
            <>
              <span aria-hidden="true">·</span>
              <span
                className={`truncate ${
                  hasSceneImage ? 'text-white' : 'text-[var(--ink-primary)]'
                }`}
              >
                Talking to {interactingNpc.name}
              </span>
            </>
          )}
        </div>

        {showArrows && (
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => scrollByAmount(-1)}
              disabled={!scrollState.canLeft}
              aria-label="Scroll characters left"
              className={`inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded border transition-colors disabled:cursor-default disabled:opacity-35 ${
                hasSceneImage
                  ? 'border-white/25 bg-black/40 text-white hover:bg-white/15'
                  : 'border-[var(--border-subtle)] bg-[var(--surface-control)] text-[var(--ink-primary)] hover:border-[var(--accent-primary)]'
              }`}
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount(1)}
              disabled={!scrollState.canRight}
              aria-label="Scroll characters right"
              className={`inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded border transition-colors disabled:cursor-default disabled:opacity-35 ${
                hasSceneImage
                  ? 'border-white/25 bg-black/40 text-white hover:bg-white/15'
                  : 'border-[var(--border-subtle)] bg-[var(--surface-control)] text-[var(--ink-primary)] hover:border-[var(--accent-primary)]'
              }`}
            >
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* Horizontally Scrollable Portrait Strip */}
      <div
        ref={scrollRef}
        onScroll={updateScrollState}
        className="cell-scroll flex items-stretch gap-1.5 overflow-x-auto pb-0.5"
      >
        {npcs.map((npc) => {
          const isSelected = interactingNpcId === npc.id;
          const assets = getNpcAssetPaths(npc.id);
          const showImg = !failedPortraitUrls[assets.profileImage];

          return (
            <button
              key={npc.id}
              type="button"
              aria-pressed={isSelected}
              title={
                isSelected
                  ? `${npc.name} — Active (click to step away)`
                  : `Talk to ${npc.name} (${npc.role})`
              }
              onClick={() =>
                isSelected ? onEndInteraction() : onSelectNpc(npc.id)
              }
              className={`group flex w-[74px] shrink-0 cursor-pointer flex-col items-center gap-1 rounded-lg border px-1.5 py-1.5 text-center transition-[transform,background-color,border-color,box-shadow] duration-150 ease-out hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent-primary)] ${
                isSelected
                  ? hasSceneImage
                    ? 'border-[var(--accent-primary)] bg-white/20 text-white shadow-[var(--glow-btn)] -translate-y-0.5'
                    : 'border-[var(--accent-primary)] bg-[var(--surface-cell-hover)] text-[var(--ink-primary)] shadow-[var(--glow-btn)] -translate-y-0.5'
                  : hasSceneImage
                    ? 'border-white/20 bg-black/40 text-white/90 hover:border-white/55 hover:bg-black/55'
                    : 'border-[var(--border-subtle)] bg-[var(--surface-slot)] text-[var(--ink-primary)] hover:border-[var(--accent-primary)] hover:bg-[var(--surface-cell-hover)]'
              }`}
            >
              {/* Circular Portrait Thumbnail with Monogram Fallback */}
              <div
                className={`relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 ${
                  isSelected
                    ? 'border-[var(--accent-primary)]'
                    : hasSceneImage
                      ? 'border-white/30 bg-white/10'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-control)]'
                }`}
              >
                {showImg ? (
                  <img
                    key={assets.profileImage}
                    src={assets.profileImage}
                    alt={npc.name}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedPortraitUrls((prev) => ({
                        ...prev,
                        [assets.profileImage]: true,
                      }))
                    }
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className={`text-xs font-bold tracking-tight ${
                      hasSceneImage ? 'text-white/90' : 'text-[var(--ink-secondary)]'
                    }`}
                  >
                    {getNpcInitials(npc.name)}
                  </span>
                )}
              </div>

              {/* Single-Line Character Name + Explicit Active Label */}
              <span className="w-full truncate text-[10px] font-bold leading-tight">
                {npc.name}
              </span>
              {isSelected && (
                <span
                  className={`text-[9px] font-bold leading-none ${
                    hasSceneImage ? 'text-white/90' : 'text-[var(--ink-secondary)]'
                  }`}
                >
                  Active
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
