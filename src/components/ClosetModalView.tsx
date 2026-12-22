import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Bookmark,
  BookmarkPlus,
  Check,
  ChevronDown,
  PackageMinus,
  PackagePlus,
  Search,
  Shirt,
  Sparkles,
  Thermometer,
  Trash2,
  UserRound,
  X,
} from 'lucide-react';
import { LILY_PORTRAIT_SRC } from '../data/gameConfig';
import { getActiveOutfitModifierLabels } from '../data/outfitEffects';
import {
  CLOTHING_CATEGORIES,
  DEFAULT_OUTFIT_PRESETS,
  getClothingCategoryMeta,
  getClothingItemById,
  getClothingLayerUrl,
} from '../data/wardrobe';
import { getWeatherEventById } from '../data/weather';
import type {
  ActiveWeatherState,
  ClothingCategory,
  ClothingItem,
  OutfitEvaluation,
  OutfitPreset,
  ThermalComfortStatus,
  WardrobeState,
} from '../types/game';
import { WeatherIcon } from './WeatherModalView';

interface ClosetModalViewProps {
  wardrobe: WardrobeState;
  weather: ActiveWeatherState;
  currentLocationTemp: number;
  isCurrentLocationIndoor: boolean;
  outfitEvaluation: OutfitEvaluation;
  cheatMode: boolean;
  onEquipItem: (itemId: string) => void;
  onUnequipSlot: (
    category: ClothingCategory,
    destination?: 'inventory' | 'closet'
  ) => void;
  onMoveClosetToInventory: (itemId: string) => void;
  onMoveInventoryToCloset: (itemId: string) => void;
  onApplyPreset: (preset: OutfitPreset) => void;
  onSavePreset: (name: string) => void;
  onDeletePreset: (presetId: string) => void;
  onCheatAddAllToInventory: () => void;
  onReturnAllInventoryToCloset: () => void;
}

type CenterTab = 'closet' | 'presets';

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

function formatCompactItemMeta(item: ClothingItem): string {
  const parts: string[] = [];
  if (item.tier) parts.push(item.tier);
  if (typeof item.insulation === 'number' && item.insulation > 0) {
    parts.push(`Ins ${item.insulation}`);
  }
  if (typeof item.heatStress === 'number' && item.heatStress > 0) {
    parts.push(`Heat ${item.heatStress}`);
  }
  if (typeof item.exposure === 'number') {
    parts.push(`Exp ${item.exposure}%`);
  }
  if (typeof item.support === 'number') {
    parts.push(`Sup ${item.support}`);
  }
  if (typeof item.mobility === 'number') {
    parts.push(`Mob ${item.mobility}`);
  }
  return parts.join(' · ');
}

function getThermalTextClass(status: ThermalComfortStatus): string {
  switch (status) {
    case 'freezing':
      return 'text-sky-600 dark:text-sky-300';
    case 'chilly':
      return 'text-cyan-700 dark:text-cyan-300';
    case 'comfortable':
      return 'text-emerald-700 dark:text-emerald-300';
    case 'warm':
      return 'text-amber-700 dark:text-amber-300';
    case 'overheating':
      return 'text-rose-600 dark:text-rose-300';
  }
}

function outfitsMatch(
  a: Record<ClothingCategory, string | null>,
  b: Record<ClothingCategory, string | null>
): boolean {
  return CLOTHING_CATEGORIES.every((cat) => (a[cat.id] ?? null) === (b[cat.id] ?? null));
}

