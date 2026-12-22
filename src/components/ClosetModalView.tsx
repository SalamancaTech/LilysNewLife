import { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ChevronDown,
  PackageMinus,
  PackagePlus,
  Search,
  Shirt,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CLOTHING_CATEGORIES,
  getClothingCategoryMeta,
  getClothingItemById,
} from '../data/wardrobe';
import type { ClothingCategory, ClothingItem, WardrobeState } from '../types/game';

interface ClosetModalViewProps {
  wardrobe: WardrobeState;
  cheatMode: boolean;
  onEquipItem: (itemId: string) => void;
  onUnequipSlot: (category: ClothingCategory, destination?: 'inventory' | 'closet') => void;
  onMoveClosetToInventory: (itemId: string) => void;
  onMoveInventoryToCloset: (itemId: string) => void;
  onCheatAddAllToInventory: () => void;
  onReturnAllInventoryToCloset: () => void;
}

function formatTooltip(item: ClothingItem): string {
  const lines: string[] = [item.name];
  if (item.tier) lines.push(`Tier: ${item.tier}`);
  const stats: string[] = [];
  if (typeof item.exposure === 'number') stats.push(`Exposure ${item.exposure}%`);
  if (typeof item.insulation === 'number') stats.push(`Insulation ${item.insulation}`);
  if (typeof item.heatStress === 'number') stats.push(`Heat Stress ${item.heatStress}`);
  if (typeof item.support === 'number') stats.push(`Support ${item.support}/10`);
  if (typeof item.coverage === 'number') stats.push(`Coverage ${item.coverage}%`);
  if (item.vplRisk) stats.push(`VPL Risk ${item.vplRisk}`);
  if (typeof item.mobility === 'number') stats.push(`Mobility ${item.mobility}/10`);
  if (typeof item.graceReq === 'number') stats.push(`Grace Req ${item.graceReq}`);
  if (typeof item.noise === 'number') stats.push(`Noise ${item.noise}/10`);
  if (stats.length > 0) lines.push(stats.join(' · '));
  if (item.description) lines.push(item.description);
  return lines.join('\n');
}

