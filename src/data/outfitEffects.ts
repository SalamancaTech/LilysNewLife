import type {
  ActiveWeatherState,
  ClothingItem,
  OutfitEvaluation,
  OutfitStatBreakdown,
  OutfitWarning,
  StatusBarState,
  ThermalComfortStatus,
  WardrobeState,
} from '../types/game';
import { getClothingItemById } from './wardrobe';

const STAT_CELL_IDS = [2, 3, 4, 5, 6, 7, 8] as const;

const STAT_CELL_SHORT_NAMES: Record<number, string> = {
  2: 'Confidence',
  3: 'Wit',
  4: 'Grace',
  5: 'Intimidation',
  6: 'Vitality',
  7: 'NBA',
  8: 'Will',
};

const TIGHT_VPL_BOTTOM_IDS = new Set([
  'item_bot_skinny',
  'item_bot_yogapants',
  'item_bot_leather',
  'item_bot_pencil',
  'item_bot_silk_midi',
]);

const TIGHT_VPL_DRESS_IDS = new Set(['item_body_bodycon', 'item_body_gown']);

const STRAPLESS_REQUIRED_IDS = new Set([
  'item_top_offshoulder',
  'item_top_tube',
  'item_body_gown',
]);

const STRAPLESS_COMPATIBLE_BRA_IDS = new Set([
  'item_und_top_strapless',
  'item_und_top_pasties',
]);

const PADDED_OR_SHIELDING_BRA_IDS = new Set([
  'item_und_top_basic',
  'item_und_top_strapless',
  'item_und_top_binder',
  'item_und_top_sports',
  'item_und_top_pushup',
  'item_und_top_corset',
  'item_und_top_pasties',
]);

const SHORT_SKIRT_OR_DRESS_IDS = new Set([
  'item_bot_tennis',
  'item_bot_micro',
  'item_bot_pvc',
  'item_body_sundress',
  'item_body_blazerdress',
  'item_body_bodycon',
]);

function hasTag(items: ReadonlyArray<ClothingItem>, tag: string): boolean {
  return items.some((item) => item.tags?.includes(tag));
}

function countTagMatches(
  items: ReadonlyArray<ClothingItem>,
  tags: ReadonlyArray<string>
): number {
  let count = 0;
  for (const item of items) {
    if (item.tags?.some((t) => tags.includes(t))) {
      count += 1;
    }
  }
  return count;
}

function addModifier(
  map: Record<number, OutfitStatBreakdown>,
  cellId: number,
  delta: number,
  reason: string
): void {
  if (delta === 0) return;
  const entry = map[cellId];
  if (!entry) return;
  entry.delta += delta;
  const sign = delta > 0 ? `+${delta}` : `${delta}`;
  entry.reasons.push(`${sign} ${reason}`);
}

/**
 * Evaluates Lily's currently equipped V7 outfit against the current location's
 * effective temperature, indoor/outdoor state, active weather, and base stats.
 * Returns live thermal status, aggregated V7 metrics, active warnings, and
 * reversible stat modifiers for Cells 2–8.
 */
