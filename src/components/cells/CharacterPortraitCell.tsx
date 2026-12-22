import { useMemo, useState } from 'react';
import { Check, MinusCircle, PlusCircle, Shirt, UserRound } from 'lucide-react';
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
 * Cell 12: Character Portrait <-> Wardrobe & Clothing Inventory toggle.
 * - Portrait mode displays Lily's active body sprite plus future outfit layer PNGs.
 * - Inventory mode lists all 8 clothing slots (worn items with Remove) and stored items (with Wear).
 */
export function CharacterPortraitCell({
  wardrobe,
  onEquipItem,
  onUnequipSlot,
}: CharacterPortraitCellProps) {
  const [mode, setMode] = useState<Cell12Mode>('portrait');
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

  const wornItems = useMemo(
    () =>
      equippedEntries
        .filter(
          (entry): entry is { category: (typeof CLOTHING_CATEGORIES)[number]; item: ClothingItem } =>
            entry.item !== null
        )
        .sort((a, b) => a.category.layerOrder - b.category.layerOrder),
    [equippedEntries]
  );

  const inventoryItems = useMemo(
    () =>
      wardrobe.inventoryIds
        .map((id) => getClothingItemById(id))
        .filter((item): item is ClothingItem => item !== null)
        .filter((item) => categoryFilter === 'all' || item.category === categoryFilter),
    [wardrobe.inventoryIds, categoryFilter]
  );

  return (
    <section
      data-cell-id={12}
      data-cell-slot="portrait"
      aria-label="Cell 12: Character Portrait and Clothing Inventory"
      className="game-cell relative flex h-full w-full min-h-0 min-w-0 flex-col overflow-hidden p-2.5"
    >
      {/* Header Row: Cell Index + Mode Toggle */}
      <div
        data-cell-layer="header"
        className="mb-2 flex shrink-0 items-center justify-between gap-2"
      >
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="text-[11px] font-bold tabular-nums leading-none opacity-80">
            12
          </span>
          <span className="truncate text-xs font-bold leading-none opacity-85">
            {mode === 'portrait' ? 'Character' : 'Wardrobe'}
          </span>
        </div>

        {/* Portrait <-> Inventory Toggle */}
        <div
          role="tablist"
          aria-label="Toggle character portrait and clothing inventory"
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
            <span className="tabular-nums opacity-75">({wornItems.length})</span>
          </button>
        </div>
      </div>

      {/* Transitioning Body */}
      <div
        data-phase={swapPhase}
        className="subloc-stage-transition flex flex-1 min-h-0 flex-col overflow-hidden"
      >
        {displayedMode === 'portrait' ? (
          /* CHARACTER PROFILE / PORTRAIT VIEW */
          <div className="flex flex-1 min-h-0 flex-col gap-2">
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

            {/* Compact Worn Outfit Summary Footer */}
            <div className="shrink-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)] px-2.5 py-2">
              <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[var(--ink-secondary)]">
                <span>Wearing ({wornItems.length}/8)</span>
                <button
                  type="button"
                  onClick={() => setMode('inventory')}
                  className="cursor-pointer font-semibold text-[var(--ink-primary)] hover:underline"
                >
                  Change Outfit
                </button>
              </div>
              <p className="mt-1 truncate text-[11px] text-[var(--ink-muted)]">
                {wornItems.length > 0
                  ? wornItems.map(({ item }) => item.name).join(' · ')
                  : 'No clothing equipped'}
              </p>
            </div>
          </div>
        ) : (
          /* WARDROBE & CLOTHING INVENTORY VIEW */
          <div className="cell-scroll flex flex-1 min-h-0 flex-col gap-3 overflow-y-auto pr-0.5">
            {/* Section 1: Currently Worn (All 8 Categories) */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-[var(--ink-secondary)]">
                <span>Currently Worn</span>
                <span className="tabular-nums opacity-75">{wornItems.length} / 8 slots</span>
              </div>

              <div className="flex flex-col gap-1">
                {equippedEntries.map(({ category, item }) => (
                  <div
                    key={category.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-slot)] px-2.5 py-1.5"
                  >
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold leading-none text-[var(--ink-muted)]">
                        {category.label}
                      </div>
                      <div
                        className={`mt-0.5 truncate text-xs font-semibold ${
                          item ? 'text-[var(--ink-primary)]' : 'italic text-[var(--ink-muted)] opacity-70'
                        }`}
                      >
                        {item ? item.name : 'Empty'}
                      </div>
                    </div>

                    {item ? (
                      <button
                        type="button"
                        onClick={() => onUnequipSlot(category.id)}
                        title={`Remove ${item.name} and place in inventory`}
                        className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-control)] px-2 py-1 text-[10px] font-bold text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:bg-[var(--surface-cell-hover)]"
                      >
                        <MinusCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    ) : (
                      <span className="shrink-0 text-[10px] font-semibold text-[var(--ink-muted)] opacity-60">
                        —
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Section 2: Stored Clothing Inventory */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-[var(--ink-secondary)]">
                <span>Stored Inventory</span>
                <span className="tabular-nums opacity-75">
                  {inventoryItems.length} items
                </span>
              </div>

              {/* Compact Category Filter Strip */}
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => setCategoryFilter('all')}
                  className={`cursor-pointer rounded-md border px-1.5 py-0.5 text-[10px] font-semibold transition-colors ${
                    categoryFilter === 'all'
                      ? 'border-[var(--accent-primary)] bg-[var(--surface-cell-hover)]'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-slot)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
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
                        : 'border-[var(--border-subtle)] bg-[var(--surface-slot)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {cat.pluralLabel}
                  </button>
                ))}
              </div>

              {inventoryItems.length > 0 ? (
                <div className="flex flex-col gap-1">
                  {inventoryItems.map((item) => {
                    const catMeta = getClothingCategoryMeta(item.category);
                    const hasExistingInSlot = Boolean(wardrobe.equipped[item.category]);
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-cell)] px-2.5 py-1.5 transition-colors hover:border-[var(--accent-primary)]"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold">
                            {item.name}
                          </div>
                          <div className="truncate text-[10px] text-[var(--ink-muted)]">
                            {catMeta.label}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onEquipItem(item.id)}
                          title={
                            hasExistingInSlot
                              ? `Wear ${item.name} (swaps current ${catMeta.label.toLowerCase()} into inventory)`
                              : `Wear ${item.name}`
                          }
                          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-[var(--accent-primary)] bg-[var(--surface-control)] px-2 py-1 text-[10px] font-bold text-[var(--ink-primary)] shadow-[var(--glow-btn)] transition-colors hover:bg-[var(--surface-cell-hover)]"
                        >
                          {hasExistingInSlot ? (
                            <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                          ) : (
                            <PlusCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                          )}
                          <span>Wear</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-[var(--border-subtle)] bg-[var(--surface-slot)] px-2.5 py-3 text-center text-[11px] text-[var(--ink-muted)]">
                  No stored items in this category.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
