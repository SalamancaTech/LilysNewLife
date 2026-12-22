export type ActiveScreen = 'title' | 'game';

export type FontFamilyValue =
  | "'Hachi Maru Pop', cursive"
  | "'Quicksand', sans-serif"
  | "'VT323', monospace"
  | "'Pacifico', cursive";

export type FontSizeValue = '14px' | '16px' | '20px' | '24px';

export type AiProviderId = 'local' | 'gemini';

export type AiModelId = 'gemini-helium' | 'gemini-3.5-flash-lite';

export interface GameSettings {
  fontFamily: FontFamilyValue;
  fontSize: FontSizeValue;
  aiProvider: AiProviderId;
  aiModel: AiModelId;
  localEndpoint: string;
  localModel: string;
  nsfwEnabled: boolean;
  devMode: boolean;
  cheatMode: boolean;
}

export interface ClockStage {
  name: string;
  file: string;
}

export type GameModalId =
  | 'pause'
  | 'pause-settings'
  | 'pause-ai-settings'
  | 'finances'
  | 'characters'
  | 'map'
  | 'sub-locations'
  | 'weather'
  | 'closet'
  | 'save-game'
  | 'load-game'
  | 'info';

export type WeatherEventId =
  | 'clear-breeze'
  | 'golden-morning'
  | 'sunshower'
  | 'heatwave'
  | 'humid-haze'
  | 'heavy-downpour'
  | 'cold-snap'
  | 'electric-storm';

export type WeatherIconKind =
  | 'sun'
  | 'cloud-sun'
  | 'cloud-rain'
  | 'cloud-lightning'
  | 'snowflake'
  | 'flame'
  | 'wind';

export interface WeatherEventDefinition {
  id: WeatherEventId;
  name: string;
  icon: WeatherIconKind;
  outdoorTempDelta: number;
  indoorTempDelta: number;
  moodName: string;
  moodSummary: string;
  /** Core attribute cell ID (2–8) -> morning delta applied when the weather hits */
  statModifiers: Partial<Record<number, number>>;
  weight: number;
}

export interface ActiveWeatherState {
  day: number;
  eventId: WeatherEventId;
  /** Daily micro-variance (-3 to +3 °F) applied to outdoor shifts */
  tempVariance: number;
}

export interface InfoModalContent {
  title: string;
  description: string;
}

export type CellSlotKind =
  | 'rail'
  | 'stat'
  | 'action'
  | 'portrait'
  | 'stage'
  | 'narrative'
  | 'control'
  | 'diagonal'
  | 'clock'
  | 'sidebar';

export interface CellDefinition {
  id: number;
  label: string;
  slot: CellSlotKind;
  visualHint: string;
  infoHint: string;
  interactive?: boolean;
}

export type StatusMetricKind =
  | 'temperature'
  | 'confidence'
  | 'wit'
  | 'grace'
  | 'intimidation'
  | 'vitality'
  | 'nba'
  | 'will';

export type StatusBarOrientation = 'horizontal' | 'vertical';

export type StatusDisplayMode = 'fraction' | 'percent' | 'degrees';

export interface StatusBarState {
  cellId: number;
  label: string;
  fullName: string;
  focus: string;
  kind: StatusMetricKind;
  value: number;
  max: number;
  step: number;
  displayMode: StatusDisplayMode;
}

export interface SubLocation {
  id: string;
  number: number;
  name: string;
  slug: string;
  assetFolder: string;
}

export interface GameLocation {
  id: number;
  name: string;
  subtitle?: string;
  slug: string;
  assetFolder: string;
  subLocations: ReadonlyArray<SubLocation>;
}

export interface ActiveLocationState {
  locationId: number;
  subLocationId: string;
}

export type RelationalScoreKey = 'familiarity' | 'trust' | 'attraction' | 'desire';

export interface RelationalScores {
  familiarity: number;
  trust: number;
  attraction: number;
  desire: number;
}

export type NpcGroupId =
  | 'anchors'
  | 'job-academia'
  | 'retail-services'
  | 'high-risk-transit'
  | 'nightlife';

export type TimeSegment = 'dawn' | 'morning' | 'day' | 'evening' | 'night';