export function evaluateOutfit(
  wardrobe: WardrobeState,
  ambientTemp: number,
  isIndoor: boolean,
  weather: ActiveWeatherState,
  baseStatusBars: Record<number, StatusBarState>
): OutfitEvaluation {
  const jacket = getClothingItemById(wardrobe.equipped.jackets);
  const dress = getClothingItemById(wardrobe.equipped.dresses);
  const top = getClothingItemById(wardrobe.equipped.tops);
  const bottom = getClothingItemById(wardrobe.equipped.bottoms);
  const bra = getClothingItemById(wardrobe.equipped.bras);
  const panties = getClothingItemById(wardrobe.equipped.panties);
  const shoes = getClothingItemById(wardrobe.equipped.shoes);
  const accessory = getClothingItemById(wardrobe.equipped.accessories);

  const wornItems: ClothingItem[] = [
    jacket,
    dress,
    top,
    bottom,
    bra,
    panties,
    shoes,
    accessory,
  ].filter((item): item is ClothingItem => item !== null);

  const totalInsulation = wornItems.reduce(
    (sum, item) => sum + (item.insulation ?? 0),
    0
  );
  const totalHeatStress = wornItems.reduce(
    (sum, item) => sum + (item.heatStress ?? 0),
    0
  );

  // Upper & lower exposure calculation
  const dressReplacesSet =
    dress !== null && (dress.layering ?? 'replaces_set') === 'replaces_set';
  const dressReplacesTop =
    dress !== null && (dress.layering ?? 'replaces_set') === 'replaces_top';

  const hasUpperGarment = Boolean(dress || top);
  const hasLowerGarment = Boolean(dressReplacesSet || bottom);

  let upperExposure = 95;
  if (dress) {
    upperExposure = dress.exposure ?? 30;
  } else if (top) {
    upperExposure = top.exposure ?? 25;
  } else if (bra) {
    upperExposure = 75;
  }

  let lowerExposure = 95;
  if (dressReplacesSet && dress) {
    lowerExposure = dress.exposure ?? 35;
  } else if (bottom) {
    lowerExposure = bottom.exposure ?? 20;
  } else if (dressReplacesTop && dress) {
    // Sundress / Overalls without bottoms still leaves lower exposure slightly elevated
    lowerExposure = Math.min(85, (dress.exposure ?? 40) + 15);
  } else if (panties) {
    lowerExposure = 80;
  }

  // Outer shell ([OVERLAY] jackets) shields visibility & torso exposure
  if (jacket) {
    if (jacket.id === 'item_body_hoodie' || jacket.id === 'item_body_parka') {
      upperExposure = Math.min(upperExposure, 10);
      lowerExposure = Math.round(lowerExposure * 0.75);
    } else if (jacket.id === 'item_body_trench') {
      upperExposure = Math.min(upperExposure, 15);
      lowerExposure = Math.round(lowerExposure * 0.55);
    }
  }

  const effectiveExposure = Math.max(
    0,
    Math.min(100, Math.round(upperExposure * 0.5 + lowerExposure * 0.5))
  );

  // Bra support (Outerwear corset top also provides structural chest support)
  const support = bra
    ? (bra.support ?? 0)
    : top?.id === 'item_top_corset_outer'
      ? 6
      : 0;

  // Footwear & garment mobility
  let mobility = shoes ? (shoes.mobility ?? 7) : 6;
  if (bottom?.id === 'item_bot_pencil') mobility -= 3;
  if (dress?.id === 'item_body_latex') mobility -= 3;
  if (dress?.id === 'item_body_gown') mobility -= 2;
  if (bra?.id === 'item_und_top_corset') mobility -= 2;
  if (jacket?.id === 'item_body_parka') mobility -= 1;
  mobility = Math.max(1, Math.min(10, mobility));

  // Grace requirement
  let graceReq = shoes?.graceReq ?? 0;
  if (dress?.id === 'item_body_gown') graceReq = Math.max(graceReq, 6) + 1;
  if (bottom?.id === 'item_bot_pencil') graceReq += 1;
  if (bra?.id === 'item_und_top_corset') graceReq += 1;

  // Movement noise
  let noise = shoes ? (shoes.noise ?? 2) : 1;
  if (dress?.id === 'item_body_latex') noise = Math.max(noise, 10);
  if (bottom?.id === 'item_bot_leather') noise = Math.max(noise, 6);
  if (bottom?.id === 'item_bot_pvc') noise = Math.max(noise, 5);

  // Weather & waterproofing
  const isWetWeather =
    weather.eventId === 'heavy-downpour' ||
    weather.eventId === 'sunshower' ||
    weather.eventId === 'electric-storm';
  const isWaterproof = hasTag(wornItems, 'WATERPROOF');
  const wetRainOutdoors = isWetWeather && !isIndoor && !isWaterproof;

  // Thermal Comfort evaluation
  const targetInsulation = Math.max(0, (74 - ambientTemp) * 2.4);
  const effectiveInsulation = Math.max(
    0,
    totalInsulation - (wetRainOutdoors ? 25 : 0)
  );
  const insulationGap = targetInsulation - effectiveInsulation;

  const heatLoad =
    totalHeatStress +
    Math.max(0, ambientTemp - 72) * 2.2 +
    (isIndoor ? 18 : 0) +
    (weather.eventId === 'humid-haze' && !isIndoor ? 16 : 0);

  let thermalStatus: ThermalComfortStatus = 'comfortable';
  let thermalLabel = 'Comfortable';
  let thermalSummary = `Well matched for ${ambientTemp}°F ${isIndoor ? 'indoors' : 'outdoors'}.`;

  if (heatLoad >= 135 || (totalHeatStress >= 90 && (isIndoor || ambientTemp >= 72))) {
    thermalStatus = 'overheating';
    thermalLabel = 'Overheating';
    thermalSummary = `Heavy heat trap (${totalHeatStress} heat stress) in ${ambientTemp}°F ${isIndoor ? 'indoor air' : 'weather'}.`;
  } else if (ambientTemp <= 56 && (insulationGap >= 35 || effectiveExposure >= 65)) {
    thermalStatus = 'freezing';
    thermalLabel = 'Freezing';
    thermalSummary = `Insulation (${totalInsulation}) is far too light for ${ambientTemp}°F.`;
  } else if (
    (heatLoad >= 102 && ambientTemp >= 68) ||
    (totalHeatStress >= 70 && ambientTemp >= 76)
  ) {
    thermalStatus = 'warm';
    thermalLabel = 'Warm';
    thermalSummary = `Running noticeably warm at ${ambientTemp}°F — consider shedding a layer.`;
  } else if (ambientTemp <= 66 && (insulationGap >= 16 || effectiveExposure >= 55)) {
    thermalStatus = 'chilly';
    thermalLabel = 'Chilly';
    thermalSummary = `A bit cool for ${ambientTemp}°F — a jacket or warmer layer would help.`;
  }

  // V7 Warnings
  const warnings: OutfitWarning[] = [];

  if (thermalStatus === 'overheating') {
    warnings.push({
      code: 'OVERHEATING',
      label: 'Overheating',
      detail: 'Your layers trap too much heat here, draining Vitality and focus.',
      severity: 'danger',
    });
  } else if (thermalStatus === 'freezing') {
    warnings.push({
      code: 'FREEZING',
      label: 'Freezing',
      detail: 'Severely under-dressed for the cold — Vitality and composure suffer.',
      severity: 'danger',
    });
  } else if (thermalStatus === 'chilly') {
    warnings.push({
      code: 'CHILLY',
      label: 'Chilly',
      detail: 'Cool air cuts through this outfit.',
      severity: 'info',
    });
  }

  if (wetRainOutdoors) {
    warnings.push({
      code: 'RAIN_SOAKED',
      label: 'Unprotected in Rain',
      detail: 'No waterproof outerwear equipped — rain chills and clings to clothes.',
      severity: 'caution',
    });
  }

  // [EXPOSED] Unclothed major slots, Bath Towel, Sheer Mesh without bra, or Commando under short skirt
  const isMissingOuter = !hasUpperGarment || !hasLowerGarment;
  const isWearingTowel = dress?.id === 'item_body_towel';
  const isSheerMeshNoBra = top?.id === 'item_top_mesh' && !bra && !jacket;
  const isCommandoUnderShortSkirt =
    !panties &&
    ((bottom !== null && SHORT_SKIRT_OR_DRESS_IDS.has(bottom.id)) ||
      (dress !== null && SHORT_SKIRT_OR_DRESS_IDS.has(dress.id)));

  if (isMissingOuter || isWearingTowel || isSheerMeshNoBra || isCommandoUnderShortSkirt) {
    const detail = isWearingTowel
      ? 'Clutching a bath towel leaves you one slip from total exposure.'
      : isMissingOuter
        ? 'An outer top or bottom slot is completely bare.'
        : isSheerMeshNoBra
          ? 'Sheer mesh top with no bra leaves almost nothing hidden.'
          : 'Going commando under a short hem carries constant exposure risk.';
    warnings.push({
      code: 'EXPOSED',
      label: 'Exposure Risk',
      detail,
      severity: 'danger',
    });
  }

  // [VPL] Visible Panty Lines
  const hasTightLower =
    (bottom !== null && TIGHT_VPL_BOTTOM_IDS.has(bottom.id)) ||
    (dress !== null && TIGHT_VPL_DRESS_IDS.has(dress.id));
  const hasVisiblePanties =
    panties !== null &&
    (panties.vplRisk === 'Medium' ||
      panties.vplRisk === 'High' ||
      panties.vplRisk === 'Critical');

  if (hasTightLower && hasVisiblePanties && jacket?.id !== 'item_body_trench') {
    warnings.push({
      code: 'VPL',
      label: 'Visible Panty Lines',
      detail: `${panties.name} shows through tight outer fabric. Seamless or thong undies avoid VPL.`,
      severity: 'caution',
    });
  }

  // [STRAP_FAIL] Visible bra straps under off-shoulder / tube / silk gown
  const needsStrapless =
    (top !== null && STRAPLESS_REQUIRED_IDS.has(top.id)) ||
    (dress !== null && STRAPLESS_REQUIRED_IDS.has(dress.id));
  if (
    needsStrapless &&
    bra !== null &&
    !STRAPLESS_COMPATIBLE_BRA_IDS.has(bra.id) &&
    !jacket
  ) {
    warnings.push({
      code: 'STRAP_FAIL',
      label: 'Visible Bra Straps',
      detail: `${bra.name} straps clash with this neckline. Switch to Strapless, Pasties, or No Bra.`,
      severity: 'caution',
    });
  }

  // [NIPPLED] Cold or sheer top without molded/padded coverage
  const hasShieldingBra = bra !== null && PADDED_OR_SHIELDING_BRA_IDS.has(bra.id);
  const hasSheerTop =
    top?.tags?.includes('SHEER_RISK') ||
    top?.id === 'item_top_henley' ||
    dress?.tags?.includes('THIN');
  if (
    !jacket &&
    !hasShieldingBra &&
    ((!bra && ambientTemp < 66) || (hasSheerTop && ambientTemp < 70))
  ) {
    warnings.push({
      code: 'NIPPLED',
      label: 'Cold / Sheer Notice',
      detail: 'Cool air and thin fabric make unlined chest coverage very noticeable.',
      severity: 'caution',
    });
  }

  // [BARE_FEET] Bare feet outdoors
  if (!shoes && !isIndoor) {
    warnings.push({
      code: 'BARE_FEET',
      label: 'Bare Feet Outdoors',
      detail: 'Walking outside without shoes leaves Lily vulnerable and self-conscious.',
      severity: 'caution',
    });
  }

  // [GRACE_STRAIN] Footwear/outfit Grace requirement exceeds base Grace
  const baseGrace = baseStatusBars[4]?.value ?? 10;
  if (graceReq > baseGrace) {
    warnings.push({
      code: 'GRACE_STRAIN',
      label: `High Grace Req (${graceReq})`,
      detail: `Requires Grace ${graceReq} (base ${baseGrace}) — unsteady stride in this outfit.`,
      severity: 'caution',
    });
  }

  // [BREATH_CAP] Constricting garments
  const hasConstrictiveGear =
    bra?.id === 'item_und_top_binder' ||
    bra?.id === 'item_und_top_corset' ||
    dress?.id === 'item_body_latex';
  if (hasConstrictiveGear) {
    warnings.push({
      code: 'BREATH_CAP',
      label: 'Restricted Breathing',
      detail: 'Tight compression reduces peak stamina and Vitality.',
      severity: 'info',
    });
  }

  // =========================================================================
  // Active Reversible Stat Modifiers (Cells 2–8)
  // =========================================================================
  const statModifiers: Record<number, OutfitStatBreakdown> = {};
  for (const id of STAT_CELL_IDS) {
    statModifiers[id] = { cellId: id, delta: 0, reasons: [] };
  }

  // Cell 2: Confidence (0–20)
  const styleBoostCount = countTagMatches(wornItems, [
    'CONFIDENT',
    'SLEEK',
    'CLASSIC',
    'POWER',
    'LUXURY',
    'COOL',
  ]);
  if (styleBoostCount > 0) {
    addModifier(
      statModifiers,
      2,
      Math.min(2, styleBoostCount),
      'Poised styling'
    );
  } else if (hasTag(wornItems, 'HIDDEN') || hasTag(wornItems, 'SAFETY')) {
    addModifier(statModifiers, 2, 1, 'Comforting armor');
  }

  if (warnings.some((w) => w.code === 'VPL')) {
    addModifier(statModifiers, 2, -1, 'Visible panty lines');
  }
  if (warnings.some((w) => w.code === 'STRAP_FAIL')) {
    addModifier(statModifiers, 2, -1, 'Strap clash');
  }
  if (hasTag(wornItems, 'FAUX_PAS')) {
    addModifier(statModifiers, 2, -2, 'Fashion faux pas');
  }
  if (warnings.some((w) => w.code === 'EXPOSED')) {
    addModifier(statModifiers, 2, -2, 'Exposure risk');
  }
  if (thermalStatus === 'overheating' || thermalStatus === 'freezing') {
    addModifier(statModifiers, 2, -1, thermalLabel);
  }

  // Cell 3: Wit (0–20)
  const academicCount = countTagMatches(wornItems, [
    'INTELLECTUAL',
    'ACADEMIC',
    'PROFESSIONAL',
  ]);
  if (academicCount > 0) {
    addModifier(
      statModifiers,
      3,
      Math.min(2, academicCount),
      'Sharp presentation'
    );
  }
  if (thermalStatus === 'overheating' || thermalStatus === 'freezing') {
    addModifier(statModifiers, 3, -1, `${thermalLabel} distraction`);
  }

  // Cell 4: Grace (0–20)
  const graceCount = countTagMatches(wornItems, [
    'HIGH_GRACE',
    'ELEGANT',
    'LUXURY',
    'POSTURE',
  ]);
  if (graceCount > 0) {
    addModifier(statModifiers, 4, Math.min(2, graceCount), 'Elegant silhouette');
  }
  if (hasTag(wornItems, 'BULKY') || hasTag(wornItems, 'UNFLATTERING')) {
    addModifier(statModifiers, 4, -1, 'Bulky fit');
  }
  if (graceReq > baseGrace) {
    addModifier(statModifiers, 4, -2, `Grace Req ${graceReq} strain`);
  }

  // Cell 5: Intimidation (0–20)
  const edgeCount = countTagMatches(wornItems, [
    'INTIMIDATION',
    'POWER',
    'TOUGH',
    'EDGY',
    'ARMOR',
    'GOTH',
  ]);
  if (edgeCount > 0) {
    addModifier(
      statModifiers,
      5,
      Math.min(3, edgeCount),
      'Commanding edge'
    );
  } else if (
    hasTag(wornItems, 'HOME') ||
    shoes?.id === 'item_shoes_slippers' ||
    dress?.id === 'item_body_onesie'
  ) {
    addModifier(statModifiers, 5, -1, 'Cozy loungewear');
  }

  // Cell 6: Vitality (0–100)
  if (thermalStatus === 'overheating') {
    addModifier(statModifiers, 6, -15, 'Overheating');
  } else if (thermalStatus === 'freezing') {
    addModifier(statModifiers, 6, -12, 'Freezing cold');
  } else if (thermalStatus === 'chilly') {
    addModifier(statModifiers, 6, -5, 'Chilly');
  } else if (thermalStatus === 'warm') {
    addModifier(statModifiers, 6, -5, 'Running warm');
  }
  if (wetRainOutdoors) {
    addModifier(statModifiers, 6, -6, 'Soaked in rain');
  }
  if (bra?.id === 'item_und_top_binder') {
    addModifier(statModifiers, 6, -10, 'Binder compression');
  }
  if (bra?.id === 'item_und_top_corset') {
    addModifier(statModifiers, 6, -12, 'Corset lacing');
  }
  if (dress?.id === 'item_body_latex') {
    addModifier(statModifiers, 6, -15, 'Latex heat lock');
  }
  if (
    shoes?.tags?.includes('PAINFUL') ||
    shoes?.tags?.includes('IMMOBILE') ||
    shoes?.id === 'item_shoes_stripper'
  ) {
    addModifier(statModifiers, 6, -8, 'Foot strain');
  } else if (shoes?.tags?.includes('NO_SUPPORT') && !isIndoor) {
    addModifier(statModifiers, 6, -4, 'Flat sole fatigue');
  }
  if (
    isIndoor &&
    (hasTag(wornItems, 'COMFORT_MAX') || hasTag(wornItems, 'HOME'))
  ) {
    addModifier(statModifiers, 6, 5, 'Indoor comfort');
  }

  // Cell 7: NBA (New Body Awareness, 0–100)
  const feminineCount = countTagMatches(wornItems, [
    'FEMININE',
    'ROMANTIC',
    'FLIRTY',
    'SEXY',
    'ENHANCED',
    'ALLURING',
    'HIGH_VISIBILITY',
    'MAX_VISIBILITY',
  ]);
  if (feminineCount > 0) {
    addModifier(
      statModifiers,
      7,
      Math.min(12, feminineCount * 4),
      'Feminine silhouette'
    );
  }
  if (warnings.some((w) => w.code === 'NIPPLED' || w.code === 'EXPOSED')) {
    addModifier(statModifiers, 7, 5, 'Hyper-aware of body');
  }
  const groundingCount = countTagMatches(wornItems, [
    'MASCULINE',
    'ANDROGYNOUS',
    'FLAT',
  ]);
  if (groundingCount > 0) {
    addModifier(
      statModifiers,
      7,
      -Math.min(8, groundingCount * 4),
      'Familiar grounding layers'
    );
  }

  // Cell 8: Will (0–100)
  const powerCount = countTagMatches(wornItems, [
    'POWER',
    'PROFESSIONAL',
    'RESPECT',
    'ARMOR',
    'POSTURE',
  ]);
  if (powerCount > 0) {
    addModifier(
      statModifiers,
      8,
      Math.min(12, powerCount * 4),
      'Assertive armor'
    );
  }
  if (hasTag(wornItems, 'VULNERABLE') || (!shoes && !isIndoor)) {
    addModifier(statModifiers, 8, -6, 'Exposed vulnerability');
  }

  return {
    ambientTemp,
    isIndoor,
    thermalStatus,
    thermalLabel,
    thermalSummary,
    totalInsulation,
    totalHeatStress,
    effectiveExposure,
    support,
    mobility,
    graceReq,
    noise,
    isWaterproof,
    isWetWeather,
    warnings,
    statModifiers,
  };
}

