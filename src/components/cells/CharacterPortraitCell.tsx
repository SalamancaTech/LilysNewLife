import { useMemo, useState } from 'react';
import {
  ChevronDown,
  MinusCircle,
  PlusCircle,
  Shirt,
  UserRound,
} from 'lucide-react';
import { LILY_PORTRAIT_SRC } from '../../data/gameConfig';
import {
  CLOTHING_CATEGORIES,
  getClothingCategoryMeta,
  getClothingItemById,
  getClothingLayerUrl,
} from '../../data/wardrobe';
import type { ClothingCategory, ClothingItem, WardrobeState } from '../../types/game';
import { useStagedSwap } from '../../utils/usePresenceTransition';

interface CharacterPortraitCellProps {
  wardrobe: WardrobeState;
  onEquipItem: (itemId: string) => void;
  onUnequipSlot: (category: ClothingCategory) => void;
}

type Cell12Mode = 'portrait' | 'inventory';

/**
 * Cell 12: Character Profile <-> Clothing Inventory toggle.
 * - Profile mode gives full height to Lily's portrait and future outfit layer PNGs.
 * - Inventory mode provides two expandable categories ("Current Outfit" and "Inventory")
 *   from which clothing can be either worn/added or removed.
 */
export function CharacterPortraitCell({
  wardrobe,
  onEquipItem,
  onUnequipSlot,
}: CharacterPortraitCellProps) {
  const [mode, setMode] = useState<Cell12Mode>('portrait');
  const [outfitOpen, setOutfitOpen] = useState(true);
  const [inventoryOpen, setInventoryOpen] = useState(true);
  const [pickerCategory, setPickerCategory] = useState<ClothingCategory | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<'all' | ClothingCategory>('all');
  const [portraitFailed, setPortraitFailed] = useState(false);

  const { displayed: displayedMode, phase: swapPhase } = useStagedSwap(
    mode,
    mode,
    120,
    220
  );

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

  const storedByCategory = useMemo(() => {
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

  // All owned items (currently worn + stored) so users can Wear or Remove directly from Inventory
  const allOwnedItems = useMemo(() => {
    const combinedIds = Array.from(
      new Set([
        ...Object.values(wardrobe.equipped).filter((id): id is string => Boolean(id)),
        ...wardrobe.inventoryIds,
      ])
    );
    return combinedIds
      .map((id) => getClothingItemById(id))
      .filter((item): item is ClothingItem => item !== null)
      .filter((item) => categoryFilter === 'all' || item.category === categoryFilter);
  }, [wardrobe.equipped, wardrobe.inventoryIds, categoryFilter]);

  return (
    <section
      data-cell-id={12}
      data-cell-slot="portrait"
      aria-label="Cell 12: Character Profile and Clothing Inventory"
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
          aria-label="Toggle character profile and clothing inventory"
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
          /* INVENTORY VIEW — Two Expandable Categories: Current Outfit & Inventory */
          <div className="cell-scroll flex flex-1 min-h-0 flex-col gap-2 overflow-y-auto pr-0.5">
            {/* Expandable Category 1: Current Outfit */}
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
                    const availableStored = storedByCategory[category.id];
                    const isPickerOpen = pickerCategory === category.id;

                    return (
                      <div
                        key={category.id}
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
                              {item ? item.name : 'Empty'}
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-1">
                            {availableStored.length > 0 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setPickerCategory((cur) =>
                                    cur === category.id ? null : category.id
                                  )
                                }
                                title={`Choose a ${category.label.toLowerCase()} from inventory`}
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
                                title={`Remove ${item.name}`}
                                className="inline-flex cursor-pointer items-center gap-0.5 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-control)] px-1.5 py-1 text-[10px] font-bold text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:bg-[var(--surface-cell-hover)]"
                              >
                                <MinusCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                                <span>Remove</span>
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Inline Add/Swap Picker for this clothing slot */}
                        {isPickerOpen && availableStored.length > 0 && (
                          <div className="mt-1.5 flex flex-col gap-1 border-t border-[var(--border-subtle)] pt-1.5">
                            {availableStored.map((candidate) => (
                              <button
                                key={candidate.id}
                                type="button"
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

            {/* Expandable Category 2: Inventory (Wear or Remove any owned article) */}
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
                  <span>{allOwnedItems.length}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      inventoryOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </span>
              </button>

              {inventoryOpen && (
                <div className="flex flex-col gap-2 border-t border-[var(--border-subtle)] p-2">
                  {/* Compact Category Filter Strip */}
                  <div className="flex flex-wrap gap-1">
                    <button
                      type="button"
                      onClick={() => setCategoryFilter('all')}
                      className={`cursor-pointer rounded-md border px-1.5 py-0.5 text-[10px] font-semibold transition-colors ${
                        categoryFilter === 'all'
                          ? 'border-[var(--accent-primary)] bg-[var(--surface-cell-hover)]'
                          : 'border-[var(--border-subtle)] bg-[var(--surface-cell)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      All
                    </button>
                    {CLOTHING_CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setCategoryFilter(cat.id)}
                        className={`cursor-pointer rounded-md border px-1.5 py-0.5 text-[10px] font-semibold transition-colors ${
                          categoryFilter === cat.id
                            ? 'border-[var(--accent-primary)] bg-[var(--surface-cell-hover)]'
                            : 'border-[var(--border-subtle)] bg-[var(--surface-cell)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {cat.pluralLabel}
                      </button>
                    ))}
                  </div>

                  {allOwnedItems.length > 0 ? (
                    <div className="flex flex-col gap-1">
                      {allOwnedItems.map((item) => {
                        const catMeta = getClothingCategoryMeta(item.category);
                        const isWorn = wornItemIds.has(item.id);
                        return (
                          <div
                            key={item.id}
                            className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 transition-colors ${
                              isWorn
                                ? 'border-[var(--accent-primary)] bg-[var(--surface-cell-hover)]'
                                : 'border-[var(--border-subtle)] bg-[var(--surface-cell)] hover:border-[var(--accent-primary)]'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="truncate text-xs font-semibold">
                                {item.name}
                              </div>
                              <div className="truncate text-[10px] text-[var(--ink-muted)]">
                                {catMeta.label}
                                {isWorn ? ' · Wearing' : ' · Stored'}
                              </div>
                            </div>

                            {isWorn ? (
                              <button
                                type="button"
                                onClick={() => onUnequipSlot(item.category)}
                                title={`Remove ${item.name}`}
                                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-control)] px-2 py-1 text-[10px] font-bold text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:bg-[var(--surface-cell-hover)]"
                              >
                                <MinusCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                                <span>Remove</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => onEquipItem(item.id)}
                                title={`Wear ${item.name}`}
                                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-[var(--accent-primary)] bg-[var(--surface-control)] px-2 py-1 text-[10px] font-bold text-[var(--ink-primary)] shadow-[var(--glow-btn)] transition-colors hover:bg-[var(--surface-cell-hover)]"
                              >
                                <PlusCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                                <span>Add</span>
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="rounded-lg border border-dashed border-[var(--border-subtle)] bg-[var(--surface-cell)] px-2.5 py-3 text-center text-[11px] text-[var(--ink-muted)]">
                      No items in this category.
                    </div>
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
