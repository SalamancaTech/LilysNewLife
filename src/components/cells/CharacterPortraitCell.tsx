import { useMemo, useState } from 'react';
import {
  ChevronDown,
  DoorOpen,
  MinusCircle,
  PackageMinus,
  PlusCircle,
  Search,
  Shirt,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react';
import { LILY_PORTRAIT_SRC } from '../../data/gameConfig';
import {
  CLOTHING_CATEGORIES,
  getClothingItemById,
  getClothingLayerUrl,
} from '../../data/wardrobe';
import type { ClothingCategory, ClothingItem, WardrobeState } from '../../types/game';
import { useStagedSwap } from '../../utils/usePresenceTransition';

interface CharacterPortraitCellProps {
  wardrobe: WardrobeState;
  isAtLilyCloset: boolean;
  cheatMode: boolean;
  onEquipItem: (itemId: string) => void;
  onUnequipSlot: (category: ClothingCategory) => void;
  onOpenCloset: () => void;
  onCheatAddAllToInventory: () => void;
  onReturnAllInventoryToCloset: () => void;
}

type Cell12Mode = 'portrait' | 'inventory';

type InventoryGroupId =
  | 'clothing'
  | 'snacks'
  | 'trinkets'
  | 'weapons'
  | 'quest-items'
  | 'misc';

interface PlaceholderInventoryGroup {
  id: Exclude<InventoryGroupId, 'clothing'>;
  label: string;
  emptyMessage: string;
}

const EXTRA_INVENTORY_GROUPS: ReadonlyArray<PlaceholderInventoryGroup> = [
  {
    id: 'snacks',
    label: 'Snacks',
    emptyMessage: 'No snacks in inventory yet.',
  },
  {
    id: 'trinkets',
    label: 'Trinkets',
    emptyMessage: 'No trinkets in inventory yet.',
  },
  {
    id: 'weapons',
    label: 'Weapons',
    emptyMessage: 'No weapons in inventory yet.',
  },
  {
    id: 'quest-items',
    label: 'Quest Items',
    emptyMessage: 'No quest items in inventory yet.',
  },
  {
    id: 'misc',
    label: 'Misc.',
    emptyMessage: 'No miscellaneous items in inventory yet.',
  },
];

function formatItemTooltip(item: ClothingItem): string {
  const parts: string[] = [item.name];
  if (item.tier) {
    parts.push(`Tier: ${item.tier}`);
  }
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
  if (stats.length > 0) {
    parts.push(stats.join(' · '));
  }
  if (item.description) {
    parts.push(item.description);
  }
  return parts.join('\n');
}

/**
 * Cell 12: Character Profile <-> Clothing & General Inventory toggle.
 * - Profile mode gives full height to Lily's portrait and outfit layer PNGs.
 * - Inventory mode shows only clothes currently worn or carried on Lily
 *   (unworn wardrobe items live in Lily's Closet at Location 1.2 unless packed
 *   or moved via Cheat Mode).
 */
export function CharacterPortraitCell({
  wardrobe,
  isAtLilyCloset,
  cheatMode,
  onEquipItem,
  onUnequipSlot,
  onOpenCloset,
  onCheatAddAllToInventory,
  onReturnAllInventoryToCloset,
}: CharacterPortraitCellProps) {
  const [mode, setMode] = useState<Cell12Mode>('portrait');
  const [outfitOpen, setOutfitOpen] = useState(false);
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<InventoryGroupId, boolean>>({
    clothing: false,
    snacks: false,
    trinkets: false,
    weapons: false,
    'quest-items': false,
    misc: false,
  });
  const [openClothingCategories, setOpenClothingCategories] = useState<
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
  const [pickerCategory, setPickerCategory] = useState<ClothingCategory | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [portraitFailed, setPortraitFailed] = useState(false);

  const { displayed: displayedMode, phase: swapPhase } = useStagedSwap(
    mode,
    mode,
    120,
    220
  );

  const toggleGroup = (groupId: InventoryGroupId) => {
    setOpenGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  const toggleClothingCategory = (category: ClothingCategory) => {
    setOpenClothingCategories((prev) => ({
      ...prev,
      [category]: !prev[category],
    }));
  };

  const equippedEntries = useMemo(
    () =>
      CLOTHING_CATEGORIES.map((cat) => ({
        category: cat,
        item: getClothingItemById(wardrobe.equipped[cat.id]),
      })),
    [wardrobe.equipped]
  );

  const wornItemIds = useMemo(
    () =>
      new Set(
        Object.values(wardrobe.equipped).filter((id): id is string => Boolean(id))
      ),
    [wardrobe.equipped]
  );

  const wornItems = useMemo(
    () =>
      equippedEntries
        .filter(
          (
            entry
          ): entry is {
            category: (typeof CLOTHING_CATEGORIES)[number];
            item: ClothingItem;
          } => entry.item !== null
        )
        .sort((a, b) => a.category.layerOrder - b.category.layerOrder),
    [equippedEntries]
  );

  // Only items currently carried in Lily's Inventory (not in the Closet)
  const carriedByCategory = useMemo(() => {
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
    for (const id of wardrobe.inventoryIds) {
      const item = getClothingItemById(id);
      if (item) {
        map[item.category].push(item);
      }
    }
    return map;
  }, [wardrobe.inventoryIds]);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isSearching = normalizedQuery.length > 0;

  // Clothing items on Lily's person (currently worn + carried in Inventory)
  const onPersonClothingByCategory = useMemo(() => {
    const combinedIds = Array.from(
      new Set([
        ...Object.values(wardrobe.equipped).filter((id): id is string => Boolean(id)),
        ...wardrobe.inventoryIds,
      ])
    );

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

    for (const id of combinedIds) {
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
  }, [wardrobe.equipped, wardrobe.inventoryIds, normalizedQuery]);

  const totalOnPersonClothingCount = useMemo(
    () =>
      CLOTHING_CATEGORIES.reduce(
        (sum, cat) => sum + onPersonClothingByCategory[cat.id].length,
        0
      ),
    [onPersonClothingByCategory]
  );

  const canAccessCloset = isAtLilyCloset || cheatMode;

  return (
    <section
      data-cell-id={12}
      data-cell-slot="portrait"
      aria-label="Cell 12: Character Profile and Inventory"
      className="game-cell relative flex h-full w-full min-h-0 min-w-0 flex-col overflow-hidden p-2.5"
    >
      {/* Header Row: Cell Index + Profile/Inventory Toggle */}
      <div
        data-cell-layer="header"
        className="mb-2 flex shrink-0 items-center justify-between gap-2"
      >
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="text-[11px] font-bold tabular-nums leading-none opacity-80">
            12
          </span>
          <span className="truncate text-xs font-bold leading-none opacity-85">
            {mode === 'portrait' ? 'Profile' : 'Inventory'}
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Toggle character profile and inventory"
          className="inline-flex shrink-0 items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-slot)] p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'portrait'}
            onClick={() => setMode('portrait')}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold leading-none transition-colors ${
              mode === 'portrait'
                ? 'bg-[var(--surface-control)] text-[var(--ink-primary)] shadow-[var(--glow-btn)]'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <UserRound className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>Profile</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'inventory'}
            onClick={() => setMode('inventory')}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold leading-none transition-colors ${
              mode === 'inventory'
                ? 'bg-[var(--surface-control)] text-[var(--ink-primary)] shadow-[var(--glow-btn)]'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <Shirt className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>Inventory</span>
          </button>
        </div>
      </div>

      {/* Transitioning Body */}
      <div
        data-phase={swapPhase}
        className="subloc-stage-transition flex flex-1 min-h-0 flex-col overflow-hidden"
      >
        {displayedMode === 'portrait' ? (
          /* CHARACTER PROFILE VIEW — Full-height portrait canvas */
          <div className="relative flex flex-1 min-h-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)] p-2">
            {!portraitFailed ? (
              <img
                src={LILY_PORTRAIT_SRC}
                alt="Lily active body portrait"
                referrerPolicy="no-referrer"
                onError={() => setPortraitFailed(true)}
                className="max-h-full max-w-full object-contain drop-shadow-[0_0_12px_rgba(255,100,180,0.3)]"
              />
            ) : (
              <div className="flex flex-col items-center justify-center gap-1.5 text-center opacity-75">
                <UserRound className="h-10 w-10" aria-hidden="true" />
                <span className="text-xs font-semibold">Lily Portrait</span>
              </div>
            )}

            {/* Ready-to-render Outfit Layer PNG stack (in layerOrder) */}
            {wornItems.map(({ category, item }) => {
              const layerSrc = getClothingLayerUrl(item);
              if (!layerSrc) return null;
              return (
                <img
                  key={item.id}
                  src={layerSrc}
                  alt={item.name}
                  style={{ zIndex: category.layerOrder }}
                  className="pointer-events-none absolute inset-0 m-auto max-h-full max-w-full object-contain"
                />
              );
            })}
          </div>
        ) : (
          /* INVENTORY VIEW — Collapsible Sections (collapsed by default) */
          <div className="cell-scroll flex flex-1 min-h-0 flex-col gap-2 overflow-y-auto pr-0.5">
            {/* Expandable Section 1: Current Outfit */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)]">
              <button
                type="button"
                aria-expanded={outfitOpen}
                onClick={() => setOutfitOpen((open) => !open)}
                className="flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 text-left transition-colors hover:bg-[var(--surface-cell-hover)]"
              >
                <span className="text-xs font-bold text-[var(--ink-primary)]">
                  Current Outfit
                </span>
                <span className="flex items-center gap-1.5 text-[11px] font-semibold tabular-nums text-[var(--ink-muted)]">
                  <span>{wornItems.length} / 8</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      outfitOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </span>
              </button>

              {outfitOpen && (
                <div className="flex flex-col gap-1 border-t border-[var(--border-subtle)] p-2">
                  {equippedEntries.map(({ category, item }) => {
                    const availableCarried = carriedByCategory[category.id];
                    const isPickerOpen = pickerCategory === category.id;

                    return (
                      <div
                        key={category.id}
                        title={item ? formatItemTooltip(item) : undefined}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-cell)] px-2.5 py-1.5"
                      >
                        <div className="flex items-center justify-between gap-1.5">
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

                          <div className="flex shrink-0 items-center gap-1">
                            {availableCarried.length > 0 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setPickerCategory((cur) =>
                                    cur === category.id ? null : category.id
                                  )
                                }
                                title={`Choose ${category.label.toLowerCase()} from carried inventory`}
                                className="inline-flex cursor-pointer items-center gap-0.5 rounded-md border border-[var(--accent-primary)] bg-[var(--surface-control)] px-1.5 py-1 text-[10px] font-bold text-[var(--ink-primary)] transition-colors hover:bg-[var(--surface-cell-hover)]"
                              >
                                <PlusCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                                <span>{item ? 'Swap' : 'Add'}</span>
                              </button>
                            )}

                            {item && (
                              <button
                                type="button"
                                onClick={() => {
                                  onUnequipSlot(category.id);
                                  if (isPickerOpen) setPickerCategory(null);
                                }}
                                title={`Remove ${item.name} into Inventory`}
                                className="inline-flex cursor-pointer items-center gap-0.5 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-control)] px-1.5 py-1 text-[10px] font-bold text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:bg-[var(--surface-cell-hover)]"
                              >
                                <MinusCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                                <span>Remove</span>
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Inline Add/Swap Picker for this clothing slot (from carried Inventory) */}
                        {isPickerOpen && availableCarried.length > 0 && (
                          <div className="cell-scroll mt-1.5 flex max-h-40 flex-col gap-1 overflow-y-auto border-t border-[var(--border-subtle)] pt-1.5 pr-0.5">
                            {availableCarried.map((candidate) => (
                              <button
                                key={candidate.id}
                                type="button"
                                title={formatItemTooltip(candidate)}
                                onClick={() => {
                                  onEquipItem(candidate.id);
                                  setPickerCategory(null);
                                }}
                                className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-md border border-transparent bg-[var(--surface-slot)] px-2 py-1 text-left text-[11px] font-semibold transition-colors hover:border-[var(--accent-primary)] hover:bg-[var(--surface-cell-hover)]"
                              >
                                <span className="truncate">{candidate.name}</span>
                                <span className="shrink-0 text-[10px] font-bold text-[var(--ink-secondary)]">
                                  Wear
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Expandable Section 2: Inventory (Carried on Lily's Person) */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)]">
              <button
                type="button"
                aria-expanded={inventoryOpen}
                onClick={() => setInventoryOpen((open) => !open)}
                className="flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 text-left transition-colors hover:bg-[var(--surface-cell-hover)]"
              >
                <span className="text-xs font-bold text-[var(--ink-primary)]">
                  Inventory
                </span>
                <span className="flex items-center gap-1.5 text-[11px] font-semibold tabular-nums text-[var(--ink-muted)]">
                  <span>{totalOnPersonClothingCount}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      inventoryOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </span>
              </button>

              {inventoryOpen && (
                <div className="flex flex-col gap-1.5 border-t border-[var(--border-subtle)] p-2">
                  {/* Compact Search Input */}
                  <div className="relative flex items-center">
                    <Search
                      className="pointer-events-none absolute left-2 h-3 w-3 text-[var(--ink-muted)]"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search carried items..."
                      aria-label="Search inventory"
                      className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--surface-cell)] py-1 pl-6 pr-6 text-[11px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="Clear inventory search"
                        className="absolute right-1.5 cursor-pointer rounded p-0.5 text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                      >
                        <X className="h-3 w-3" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  {/* Inventory Group: Clothing (Only Worn + Carried Items) */}
                  <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-cell)]">
                    <button
                      type="button"
                      aria-expanded={isSearching || openGroups.clothing}
                      onClick={() => toggleGroup('clothing')}
                      className="flex w-full cursor-pointer items-center justify-between gap-2 px-2.5 py-1.5 text-left transition-colors hover:bg-[var(--surface-cell-hover)]"
                    >
                      <span className="text-[11px] font-bold text-[var(--ink-primary)]">
                        Clothing
                      </span>
                      <span className="flex items-center gap-1 text-[10px] font-semibold tabular-nums text-[var(--ink-muted)]">
                        <span>{totalOnPersonClothingCount}</span>
                        <ChevronDown
                          className={`h-3 w-3 transition-transform duration-200 ${
                            isSearching || openGroups.clothing ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </span>
                    </button>

                    {(isSearching || openGroups.clothing) && (
                      <div className="flex flex-col gap-1 border-t border-[var(--border-subtle)] p-1.5">
                        {CLOTHING_CATEGORIES.map((cat) => {
                          const items = onPersonClothingByCategory[cat.id];
                          if (isSearching && items.length === 0) return null;
                          const isCategoryOpen =
                            isSearching || openClothingCategories[cat.id];

                          return (
                            <div
                              key={cat.id}
                              className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface-slot)]"
                            >
                              <button
                                type="button"
                                aria-expanded={isCategoryOpen}
                                onClick={() => toggleClothingCategory(cat.id)}
                                className="flex w-full cursor-pointer items-center justify-between gap-2 px-2 py-1.5 text-left transition-colors hover:bg-[var(--surface-cell-hover)]"
                              >
                                <span className="text-[11px] font-semibold text-[var(--ink-primary)]">
                                  {cat.pluralLabel}
                                </span>
                                <span className="flex items-center gap-1 text-[10px] font-semibold tabular-nums text-[var(--ink-muted)]">
                                  <span>{items.length}</span>
                                  <ChevronDown
                                    className={`h-3 w-3 transition-transform duration-200 ${
                                      isCategoryOpen ? 'rotate-180' : ''
                                    }`}
                                    aria-hidden="true"
                                  />
                                </span>
                              </button>

                              {isCategoryOpen && (
                                <div className="flex flex-col gap-1 border-t border-[var(--border-subtle)] p-1.5">
                                  {items.length > 0 ? (
                                    items.map((item) => {
                                      const isWorn = wornItemIds.has(item.id);
                                      return (
                                        <div
                                          key={item.id}
                                          title={formatItemTooltip(item)}
                                          className={`flex items-center justify-between gap-2 rounded-md border px-2 py-1.5 transition-colors ${
                                            isWorn
                                              ? 'border-[var(--accent-primary)] bg-[var(--surface-cell-hover)]'
                                              : 'border-[var(--border-subtle)] bg-[var(--surface-cell)] hover:border-[var(--accent-primary)]'
                                          }`}
                                        >
                                          <div className="min-w-0">
                                            <div className="truncate text-[11px] font-semibold">
                                              {item.name}
                                            </div>
                                            <div className="truncate text-[10px] text-[var(--ink-muted)]">
                                              {item.tier ? `${item.tier} · ` : ''}
                                              {isWorn ? 'Wearing' : 'Carried'}
                                            </div>
                                          </div>

                                          {isWorn ? (
                                            <button
                                              type="button"
                                              onClick={() => onUnequipSlot(item.category)}
                                              title={`Remove ${item.name}`}
                                              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-control)] px-1.5 py-1 text-[10px] font-bold text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:bg-[var(--surface-cell-hover)]"
                                            >
                                              <MinusCircle
                                                className="h-3 w-3 shrink-0"
                                                aria-hidden="true"
                                              />
                                              <span>Remove</span>
                                            </button>
                                          ) : (
                                            <button
                                              type="button"
                                              onClick={() => onEquipItem(item.id)}
                                              title={`Wear ${item.name}`}
                                              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-[var(--accent-primary)] bg-[var(--surface-control)] px-1.5 py-1 text-[10px] font-bold text-[var(--ink-primary)] shadow-[var(--glow-btn)] transition-colors hover:bg-[var(--surface-cell-hover)]"
                                            >
                                              <PlusCircle
                                                className="h-3 w-3 shrink-0"
                                                aria-hidden="true"
                                              />
                                              <span>Add</span>
                                            </button>
                                          )}
                                        </div>
                                      );
                                    })
                                  ) : (
                                    <div className="rounded-md border border-dashed border-[var(--border-subtle)] px-2 py-2 text-center text-[10px] text-[var(--ink-muted)]">
                                      None carried (check Lily&apos;s Closet).
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}

                        {isSearching && totalOnPersonClothingCount === 0 && (
                          <div className="rounded-md border border-dashed border-[var(--border-subtle)] px-2 py-2.5 text-center text-[11px] text-[var(--ink-muted)]">
                            No matching carried items.
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Additional Future Inventory Groups (Snacks, Trinkets, Weapons, Quest Items, Misc.) */}
                  {!isSearching &&
                    EXTRA_INVENTORY_GROUPS.map((group) => {
                      const isGroupOpen = openGroups[group.id];
                      return (
                        <div
                          key={group.id}
                          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-cell)]"
                        >
                          <button
                            type="button"
                            aria-expanded={isGroupOpen}
                            onClick={() => toggleGroup(group.id)}
                            className="flex w-full cursor-pointer items-center justify-between gap-2 px-2.5 py-1.5 text-left transition-colors hover:bg-[var(--surface-cell-hover)]"
                          >
                            <span className="text-[11px] font-bold text-[var(--ink-primary)]">
                              {group.label}
                            </span>
                            <span className="flex items-center gap-1 text-[10px] font-semibold tabular-nums text-[var(--ink-muted)]">
                              <span>0</span>
                              <ChevronDown
                                className={`h-3 w-3 transition-transform duration-200 ${
                                  isGroupOpen ? 'rotate-180' : ''
                                }`}
                                aria-hidden="true"
                              />
                            </span>
                          </button>

                          {isGroupOpen && (
                            <div className="border-t border-[var(--border-subtle)] p-2 text-center text-[10px] italic text-[var(--ink-muted)]">
                              {group.emptyMessage}
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              )}
            </div>

            {/* Closet Status & Cheat Mode Shortcuts */}
            <div className="flex flex-col gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)] p-2.5">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-semibold text-[var(--ink-secondary)]">
                  Lily&apos;s Closet
                </span>
                <span className="tabular-nums text-[var(--ink-muted)]">
                  {wardrobe.closetIds.length} stored
                </span>
              </div>

              {canAccessCloset ? (
                <button
                  type="button"
                  onClick={onOpenCloset}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[var(--accent-primary)] bg-[var(--surface-control)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--ink-primary)] shadow-[var(--glow-btn)] transition-colors hover:bg-[var(--surface-cell-hover)]"
                >
                  <DoorOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Open Lily&apos;s Closet</span>
                </button>
              ) : (
                <p className="text-[10px] leading-snug text-[var(--ink-muted)]">
                  Visit Lily&apos;s Residence → Lily Closet to swap or pack clothes.
                </p>
              )}

              {cheatMode && (
                <div className="mt-0.5 flex flex-wrap gap-1 border-t border-[var(--border-subtle)] pt-1.5">
                  {wardrobe.closetIds.length > 0 && (
                    <button
                      type="button"
                      onClick={onCheatAddAllToInventory}
                      className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-md border border-[var(--accent-primary)] bg-[var(--surface-control)] px-2 py-1 text-[10px] font-bold text-[var(--ink-primary)] transition-colors hover:bg-[var(--surface-cell-hover)]"
                    >
                      <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>Add All Clothes</span>
                    </button>
                  )}
                  {wardrobe.inventoryIds.length > 0 && (
                    <button
                      type="button"
                      onClick={onReturnAllInventoryToCloset}
                      className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-control)] px-2 py-1 text-[10px] font-bold text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:bg-[var(--surface-cell-hover)]"
                    >
                      <PackageMinus className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>Return to Closet</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