export interface ScheduledSpot {
  locationId: number | null;
  subLocationId: string | null;
  label: string;
  isCoffeePool?: boolean;
}

export type NpcDailySchedule = Record<TimeSegment, ScheduledSpot>;

export interface NpcProfile {
  id: string;
  name: string;
  role: string;
  group: NpcGroupId;
  subgroup: string;
  primaryZones: string;
  homeLocationId: number | null;
  homeSubLocationId: string | null;
  locationIds: ReadonlyArray<number>;
  scores: RelationalScores;
}

export interface FinanceTransaction {
  id: string;
  label: string;
  amount: number;
  day: number;
  stageName: string;
}

export interface FinanceState {
  balance: number;
  transactions: FinanceTransaction[];
}

export type ClothingCategory =
  | 'tops'
  | 'bottoms'
  | 'dresses'
  | 'jackets'
  | 'bras'
  | 'panties'
  | 'shoes'
  | 'accessories';

export type ClothingLayeringMode = 'slot' | 'overlay' | 'replaces_top' | 'replaces_set';

export interface ClothingItem {
  id: string;
  name: string;
  category: ClothingCategory;
  /** Relative path under public/ (e.g. 'assets/character/outfit-layers/tops/item_top_tank') */
  assetFolder: string;
  tier?: string;
  layering?: ClothingLayeringMode;
  tags?: ReadonlyArray<string>;
  exposure?: number;
  insulation?: number;
  heatStress?: number;
  support?: number;
  mobility?: number;
  graceReq?: number;
  noise?: number;
  coverage?: number;
  vplRisk?: string;
  description?: string;
  /** Optional PNG filename inside public/<assetFolder>/ */
  layerImage?: string;
  /** If true, item is unlocked through gameplay (e.g., job uniform) rather than starting in Lily's Closet */
  unlockOnly?: boolean;
}

export interface OutfitPreset {
  id: string;
  name: string;
  equipped: Record<ClothingCategory, string | null>;
  isDefault?: boolean;
}

export interface WardrobeState {
  equipped: Record<ClothingCategory, string | null>;
  /** Clothing items currently carried on Lily's person (Inventory) */
  inventoryIds: string[];
  /** Clothing items stored at home in Lily's Closet (Location 1.2) */
  closetIds: string[];
  /** Saved outfit presets for quick dressing in Lily's Closet */
  presets?: OutfitPreset[];
}

export type ThermalComfortStatus =
  | 'freezing'
  | 'chilly'
  | 'comfortable'
  | 'warm'
  | 'overheating';

export type OutfitWarningSeverity = 'info' | 'caution' | 'danger';

export interface OutfitWarning {
  code: string;
  label: string;
  detail: string;
  severity: OutfitWarningSeverity;
}

export interface OutfitStatBreakdown {
  cellId: number;
  delta: number;
  reasons: string[];
}

export interface OutfitEvaluation {
  ambientTemp: number;
  isIndoor: boolean;
  thermalStatus: ThermalComfortStatus;
  thermalLabel: string;
  thermalSummary: string;
  totalInsulation: number;
  totalHeatStress: number;
  effectiveExposure: number;
  support: number;
  mobility: number;
  graceReq: number;
  noise: number;
  isWaterproof: boolean;
  isWetWeather: boolean;
  warnings: OutfitWarning[];
  statModifiers: Record<number, OutfitStatBreakdown>;
}

export type DiaryEntryCategory =
  | 'morning'
  | 'travel'
  | 'outfit'
  | 'interaction'
  | 'finance'
  | 'note';

export interface DiaryEntry {
  id: string;
  day: number;
  stageName: string;
  category: DiaryEntryCategory;
  text: string;
  npcId?: string;
}

export type PlayerArchetype =
  | 'shy'
  | 'confident'
  | 'prudish'
  | 'sensual'
  | 'timid'
  | 'tough';

export type Day1Segment = 'intro' | 'dawn' | 'day' | 'evening' | 'complete';

export type Day1EveningVenue =
  | 'boutique'
  | 'nightclub'
  | 'bar'
  | 'mitch'
  | 'ashley';