/**
 * Computes effective clamped status bars (Cells 1–8) by layering live outfit
 * modifiers onto Lily's base stats without permanently mutating base values.
 */
export function computeEffectiveStatusBars(
  baseStatusBars: Record<number, StatusBarState>,
  evaluation: OutfitEvaluation
): Record<number, StatusBarState> {
  const effective: Record<number, StatusBarState> = { ...baseStatusBars };

  for (const cellId of STAT_CELL_IDS) {
    const baseBar = baseStatusBars[cellId];
    const mod = evaluation.statModifiers[cellId];
    if (!baseBar || !mod || mod.delta === 0) continue;
    effective[cellId] = {
      ...baseBar,
      value: Math.max(0, Math.min(baseBar.max, baseBar.value + mod.delta)),
    };
  }

  return effective;
}

/**
 * Formats active non-zero outfit stat modifiers into concise labels
 * for tooltips, the Dressing Room, and Cell 12 readout.
 */
export function getActiveOutfitModifierLabels(
  evaluation: OutfitEvaluation
): Array<{ cellId: number; name: string; delta: number; formatted: string; reasons: string[] }> {
  const list: Array<{
    cellId: number;
    name: string;
    delta: number;
    formatted: string;
    reasons: string[];
  }> = [];

  for (const cellId of STAT_CELL_IDS) {
    const mod = evaluation.statModifiers[cellId];
    if (!mod || mod.delta === 0) continue;
    const name = STAT_CELL_SHORT_NAMES[cellId] ?? `Stat ${cellId}`;
    const sign = mod.delta > 0 ? `+${mod.delta}` : `${mod.delta}`;
    list.push({
      cellId,
      name,
      delta: mod.delta,
      formatted: `${name} ${sign}`,
      reasons: mod.reasons,
    });
  }

  return list;
}