export function ClosetModalView({
  wardrobe,
  weather,
  currentLocationTemp,
  isCurrentLocationIndoor,
  outfitEvaluation,
  cheatMode,
  onEquipItem,
  onUnequipSlot,
  onMoveClosetToInventory,
  onMoveInventoryToCloset,
  onApplyPreset,
  onSavePreset,
  onDeletePreset,
  onCheatAddAllToInventory,
  onReturnAllInventoryToCloset,
}: ClosetModalViewProps) {
  const [centerTab, setCenterTab] = useState<CenterTab>('closet');
  const [searchQuery, setSearchQuery] = useState('');
  const [presetNameInput, setPresetNameInput] = useState('');
  const [portraitFailed, setPortraitFailed] = useState(false);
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

  const weatherDef = getWeatherEventById(weather.eventId);
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isSearching = normalizedQuery.length > 0;

  const presets = useMemo(
    () =>
      wardrobe.presets && wardrobe.presets.length > 0
        ? wardrobe.presets
        : [...DEFAULT_OUTFIT_PRESETS],
    [wardrobe.presets]
  );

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

  const wornLayerEntries = useMemo(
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

  const activeModifiers = useMemo(
    () => getActiveOutfitModifierLabels(outfitEvaluation),
    [outfitEvaluation]
  );

  const wornCount = wornLayerEntries.length;
  const matchedClosetCount = CLOTHING_CATEGORIES.reduce(
    (sum, cat) => sum + closetByCategory[cat.id].length,
    0
  );

  const toggleCategory = (cat: ClothingCategory) => {
    setOpenCategories((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  const handleSaveCurrentPreset = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = presetNameInput.trim();
    if (!trimmed) return;
    onSavePreset(trimmed);
    setPresetNameInput('');
  };

  return (
    <div className="flex flex-1 min-h-0 flex-col gap-3">
      {/* Top Bar: Climate Context, Inventory Counts & Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)] px-3.5 py-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[var(--ink-secondary)]">
          <span className="inline-flex items-center gap-1.5 font-bold text-[var(--ink-primary)]">
            <Shirt className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Closet: {wardrobe.closetIds.length}</span>
          </span>
          <span aria-hidden="true">·</span>
          <span>Bag: {carriedItems.length}</span>
          <span aria-hidden="true">·</span>
          <span>Wearing: {wornCount} / 8</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 text-[var(--ink-primary)]">
            <WeatherIcon kind={weatherDef.icon} className="h-3.5 w-3.5 shrink-0" />
            <span>
              {currentLocationTemp}°F ({isCurrentLocationIndoor ? 'Indoor' : 'Outdoor'}) ·{' '}
              {weatherDef.name}
            </span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {carriedItems.length > 0 && (
            <button
              type="button"
              onClick={onReturnAllInventoryToCloset}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-control)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:bg-[var(--surface-cell-hover)]"
            >
              <PackageMinus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Store All Bag</span>
            </button>
          )}
          {cheatMode && wardrobe.closetIds.length > 0 && (
            <button
              type="button"
              onClick={onCheatAddAllToInventory}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--accent-primary)] bg-[var(--surface-control)] px-2.5 py-1 text-xs font-bold text-[var(--ink-primary)] shadow-[var(--glow-btn)] transition-colors hover:bg-[var(--surface-cell-hover)]"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Cheat: Add All</span>
            </button>
          )}
        </div>
      </div>

      {/* Main 3-Column Dressing Room Layout */}
      <div className="grid flex-1 min-h-0 grid-cols-1 gap-3 lg:grid-cols-[260px_1.25fr_0.95fr]">
        {/* LEFT COLUMN: Live Dressing Mirror & Live V7 Outfit Readout */}
        <div className="cell-scroll flex min-h-0 flex-col gap-2.5 overflow-y-auto pr-0.5">
          {/* Live Lily Mirror Preview */}
          <div className="relative flex h-64 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)] p-2 lg:h-72">
            {!portraitFailed ? (
              <img
                src={LILY_PORTRAIT_SRC}
                alt="Lily dressing room preview"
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

            {wornLayerEntries.map(({ category, item }) => {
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

          {/* Live Thermal & V7 Stats Card */}
          <div className="flex flex-col gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)] p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--ink-primary)]">
                <Thermometer className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Thermal Comfort</span>
              </span>
              <span
                className={`text-xs font-extrabold ${getThermalTextClass(
                  outfitEvaluation.thermalStatus
                )}`}
              >
                {outfitEvaluation.thermalLabel}
              </span>
            </div>

            <p className="text-[11px] leading-snug text-[var(--ink-secondary)]">
              {outfitEvaluation.thermalSummary}
            </p>

            {/* V7 Core Outfit Metrics */}
            <div className="grid grid-cols-3 gap-1.5 border-t border-[var(--border-subtle)] pt-2 text-center">
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-cell)] px-1.5 py-1">
                <div className="text-[9px] font-semibold text-[var(--ink-muted)]">
                  Insulation
                </div>
                <div className="text-xs font-bold tabular-nums text-[var(--ink-primary)]">
                  {outfitEvaluation.totalInsulation}
                </div>
              </div>
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-cell)] px-1.5 py-1">
                <div className="text-[9px] font-semibold text-[var(--ink-muted)]">
                  Heat Stress
                </div>
                <div className="text-xs font-bold tabular-nums text-[var(--ink-primary)]">
                  {outfitEvaluation.totalHeatStress}
                </div>
              </div>
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-cell)] px-1.5 py-1">
                <div className="text-[9px] font-semibold text-[var(--ink-muted)]">
                  Exposure
                </div>
                <div className="text-xs font-bold tabular-nums text-[var(--ink-primary)]">
                  {outfitEvaluation.effectiveExposure}%
                </div>
              </div>
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-cell)] px-1.5 py-1">
                <div className="text-[9px] font-semibold text-[var(--ink-muted)]">
                  Support
                </div>
                <div className="text-xs font-bold tabular-nums text-[var(--ink-primary)]">
                  {outfitEvaluation.support}/10
                </div>
              </div>
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-cell)] px-1.5 py-1">
                <div className="text-[9px] font-semibold text-[var(--ink-muted)]">
                  Mobility
                </div>
                <div className="text-xs font-bold tabular-nums text-[var(--ink-primary)]">
                  {outfitEvaluation.mobility}/10
                </div>
              </div>
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-cell)] px-1.5 py-1">
                <div className="text-[9px] font-semibold text-[var(--ink-muted)]">
                  Grace Req
                </div>
                <div className="text-xs font-bold tabular-nums text-[var(--ink-primary)]">
                  {outfitEvaluation.graceReq}
                </div>
              </div>
            </div>

            {/* Active Stat Modifiers on Cells 2–8 */}
            <div className="border-t border-[var(--border-subtle)] pt-2">
              <div className="mb-1 text-[10px] font-bold text-[var(--ink-muted)]">
                Active Meter Modifiers
              </div>
              {activeModifiers.length > 0 ? (
                <div className="flex flex-col gap-1">
                  {activeModifiers.map((mod) => (
                    <div
                      key={mod.cellId}
                      title={mod.reasons.join(', ')}
                      className="flex items-baseline justify-between gap-2 text-[11px]"
                    >
                      <span className="truncate font-semibold text-[var(--ink-secondary)]">
                        {mod.name}
                      </span>
                      <span
                        className={`shrink-0 font-bold tabular-nums ${
                          mod.delta > 0
                            ? 'text-emerald-600 dark:text-emerald-300'
                            : 'text-rose-600 dark:text-rose-300'
                        }`}
                      >
                        {mod.delta > 0 ? `+${mod.delta}` : mod.delta}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] italic text-[var(--ink-muted)]">
                  Neutral outfit — no active stat shifts.
                </p>
              )}
            </div>

            {/* Live V7 Warnings */}
            {outfitEvaluation.warnings.length > 0 && (
              <div className="flex flex-col gap-1 border-t border-[var(--border-subtle)] pt-2">
                <div className="text-[10px] font-bold text-[var(--ink-muted)]">
                  Outfit Alerts ({outfitEvaluation.warnings.length})
                </div>
                {outfitEvaluation.warnings.map((warning) => (
                  <div
                    key={warning.code}
                    className={`rounded-lg border px-2 py-1.5 text-[11px] leading-snug ${
                      warning.severity === 'danger'
                        ? 'border-rose-500/45 bg-rose-500/10 text-rose-700 dark:text-rose-200'
                        : warning.severity === 'caution'
                          ? 'border-amber-500/45 bg-amber-500/10 text-amber-800 dark:text-amber-200'
                          : 'border-[var(--border-subtle)] bg-[var(--surface-cell)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    <div className="flex items-center gap-1 font-bold">
                      <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>{warning.label}</span>
                    </div>
                    <p className="mt-0.5 text-[10px] opacity-90">{warning.detail}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* CENTER COLUMN: Closet Storage & Saved Outfit Presets */}
        <div className="flex min-h-0 flex-col gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)] p-3">
          {/* Segmented Tab Bar */}
          <div className="flex items-center justify-between gap-2">
            <div
              role="tablist"
              aria-label="Closet browser view"
              className="inline-flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-cell)] p-0.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={centerTab === 'closet'}
                onClick={() => setCenterTab('closet')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-bold transition-colors ${
                  centerTab === 'closet'
                    ? 'bg-[var(--surface-control)] text-[var(--ink-primary)] shadow-[var(--glow-btn)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <Shirt className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Closet ({wardrobe.closetIds.length})</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={centerTab === 'presets'}
                onClick={() => setCenterTab('presets')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-bold transition-colors ${
                  centerTab === 'presets'
                    ? 'bg-[var(--surface-control)] text-[var(--ink-primary)] shadow-[var(--glow-btn)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <Bookmark className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Presets ({presets.length})</span>
              </button>
            </div>

            {centerTab === 'closet' && (
              <span className="text-xs font-semibold tabular-nums text-[var(--ink-muted)]">
                {matchedClosetCount} items
              </span>
            )}
          </div>

          {centerTab === 'closet' ? (
            <>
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
                  placeholder="Search closet clothes, tiers, or tags..."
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

              {/* Collapsible Closet Categories (collapsed by default) */}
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
                            items.map((item) => {
                              const metaLine = formatCompactItemMeta(item);
                              return (
                                <div
                                  key={item.id}
                                  title={formatTooltip(item)}
                                  className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-slot)] px-2.5 py-1.5 transition-colors hover:border-[var(--accent-primary)]"
                                >
                                  <div className="min-w-0">
                                    <div className="truncate text-xs font-semibold text-[var(--ink-primary)]">
                                      {item.name}
                                    </div>
                                    {metaLine && (
                                      <div className="truncate text-[10px] tabular-nums text-[var(--ink-muted)]">
                                        {metaLine}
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
                                      <Shirt
                                        className="h-3 w-3 shrink-0"
                                        aria-hidden="true"
                                      />
                                      <span>Wear</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => onMoveClosetToInventory(item.id)}
                                      title={`Pack ${item.name} into Inventory`}
                                      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-control)] px-2 py-1 text-[10px] font-bold text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:bg-[var(--surface-cell-hover)]"
                                    >
                                      <PackagePlus
                                        className="h-3 w-3 shrink-0"
                                        aria-hidden="true"
                                      />
                                      <span>To Bag</span>
                                    </button>
                                  </div>
                                </div>
                              );
                            })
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
            </>
          ) : (
            /* SAVED OUTFIT PRESETS TAB */
            <div className="flex flex-1 min-h-0 flex-col gap-2.5">
              {/* Save Current Outfit Form */}
              <form
                onSubmit={handleSaveCurrentPreset}
                className="flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-cell)] p-2"
              >
                <input
                  type="text"
                  value={presetNameInput}
                  onChange={(e) => setPresetNameInput(e.target.value)}
                  maxLength={32}
                  placeholder="Save current outfit as..."
                  aria-label="New outfit preset name"
                  className="min-w-0 flex-1 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-slot)] px-2.5 py-1 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!presetNameInput.trim()}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-[var(--accent-primary)] bg-[var(--surface-control)] px-2.5 py-1 text-xs font-bold text-[var(--ink-primary)] shadow-[var(--glow-btn)] transition-colors hover:bg-[var(--surface-cell-hover)] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <BookmarkPlus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Save</span>
                </button>
              </form>

              {/* Preset Cards */}
              <div className="cell-scroll flex flex-1 min-h-0 flex-col gap-2 overflow-y-auto pr-1">
                {presets.map((preset) => {
                  const isActive = outfitsMatch(wardrobe.equipped, preset.equipped);
                  const pieceNames = CLOTHING_CATEGORIES.map((cat) =>
                    getClothingItemById(preset.equipped[cat.id])
                  )
                    .filter((item): item is ClothingItem => item !== null)
                    .map((item) => item.name);

                  return (
                    <div
                      key={preset.id}
                      className={`flex flex-col gap-1.5 rounded-xl border p-2.5 transition-colors ${
                        isActive
                          ? 'border-[var(--accent-primary)] bg-[var(--surface-cell-hover)]'
                          : 'border-[var(--border-subtle)] bg-[var(--surface-cell)] hover:border-[var(--accent-primary)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="truncate text-xs font-bold text-[var(--ink-primary)]">
                            {preset.name}
                          </div>
                          <div className="text-[10px] text-[var(--ink-muted)]">
                            {pieceNames.length} pieces
                            {preset.isDefault ? ' · Starter preset' : ' · Custom preset'}
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onApplyPreset(preset)}
                            disabled={isActive}
                            className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                              isActive
                                ? 'cursor-default border-emerald-500/45 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                                : 'cursor-pointer border-[var(--accent-primary)] bg-[var(--surface-control)] text-[var(--ink-primary)] shadow-[var(--glow-btn)] hover:bg-[var(--surface-cell-hover)]'
                            }`}
                          >
                            {isActive ? (
                              <>
                                <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                                <span>Wearing</span>
                              </>
                            ) : (
                              <>
                                <Shirt className="h-3 w-3 shrink-0" aria-hidden="true" />
                                <span>Wear Outfit</span>
                              </>
                            )}
                          </button>

                          {!preset.isDefault && (
                            <button
                              type="button"
                              onClick={() => onDeletePreset(preset.id)}
                              aria-label={`Delete preset ${preset.name}`}
                              title={`Delete ${preset.name}`}
                              className="inline-flex cursor-pointer items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--surface-control)] p-1 text-[var(--ink-muted)] transition-colors hover:border-rose-400 hover:text-rose-500"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>

                      <p className="text-[10px] leading-relaxed text-[var(--ink-secondary)]">
                        {pieceNames.length > 0
                          ? pieceNames.join(' · ')
                          : 'No garments assigned.'}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Currently Wearing & Carried Inventory */}
        <div className="cell-scroll flex min-h-0 flex-col gap-3 overflow-y-auto pr-1">
          {/* Currently Wearing */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)] p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-[var(--ink-primary)]">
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

          {/* Carried in Inventory */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)] p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--ink-primary)]">
                <ArrowLeftRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Carried in Bag</span>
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
              <div className="rounded-lg border border-dashed border-[var(--border-subtle)] bg-[var(--surface-cell)] px-3 py-3 text-center text-[11px] text-[var(--ink-muted)]">
                No extra clothes packed. Use <strong>To Bag</strong> on any closet
                item to carry it with you.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