export function ClosetModalView({
  wardrobe,
  cheatMode,
  onEquipItem,
  onUnequipSlot,
  onMoveClosetToInventory,
  onMoveInventoryToCloset,
  onCheatAddAllToInventory,
  onReturnAllInventoryToCloset,
}: ClosetModalViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [openCategories, setOpenCategories] = useState<
    Record<ClothingCategory, boolean>
  >({
    jackets: false,
    dresses: false,
    tops: false,
    bottoms: false,
    bras: false,
    panties: false,
    shoes: false,
    accessories: false,
  });

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isSearching = normalizedQuery.length > 0;

  const closetByCategory = useMemo(() => {
    const map: Record<ClothingCategory, ClothingItem[]> = {
      jackets: [],
      dresses: [],
      tops: [],
      bottoms: [],
      bras: [],
      panties: [],
      shoes: [],
      accessories: [],
    };

    for (const id of wardrobe.closetIds) {
      const item = getClothingItemById(id);
      if (!item) continue;
      if (normalizedQuery) {
        const haystack = [item.name, item.tier ?? '', ...(item.tags ?? [])]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(normalizedQuery)) continue;
      }
      map[item.category].push(item);
    }

    return map;
  }, [wardrobe.closetIds, normalizedQuery]);

  const carriedItems = useMemo(
    () =>
      wardrobe.inventoryIds
        .map((id) => getClothingItemById(id))
        .filter((item): item is ClothingItem => item !== null),
    [wardrobe.inventoryIds]
  );

  const equippedEntries = useMemo(
    () =>
      CLOTHING_CATEGORIES.map((cat) => ({
        category: cat,
        item: getClothingItemById(wardrobe.equipped[cat.id]),
      })),
    [wardrobe.equipped]
  );

  const wornCount = equippedEntries.filter((e) => e.item !== null).length;
  const matchedClosetCount = CLOTHING_CATEGORIES.reduce(
    (sum, cat) => sum + closetByCategory[cat.id].length,
    0
  );

  const toggleCategory = (cat: ClothingCategory) => {
    setOpenCategories((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  return (
    <div className="flex flex-1 min-h-0 flex-col gap-3">
      {/* Top Bar: Summary & Quick Transfer Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)] px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[var(--ink-secondary)]">
          <span className="inline-flex items-center gap-1.5 font-bold text-[var(--ink-primary)]">
            <Shirt className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>In Closet: {wardrobe.closetIds.length}</span>
          </span>
          <span aria-hidden="true">·</span>
          <span>Carried in Inventory: {carriedItems.length}</span>
          <span aria-hidden="true">·</span>
          <span>Wearing: {wornCount} / 8</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {carriedItems.length > 0 && (
            <button
              type="button"
              onClick={onReturnAllInventoryToCloset}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-control)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:bg-[var(--surface-cell-hover)]"
            >
              <PackageMinus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Store All Carried</span>
            </button>
          )}
          {cheatMode && wardrobe.closetIds.length > 0 && (
            <button
              type="button"
              onClick={onCheatAddAllToInventory}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--accent-primary)] bg-[var(--surface-control)] px-2.5 py-1 text-xs font-bold text-[var(--ink-primary)] shadow-[var(--glow-btn)] transition-colors hover:bg-[var(--surface-cell-hover)]"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Cheat: Add All to Inventory</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Two-Column Storage Area */}
      <div className="grid flex-1 min-h-0 grid-cols-1 gap-3 md:grid-cols-[1.35fr_1fr]">
        {/* Left Column: Stored in Closet */}
        <div className="flex min-h-0 flex-col gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)] p-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[var(--ink-primary)]">
              Stored in Closet
            </h3>
            <span className="text-xs font-semibold tabular-nums text-[var(--ink-muted)]">
              {matchedClosetCount} items
            </span>
          </div>

          {/* Search Closet */}
          <div className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[var(--ink-muted)]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search closet clothes or tags..."
              aria-label="Search Lily's Closet"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-cell)] py-1.5 pl-8 pr-7 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear closet search"
                className="absolute right-2 cursor-pointer rounded p-0.5 text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="cell-scroll flex flex-1 min-h-0 flex-col gap-1.5 overflow-y-auto pr-1">
            {CLOTHING_CATEGORIES.map((cat) => {
              const items = closetByCategory[cat.id];
              if (isSearching && items.length === 0) return null;
              const isOpen = isSearching || openCategories[cat.id];

              return (
                <div
                  key={cat.id}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-cell)]"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleCategory(cat.id)}
                    className="flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 text-left transition-colors hover:bg-[var(--surface-cell-hover)]"
                  >
                    <span className="text-xs font-bold text-[var(--ink-primary)]">
                      {cat.pluralLabel}
                    </span>
                    <span className="flex items-center gap-1.5 text-[11px] font-semibold tabular-nums text-[var(--ink-muted)]">
                      <span>{items.length}</span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </span>
                  </button>

                  {isOpen && (
                    <div className="flex flex-col gap-1 border-t border-[var(--border-subtle)] p-2">
                      {items.length > 0 ? (
                        items.map((item) => (
                          <div
                            key={item.id}
                            title={formatTooltip(item)}
                            className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-slot)] px-2.5 py-1.5 transition-colors hover:border-[var(--accent-primary)]"
                          >
                            <div className="min-w-0">
                              <div className="truncate text-xs font-semibold text-[var(--ink-primary)]">
                                {item.name}
                              </div>
                              {item.tier && (
                                <div className="truncate text-[10px] text-[var(--ink-muted)]">
                                  {item.tier}
                                </div>
                              )}
                            </div>

                            <div className="flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                onClick={() => onEquipItem(item.id)}
                                title={`Put on ${item.name}`}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[var(--accent-primary)] bg-[var(--surface-control)] px-2 py-1 text-[10px] font-bold text-[var(--ink-primary)] shadow-[var(--glow-btn)] transition-colors hover:bg-[var(--surface-cell-hover)]"
                              >
                                <Shirt className="h-3 w-3 shrink-0" aria-hidden="true" />
                                <span>Wear</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onMoveClosetToInventory(item.id)}
                                title={`Pack ${item.name} into Inventory`}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-control)] px-2 py-1 text-[10px] font-bold text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:bg-[var(--surface-cell-hover)]"
                              >
                                <PackagePlus className="h-3 w-3 shrink-0" aria-hidden="true" />
                                <span>To Bag</span>
                              </button>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="rounded-md border border-dashed border-[var(--border-subtle)] px-2 py-2 text-center text-[11px] text-[var(--ink-muted)]">
                          No {cat.pluralLabel.toLowerCase()} in closet.
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {isSearching && matchedClosetCount === 0 && (
              <div className="rounded-lg border border-dashed border-[var(--border-subtle)] bg-[var(--surface-cell)] px-3 py-4 text-center text-xs text-[var(--ink-muted)]">
                No matching clothes found in Lily&apos;s Closet.
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Carried Inventory & Currently Wearing */}
        <div className="cell-scroll flex min-h-0 flex-col gap-3 overflow-y-auto pr-1">
          {/* Carried in Inventory */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)] p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--ink-primary)]">
                <ArrowLeftRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Carried in Inventory</span>
              </h3>
              <span className="text-xs font-semibold tabular-nums text-[var(--ink-muted)]">
                {carriedItems.length}
              </span>
            </div>

            {carriedItems.length > 0 ? (
              <div className="flex flex-col gap-1">
                {carriedItems.map((item) => {
                  const catMeta = getClothingCategoryMeta(item.category);
                  return (
                    <div
                      key={item.id}
                      title={formatTooltip(item)}
                      className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-cell)] px-2.5 py-1.5"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold">
                          {item.name}
                        </div>
                        <div className="truncate text-[10px] text-[var(--ink-muted)]">
                          {catMeta.label}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEquipItem(item.id)}
                          className="cursor-pointer rounded-md border border-[var(--accent-primary)] bg-[var(--surface-control)] px-2 py-1 text-[10px] font-bold text-[var(--ink-primary)] transition-colors hover:bg-[var(--surface-cell-hover)]"
                        >
                          Wear
                        </button>
                        <button
                          type="button"
                          onClick={() => onMoveInventoryToCloset(item.id)}
                          title={`Store ${item.name} back in Lily's Closet`}
                          className="cursor-pointer rounded-md border border-[var(--border-subtle)] bg-[var(--surface-control)] px-2 py-1 text-[10px] font-bold text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:bg-[var(--surface-cell-hover)]"
                        >
                          Store
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-[var(--border-subtle)] bg-[var(--surface-cell)] px-3 py-3 text-center text-xs text-[var(--ink-muted)]">
                No extra clothes packed in Inventory. Use <strong>To Bag</strong> on any
                closet item to carry it with you.
              </div>
            )}
          </div>

          {/* Currently Wearing */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)] p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[var(--ink-primary)]">
                Currently Wearing
              </h3>
              <span className="text-xs font-semibold tabular-nums text-[var(--ink-muted)]">
                {wornCount} / 8
              </span>
            </div>

            <div className="flex flex-col gap-1">
              {equippedEntries.map(({ category, item }) => (
                <div
                  key={category.id}
                  title={item ? formatTooltip(item) : undefined}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-cell)] px-2.5 py-1.5"
                >
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold leading-none text-[var(--ink-muted)]">
                      {category.label}
                    </div>
                    <div
                      className={`mt-0.5 truncate text-xs font-semibold ${
                        item
                          ? 'text-[var(--ink-primary)]'
                          : 'italic text-[var(--ink-muted)] opacity-70'
                      }`}
                    >
                      {item ? item.name : category.emptyLabel}
                    </div>
                  </div>

                  {item && (
                    <button
                      type="button"
                      onClick={() => onUnequipSlot(category.id, 'closet')}
                      title={`Remove ${item.name} and hang in Lily's Closet`}
                      className="shrink-0 cursor-pointer rounded-md border border-[var(--border-subtle)] bg-[var(--surface-control)] px-2 py-1 text-[10px] font-bold text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:bg-[var(--surface-cell-hover)]"
                    >
                      Store
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