export type Day1SlotNumber = 1 | 2 | 3;

export interface Day1StoryLogEntry {
  id: string;
  segment: Day1Segment;
  slot: Day1SlotNumber;
  speaker?: string;
  title: string;
  body: string;
  outcome?: string;
  tone?: 'neutral' | 'success' | 'warning';
}

export interface Day1StoryState {
  active: boolean;
  segment: Day1Segment;
  slot: Day1SlotNumber;
  archetype: PlayerArchetype | null;
  activeBuffLabel: string | null;
  fridgeMealStat: string | null;
  intro: {
    visitedMirror: boolean;
    openedCloset: boolean;
    dressedForDay: boolean;
    kitchenDone: boolean;
  };
  dawn: {
    firstAnchor: 'mitch' | 'ashley' | null;
    firstAnchorDone: boolean;
    secondAnchorDone: boolean;
    ashleyGiftItemId: string | null;
    hiredByVeronica: boolean;
    uniformEquipped: boolean;
  };
  dayShift: {
    /** 0..2 for 3 customers per counter slot */
    customerIndex: number;
    seenCustomerIds: string[];
    activeCustomerId: string | null;
    activePrompt: string | null;
    activeCheckStat: number | null;
    morningPasses: number;
    rushPasses: number;
    jaxDone: boolean;
    paidOut: boolean;
  };
  evening: {
    venue: Day1EveningVenue | null;
    cameFromFailedClub: boolean;
    bouncerResolved: boolean;
    vipUnlocked: boolean;
    clubArea: 'dancefloor' | 'bar' | 'vip' | null;
    barSpot: 'daliah' | 'damian' | 'both' | 'bar' | 'helena' | 'ramone' | null;
    boutiqueItemId: string | null;
    boutiqueDiscount: number;
    boutiqueBought: boolean;
    streamRole: 'join' | 'watch' | null;
    streamScore: number;
    streamFallout: boolean;
    slot1Done: boolean;
    slot2Done: boolean;
    slot3Done: boolean;
  };
  storyLog: Day1StoryLogEntry[];
}

export interface NavigationGuide {
  active: boolean;
  segmentLabel: string;
  objectiveSummary: string;
  allowedLocationIds: number[] | null;
  allowedSubLocationIds: Record<number, string[]> | null;
  recommendedLocationIds: number[];
  recommendedSubLocationIds: string[];
  lockReason: string;
}

export interface ContextualActionOption {
  id: string;
  label: string;
  subtext?: string;
  accent?: 'primary' | 'secondary' | 'success' | 'warning';
  disabled?: boolean;
}

export interface GameSaveSnapshot {
  day: number;
  stageIndex: number;
  statusBars: Record<number, StatusBarState>;
  activeLocation: ActiveLocationState;
  finances: FinanceState;
  npcScores: Record<string, RelationalScores>;
  weather?: ActiveWeatherState;
  wardrobe?: WardrobeState;
  diaryEntries?: DiaryEntry[];
  day1Story?: Day1StoryState;
}

export interface SaveSlotRecord {
  slotId: string;
  label: string;
  savedAt: string;
  snapshot: GameSaveSnapshot;
}

export type StanceId =
  | 'stoic'
  | 'demure'
  | 'assertive'
  | 'analytical'
  | 'sincere'
  | 'playful'
  | 'alluring';

export type IntentId =
  | 'query'
  | 'demand'
  | 'reveal'
  | 'conceal'
  | 'praise'
  | 'mock'
  | 'engage';

export interface StanceDefinition {
  id: StanceId;
  label: string;
  vibe: string;
  statSynergy: string;
  bestTargets: ReadonlyArray<string>;
  riskProfile: string;
}

export interface IntentDefinition {
  id: IntentId;
  label: string;
  verbs: string;
}

export type StanceAlignment = 'bonus' | 'neutral' | 'penalty';

export interface StanceMatrixChoice {
  id: string;
  text: string;
  subtext: string;
  alignment: StanceAlignment;
  statFocus: string;
}

export interface StanceMatrixResult {
  stanceId: StanceId;
  intentId: IntentId;
  npcPreferenceNote: string;
  options: StanceMatrixChoice[];
}





