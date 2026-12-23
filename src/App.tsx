import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GameGrid } from './components/GameGrid';
import { GameModals } from './components/GameModals';
import { TitleScreen } from './components/TitleScreen';
import { DEFAULT_SETTINGS, INITIAL_STATUS_BARS, TIME_STAGES } from './data/gameConfig';
import {
  DEFAULT_ACTIVE_LOCATION,
  getLocationById,
  getSubLocationById,
} from './data/locations';
import { createInitialNpcScores, INITIAL_FINANCES, INITIAL_NPCS } from './data/npcs';
import {
  getTimeSegmentFromStageIndex,
  isNpcAtLocationAtStage,
} from './data/npcSchedules';
import {
  computeEffectiveStatusBars,
  evaluateOutfit,
} from './data/outfitEffects';
import {
  applyWeatherModifiersToStatusBars,
  computeEffectiveTemperature,
  createInitialWeather,
  getWeatherEventById,
  rollMorningWeather,
} from './data/weather';
import {
  applyOutfitPreset,
  cheatAddAllClosetToInventory,
  createInitialWardrobe,
  createIntroWakeupWardrobe,
  deleteOutfitPreset,
  equipClothingItem,
  getClothingItemById,
  grantWardrobeItemToInventory,
  moveClosetItemToInventory,
  moveInventoryItemToCloset,
  normalizeWardrobeState,
  returnAllInventoryToCloset,
  saveOutfitPreset,
  unequipClothingSlot,
} from './data/wardrobe';
import {
  ARCHETYPE_DEFINITIONS,
  BOUTIQUE_FEATURED_ITEMS,
  buildDay1FallbackChoices,
  COFFEE_UNIFORM_ITEM_ID,
  createCompletedDay1Story,
  createInitialDay1Story,
  createStoryLogEntry,
  FRIDGE_MEAL_BY_INTENT,
  getArchetypeById,
  getDay1ClockBadgeLabel,
  getDay1ContextualPanel,
  getDay1NavigationGuide,
  getSegmentClockStageIndex,
  isLilyDressedForDay,
  isWearingCoffeeUniform,
  KITCHEN_BUFF_OPTIONS,
  pickNextCoffeeCustomer,
  resolveDay1SkillCheck,
} from './data/day1Path';
import {
  computeStanceChoiceEffects,
  getIntentById,
  getStanceById,
} from './data/stanceMatrix';
import type {
  ActiveLocationState,
  ActiveScreen,
  ActiveWeatherState,
  ClothingCategory,
  Day1EveningVenue,
  Day1StoryLogEntry,
  Day1StoryState,
  DiaryEntry,
  DiaryEntryCategory,
  FinanceState,
  GameModalId,
  GameSaveSnapshot,
  GameSettings,
  InfoModalContent,
  IntentId,
  OutfitPreset,
  PlayerArchetype,
  RelationalScoreKey,
  RelationalScores,
  SaveSlotRecord,
  StanceId,
  StanceMatrixChoice,
  StanceMatrixResult,
  StatusBarState,
  TimeSegment,
  WardrobeState,
} from './types/game';
import {
  AUTO_SAVE_SLOT_ID,
  deleteSaveSlot,
  loadSavedSettings,
  persistSettings,
  readAllSaveSlots,
  saveToSlot,
} from './utils/saveStorage';
import {
  generateStanceChoicesLocal,
  type StanceMatrixSceneContext,
} from './utils/stanceMatrixAi';

interface LocationJsonData {
  defaultTemperature?: number;
  indoor?: boolean;
  subLocations?: Record<
    string,
    {
      temperature?: number;
      image?: string;
    }
  >;
}

function advanceClockState(prev: { day: number; stageIndex: number }) {
  const nextStage = prev.stageIndex + 1 >= TIME_STAGES.length ? 0 : prev.stageIndex + 1;
  return {
    stageIndex: nextStage,
    day: nextStage === 1 ? prev.day + 1 : prev.day,
  };
}

function createDiaryEntry(
  day: number,
  stageIndex: number,
  category: DiaryEntryCategory,
  text: string,
  npcId?: string,
  stageNameOverride?: string
): DiaryEntry {
  const stage = TIME_STAGES[stageIndex] ?? TIME_STAGES[1];
  return {
    id: `diary-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    day,
    stageName: stageNameOverride ?? stage.name,
    category,
    text,
    ...(npcId ? { npcId } : {}),
  };
}

function createMorningDiaryEntry(
  weatherState: ActiveWeatherState,
  stageNameOverride?: string
): DiaryEntry {
  const weatherDef = getWeatherEventById(weatherState.eventId);
  return createDiaryEntry(
    weatherState.day,
    1,
    'morning',
    `Woke up to ${weatherDef.name}. ${weatherDef.moodSummary}`,
    undefined,
    stageNameOverride
  );
}

function getDiaryStageNameForStoryBeat(beat: Day1StoryLogEntry): string {
  if (beat.segment === 'intro') {
    return `Intro ${beat.slot}/3`;
  }
  const stageIdx = getSegmentClockStageIndex(beat.segment, beat.slot);
  return TIME_STAGES[stageIdx]?.name ?? 'Dawn-1';
}

export function App() {
  const [activeScreen, setActiveScreen] = useState<ActiveScreen>('title');
  const [hasStartedGame, setHasStartedGame] = useState(false);
  const [settings, setSettings] = useState<GameSettings>(() => ({
    ...DEFAULT_SETTINGS,
    ...(loadSavedSettings() ?? {}),
  }));
  const [clock, setClock] = useState({ day: 1, stageIndex: 1 }); // Start at Day 1, Dawn-1
  const [statusBars, setStatusBars] = useState<Record<number, StatusBarState>>(() => ({
    ...INITIAL_STATUS_BARS,
  }));
  const [activeLocation, setActiveLocation] = useState<ActiveLocationState>(
    DEFAULT_ACTIVE_LOCATION
  );
  const [finances, setFinances] = useState<FinanceState>(() => ({
    balance: INITIAL_FINANCES.balance,
    transactions: [...INITIAL_FINANCES.transactions],
  }));
  const [npcScores, setNpcScores] = useState<Record<string, RelationalScores>>(() =>
    createInitialNpcScores()
  );
  const [selectedNpcId, setSelectedNpcId] = useState<string | null>(null);
  const [saveSlots, setSaveSlots] = useState<Record<string, SaveSlotRecord>>(() =>
    readAllSaveSlots()
  );
  const [weather, setWeather] = useState<ActiveWeatherState>(() =>
    createInitialWeather(1)
  );
  const [wardrobe, setWardrobe] = useState<WardrobeState>(() =>
    createInitialWardrobe()
  );
  const [diaryEntries, setDiaryEntries] = useState<DiaryEntry[]>(() => [
    createMorningDiaryEntry(createInitialWeather(1)),
  ]);
  const [day1Story, setDay1Story] = useState<Day1StoryState>(() =>
    createCompletedDay1Story()
  );
  const [interactingNpcId, setInteractingNpcId] = useState<string | null>(null);
  const [selectedStance, setSelectedStance] = useState<StanceId | null>(null);
  const [selectedIntent, setSelectedIntent] = useState<IntentId | null>(null);
  const [stanceMatrixLoading, setStanceMatrixLoading] = useState(false);
  const [stanceMatrixError, setStanceMatrixError] = useState<string | null>(null);
  const [stanceMatrixResult, setStanceMatrixResult] =
    useState<StanceMatrixResult | null>(null);
  const [latestActionBeat, setLatestActionBeat] = useState<{
    id: string;
    pairLabel: string;
    text: string;
    targetName?: string;
    statFocus: string;
    effectSummary?: string;
    effectTone?: 'positive' | 'mixed' | 'negative';
  } | null>(null);
  const [locationClimate, setLocationClimate] = useState<{
    baseTemp: number;
    indoor: boolean;
  }>({ baseTemp: 70, indoor: true });
  const [sceneImageUrl, setSceneImageUrl] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<GameModalId | null>(null);
  const [infoModalContent, setInfoModalContent] = useState<InfoModalContent | null>(null);

  // Sync time-of-day color theme (Dawn -> Morning -> Daytime -> Sunset -> Night)
  const activeTimeTheme: TimeSegment =
    activeScreen === 'game' || hasStartedGame
      ? getTimeSegmentFromStageIndex(clock.stageIndex)
      : 'morning';

  useEffect(() => {
    const isDarkSurface = activeTimeTheme === 'dawn' || activeTimeTheme === 'night';
    document.documentElement.dataset.theme = activeTimeTheme;
    document.documentElement.classList.toggle('dark', isDarkSurface);
  }, [activeTimeTheme]);

  // Sync font family and base font size with document root & localStorage
  useEffect(() => {
    document.documentElement.style.fontSize = settings.fontSize;
    document.body.style.fontFamily = settings.fontFamily;
    persistSettings(settings);
  }, [settings]);

  // Load per-location base climate (Temperature + Indoor/Outdoor) & scene image from location.json
  useEffect(() => {
    const controller = new AbortController();
    const location = getLocationById(activeLocation.locationId);
    const subLocation = getSubLocationById(location, activeLocation.subLocationId);

    fetch(`${location.assetFolder}/location.json`, { signal: controller.signal })
      .then((res) => (res.ok ? (res.json() as Promise<LocationJsonData>) : null))
      .then((data) => {
        if (!data) {
          setSceneImageUrl(null);
          return;
        }
        const subData = data.subLocations?.[subLocation.id];
        const baseTemp =
          typeof subData?.temperature === 'number'
            ? subData.temperature
            : typeof data.defaultTemperature === 'number'
              ? data.defaultTemperature
              : 70;
        const indoor = typeof data.indoor === 'boolean' ? data.indoor : true;

        setLocationClimate({ baseTemp, indoor });

        const trimmedImage = subData?.image?.trim();
        setSceneImageUrl(
          trimmedImage ? `${subLocation.assetFolder}/${trimmedImage}` : null
        );
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setSceneImageUrl(null);
        }
      });

    return () => controller.abort();
  }, [activeLocation.locationId, activeLocation.subLocationId]);

  // Sync Cell 1 Temperature with current location base climate + today's dynamic weather shift
  useEffect(() => {
    const effectiveTemp = computeEffectiveTemperature(
      locationClimate.baseTemp,
      locationClimate.indoor,
      weather
    );
    setStatusBars((prev) => {
      const tempBar = prev[1];
      if (!tempBar || tempBar.value === effectiveTemp) return prev;
      return {
        ...prev,
        1: { ...tempBar, value: effectiveTemp },
      };
    });
  }, [locationClimate, weather]);

  const buildSnapshot = useCallback(
    (): GameSaveSnapshot => ({
      day: clock.day,
      stageIndex: clock.stageIndex,
      statusBars,
      activeLocation,
      finances,
      npcScores,
      weather,
      wardrobe,
      diaryEntries,
      day1Story,
    }),
    [
      clock.day,
      clock.stageIndex,
      statusBars,
      activeLocation,
      finances,
      npcScores,
      weather,
      wardrobe,
      diaryEntries,
      day1Story,
    ]
  );

  const lastCataloguedStoryIdRef = useRef<string | null>(null);

  const appendDiaryEntry = useCallback(
    (
      category: DiaryEntryCategory,
      text: string,
      opts?: { day?: number; stageIndex?: number; stageName?: string; npcId?: string }
    ) => {
      const resolvedStageIndex = opts?.stageIndex ?? clock.stageIndex;
      const defaultStageOverride =
        opts?.stageIndex === undefined ? (getDay1ClockBadgeLabel(day1Story) ?? undefined) : undefined;
      const entry = createDiaryEntry(
        opts?.day ?? clock.day,
        resolvedStageIndex,
        category,
        text,
        opts?.npcId,
        opts?.stageName ?? defaultStageOverride
      );
      setDiaryEntries((prev) => [entry, ...prev.slice(0, 199)]);
    },
    [clock.day, clock.stageIndex, day1Story]
  );

  // Catalogue every new Day 1 story beat into Cell 21's Diary so Cell 14 can stay strictly current-only
  useEffect(() => {
    const latestBeat = day1Story.storyLog[0];
    if (!latestBeat || latestBeat.id === lastCataloguedStoryIdRef.current) return;
    lastCataloguedStoryIdRef.current = latestBeat.id;

    const beatStageName = getDiaryStageNameForStoryBeat(latestBeat);
    const beatStageIdx = getSegmentClockStageIndex(latestBeat.segment, latestBeat.slot);
    const beatText = `${latestBeat.title}: ${latestBeat.body}${
      latestBeat.outcome ? ` (${latestBeat.outcome})` : ''
    }`;
    const entry = createDiaryEntry(
      1,
      beatStageIdx,
      latestBeat.speaker && latestBeat.speaker !== 'Lily' && latestBeat.speaker !== 'Day 1 Complete'
        ? 'interaction'
        : 'note',
      beatText,
      undefined,
      beatStageName
    );
    setDiaryEntries((prev) => [entry, ...prev.slice(0, 199)]);
  }, [day1Story.storyLog]);

  const applyStatusDeltas = useCallback((deltas: Partial<Record<number, number>>) => {
    setStatusBars((prev) => {
      const next = { ...prev };
      for (const [key, delta] of Object.entries(deltas)) {
        const cellId = Number(key);
        const current = next[cellId];
        if (!current || typeof delta !== 'number' || delta === 0) continue;
        next[cellId] = {
          ...current,
          value: Math.max(0, Math.min(current.max, current.value + delta)),
        };
      }
      return next;
    });
  }, []);

  // Quietly update Auto-Save in browser localStorage while playing
  useEffect(() => {
    if (!hasStartedGame) return;
    const updated = saveToSlot(AUTO_SAVE_SLOT_ID, 'Auto-Save', buildSnapshot());
    setSaveSlots(updated);
  }, [hasStartedGame, buildSnapshot]);

  const handleUpdateSettings = useCallback((patch: Partial<GameSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleNewGame = useCallback(() => {
    const firstMorningWeather = rollMorningWeather(1);
    const initialStory = createInitialDay1Story();
    const initialBeat = initialStory.storyLog[0];
    lastCataloguedStoryIdRef.current = initialBeat?.id ?? null;

    setHasStartedGame(true);
    setClock({ day: 1, stageIndex: 1 });
    setWeather(firstMorningWeather);
    setStatusBars(
      applyWeatherModifiersToStatusBars({ ...INITIAL_STATUS_BARS }, firstMorningWeather)
    );
    setActiveLocation(DEFAULT_ACTIVE_LOCATION);
    setFinances({
      balance: INITIAL_FINANCES.balance,
      transactions: [...INITIAL_FINANCES.transactions],
    });
    setNpcScores(createInitialNpcScores());
    setWardrobe(createIntroWakeupWardrobe());
    setDay1Story(initialStory);
    setDiaryEntries([
      createDiaryEntry(
        1,
        1,
        'note',
        initialBeat
          ? `${initialBeat.title}: ${initialBeat.body}`
          : 'Woke up feeling completely different. Need to check the Bathroom mirror (1.3).',
        undefined,
        'Intro 1/3'
      ),
      createMorningDiaryEntry(firstMorningWeather, 'Intro 1/3'),
    ]);
    setInteractingNpcId(null);
    setSelectedStance(null);
    setSelectedIntent(null);
    setStanceMatrixResult(null);
    setStanceMatrixError(null);
    setLatestActionBeat(null);
    setSelectedNpcId(null);
    setActiveModal(null);
    setActiveScreen('game');
  }, []);

  const applySnapshot = useCallback((snapshot: GameSaveSnapshot) => {
    const resolvedWeather = snapshot.weather ?? createInitialWeather(snapshot.day);
    const restoredStory = snapshot.day1Story ?? createCompletedDay1Story();
    lastCataloguedStoryIdRef.current = restoredStory.storyLog[0]?.id ?? null;

    setClock({ day: snapshot.day, stageIndex: snapshot.stageIndex });
    setStatusBars({ ...INITIAL_STATUS_BARS, ...snapshot.statusBars });
    setActiveLocation(snapshot.activeLocation);
    setFinances(snapshot.finances);
    setNpcScores({ ...createInitialNpcScores(), ...snapshot.npcScores });
    setWeather(resolvedWeather);
    setWardrobe(normalizeWardrobeState(snapshot.wardrobe));
    setDay1Story(restoredStory);
    setDiaryEntries(
      snapshot.diaryEntries && snapshot.diaryEntries.length > 0
        ? snapshot.diaryEntries
        : [createMorningDiaryEntry(resolvedWeather)]
    );
    setInteractingNpcId(null);
    setSelectedStance(null);
    setSelectedIntent(null);
    setStanceMatrixResult(null);
    setStanceMatrixError(null);
    setLatestActionBeat(null);
    setHasStartedGame(true);
    setActiveModal(null);
    setActiveScreen('game');
  }, []);

  const handleContinueGame = useCallback(() => {
    if (hasStartedGame) {
      setActiveModal(null);
      setActiveScreen('game');
      return;
    }
    const autoSave = saveSlots[AUTO_SAVE_SLOT_ID];
    if (autoSave) {
      applySnapshot(autoSave.snapshot);
    }
  }, [hasStartedGame, saveSlots, applySnapshot]);

  const advanceTimeAndCheckMorning = useCallback(
    (targetLocationId?: number) => {
      const nextClock = advanceClockState(clock);
      setClock(nextClock);
      if (nextClock.day > clock.day) {
        const nextWeather = rollMorningWeather(nextClock.day, weather.eventId);
        setWeather(nextWeather);
        setStatusBars((prev) => applyWeatherModifiersToStatusBars(prev, nextWeather));
        const newEntries: DiaryEntry[] = [createMorningDiaryEntry(nextWeather)];

        // Apply Mitch's Day 1 take-home fridge meal automatically on Day 2 morning if earned
        if (nextClock.day === 2 && day1Story.fridgeMealStat) {
          const matchedMeal = Object.values(FRIDGE_MEAL_BY_INTENT).find(
            (m) => m.label === day1Story.fridgeMealStat
          );
          if (matchedMeal) {
            applyStatusDeltas({ [matchedMeal.statCellId]: matchedMeal.bonus });
            newEntries.unshift(
              createDiaryEntry(
                nextClock.day,
                1,
                'note',
                `Ate Mitch's leftover fridge meal: ${matchedMeal.label}.`
              )
            );
            setDay1Story((prev) => ({ ...prev, fridgeMealStat: null }));
          }
        }

        setDiaryEntries((prev) => [...newEntries, ...prev.slice(0, 199)]);
      }
      // If currently talking to an NPC who moved away on the new time stage, end interaction cleanly
      const checkLocationId = targetLocationId ?? activeLocation.locationId;
      if (interactingNpcId) {
        const npc = INITIAL_NPCS.find((n) => n.id === interactingNpcId);
        if (npc && !isNpcAtLocationAtStage(npc, checkLocationId, nextClock.stageIndex)) {
          setInteractingNpcId(null);
        }
      }
      return nextClock;
    },
    [
      clock,
      weather.eventId,
      activeLocation.locationId,
      interactingNpcId,
      day1Story.fridgeMealStat,
      applyStatusDeltas,
    ]
  );

  const handleAdvanceTime = useCallback(() => {
    if (day1Story.active && !settings.devMode) return;
    setLatestActionBeat(null);
    advanceTimeAndCheckMorning();
  }, [day1Story.active, settings.devMode, advanceTimeAndCheckMorning]);

  const handleRerollWeather = useCallback(() => {
    const nextWeather = rollMorningWeather(clock.day, weather.eventId);
    setWeather(nextWeather);
    setStatusBars((prev) => applyWeatherModifiersToStatusBars(prev, nextWeather));
    const weatherDef = getWeatherEventById(nextWeather.eventId);
    appendDiaryEntry(
      'morning',
      `Weather shifted to ${weatherDef.name}. ${weatherDef.moodSummary}`
    );
  }, [clock.day, weather.eventId, appendDiaryEntry]);

  const handleEquipClothing = useCallback(
    (itemId: string) => {
      const item = getClothingItemById(itemId);
      setWardrobe((prev) => equipClothingItem(prev, itemId));
      if (item) {
        appendDiaryEntry('outfit', `Put on ${item.name}.`);
      }
    },
    [appendDiaryEntry]
  );

  const handleUnequipClothingSlot = useCallback(
    (category: ClothingCategory, destination: 'inventory' | 'closet' = 'inventory') => {
      const wornId = wardrobe.equipped[category];
      const item = getClothingItemById(wornId);
      setWardrobe((prev) => unequipClothingSlot(prev, category, destination));
      if (item) {
        appendDiaryEntry(
          'outfit',
          destination === 'closet'
            ? `Stored ${item.name} back in Lily's Closet.`
            : `Took off ${item.name}.`
        );
      }
    },
    [wardrobe.equipped, appendDiaryEntry]
  );

  const handleMoveClosetToInventory = useCallback((itemId: string) => {
    setWardrobe((prev) => moveClosetItemToInventory(prev, itemId));
  }, []);

  const handleMoveInventoryToCloset = useCallback((itemId: string) => {
    setWardrobe((prev) => moveInventoryItemToCloset(prev, itemId));
  }, []);

  const handleCheatAddAllToInventory = useCallback(() => {
    setWardrobe((prev) => cheatAddAllClosetToInventory(prev));
  }, []);

  const handleReturnAllInventoryToCloset = useCallback(() => {
    setWardrobe((prev) => returnAllInventoryToCloset(prev));
  }, []);

  const handleApplyOutfitPreset = useCallback(
    (preset: OutfitPreset) => {
      setWardrobe((prev) => applyOutfitPreset(prev, preset));
      appendDiaryEntry('outfit', `Changed into "${preset.name}" outfit.`);
    },
    [appendDiaryEntry]
  );

  const handleSaveOutfitPreset = useCallback((name: string) => {
    setWardrobe((prev) => saveOutfitPreset(prev, name));
  }, []);

  const handleDeleteOutfitPreset = useCallback((presetId: string) => {
    setWardrobe((prev) => deleteOutfitPreset(prev, presetId));
  }, []);

  const handleStartNpcInteraction = useCallback(
    (npcId: string) => {
      const npc = INITIAL_NPCS.find((n) => n.id === npcId);
      if (!npc || interactingNpcId === npcId) return;
      const isSwitching = Boolean(interactingNpcId);
      setInteractingNpcId(npcId);
      setStanceMatrixResult(null);
      setStanceMatrixError(null);
      appendDiaryEntry(
        'interaction',
        isSwitching
          ? `Turned to talk with ${npc.name}.`
          : `Stopped to talk with ${npc.name}.`,
        { npcId }
      );
    },
    [interactingNpcId, appendDiaryEntry]
  );

  const handleEndNpcInteraction = useCallback(() => {
    if (!interactingNpcId) return;
    const npc = INITIAL_NPCS.find((n) => n.id === interactingNpcId);
    setInteractingNpcId(null);
    setStanceMatrixResult(null);
    setStanceMatrixError(null);
    if (npc) {
      appendDiaryEntry('interaction', `Finished talking with ${npc.name}.`, {
        npcId: npc.id,
      });
    }
  }, [interactingNpcId, appendDiaryEntry]);

  const handleSelectStance = useCallback((stance: StanceId | null) => {
    setSelectedStance(stance);
    setStanceMatrixResult(null);
    setStanceMatrixError(null);
  }, []);

  const handleSelectIntent = useCallback((intent: IntentId | null) => {
    setSelectedIntent(intent);
    setStanceMatrixResult(null);
    setStanceMatrixError(null);
  }, []);

  const handleResetStanceMatrix = useCallback(() => {
    setSelectedStance(null);
    setSelectedIntent(null);
    setStanceMatrixResult(null);
    setStanceMatrixError(null);
  }, []);

  const handleAdjustStatus = useCallback((cellId: number, delta: number) => {
    setStatusBars((prev) => {
      const current = prev[cellId];
      if (!current) return prev;
      const nextValue = Math.max(0, Math.min(current.max, current.value + delta));
      return {
        ...prev,
        [cellId]: {
          ...current,
          value: nextValue,
        },
      };
    });
  }, []);

  const navigationGuide = useMemo(
    () => getDay1NavigationGuide(day1Story, activeLocation, settings.devMode),
    [day1Story, activeLocation, settings.devMode]
  );

  const contextualPanel = useMemo(
    () => getDay1ContextualPanel(day1Story, activeLocation, wardrobe),
    [day1Story, activeLocation, wardrobe]
  );

  const appendStoryBeat = useCallback((entry: Day1StoryLogEntry) => {
    setDay1Story((prev) => ({
      ...prev,
      storyLog: [entry, ...prev.storyLog.slice(0, 19)],
    }));
  }, []);

  const completeDay1ToFreeRoam = useCallback(
    (summaryTitle: string, summaryBody: string, moveHome = false) => {
      if (moveHome) {
        setActiveLocation({ locationId: 1, subLocationId: '1.1' });
      }
      setClock({ day: 1, stageIndex: 13 }); // Night-1 Free Roam
      setInteractingNpcId(null);
      setSelectedStance(null);
      setSelectedIntent(null);
      setStanceMatrixResult(null);
      setStanceMatrixError(null);
      setDay1Story((prev) => ({
        ...prev,
        active: false,
        segment: 'complete',
        slot: 3,
        evening: { ...prev.evening, slot3Done: true },
        storyLog: [
          createStoryLogEntry('complete', 3, summaryTitle, summaryBody, {
            speaker: 'Day 1 Complete',
            outcome: 'Free Roam Unlocked — Explore the city at your own pace!',
            tone: 'success',
          }),
          ...prev.storyLog.slice(0, 19),
        ],
      }));
      appendDiaryEntry('note', `${summaryTitle}: ${summaryBody} Free Roam unlocked.`, {
        day: 1,
        stageIndex: 13,
      });
    },
    [appendDiaryEntry]
  );

  const spawnCoffeeCustomer = useCallback(
    (slot: 1 | 3, customerIndex: number, seenIds: string[]) => {
      const nextCust = pickNextCoffeeCustomer(seenIds);
      const prompt = slot === 3 ? nextCust.rushPrompt : nextCust.morningPrompt;
      setInteractingNpcId(nextCust.npcId);
      setDay1Story((prev) => ({
        ...prev,
        segment: 'day',
        slot,
        dayShift: {
          ...prev.dayShift,
          customerIndex,
          seenCustomerIds: [...seenIds, nextCust.npcId],
          activeCustomerId: nextCust.npcId,
          activePrompt: prompt,
          activeCheckStat: nextCust.checkStat,
        },
        storyLog: [
          createStoryLogEntry(
            'day',
            slot,
            slot === 3
              ? `Afternoon Rush ${customerIndex + 1}/3 · ${nextCust.name}`
              : `Counter Order ${customerIndex + 1}/3 · ${nextCust.name}`,
            prompt,
            {
              speaker: nextCust.name,
              outcome: `Skill Check: ${nextCust.checkStatLabel}${slot === 3 ? ' (High Stress)' : ''}`,
              tone: slot === 3 ? 'warning' : 'neutral',
            }
          ),
          ...prev.storyLog.slice(0, 19),
        ],
      }));
    },
    []
  );

  // Trigger scripted Day 1 story beats whenever Lily enters a guided destination
  const handleDay1Arrival = useCallback(
    (locationId: number, subLocationId: string): { locationId: number; subLocationId: string } => {
      if (!day1Story.active) return { locationId, subLocationId };

      const archetypeDef = getArchetypeById(day1Story.archetype);

      // INTRO ARRIVALS
      if (day1Story.segment === 'intro') {
        if (day1Story.slot === 1 && subLocationId === '1.3' && !day1Story.intro.visitedMirror) {
          setDay1Story((prev) => ({
            ...prev,
            intro: { ...prev.intro, visitedMirror: true },
            storyLog: [
              createStoryLogEntry(
                'intro',
                1,
                'The Mirror Confirmation',
                'You flip the bathroom light on and freeze. Staring back is a young woman with wide, startled eyes—unmistakably you, yet completely transformed. Take a breath and decide how you meet your own reflection.',
                { speaker: 'Bathroom Mirror' }
              ),
              ...prev.storyLog.slice(0, 19),
            ],
          }));
        } else if (day1Story.slot === 2 && subLocationId === '1.2' && !day1Story.intro.openedCloset) {
          setDay1Story((prev) => ({
            ...prev,
            intro: { ...prev.intro, openedCloset: true },
            storyLog: [
              createStoryLogEntry(
                'intro',
                2,
                'Two Sides of the Closet',
                'Sliding the closet door open reveals a surreal split: your familiar masculine basics hang neatly along the left rod, while the right side is stocked with fitted feminine tops, skirts, and dresses in your new size. Open Lily’s Closet and get dressed for the day.',
                { speaker: "Lily's Closet" }
              ),
              ...prev.storyLog.slice(0, 19),
            ],
          }));
        } else if (day1Story.slot === 3 && subLocationId === '1.4' && !day1Story.intro.kitchenDone) {
          appendStoryBeat(
            createStoryLogEntry(
              'intro',
              3,
              'Morning Kitchen & Coffee',
              'The kettle hums on the stove beside fresh coffee grounds and breakfast staples. What you eat and drink here shapes your stats for the shift ahead—every choice carries real trade-offs.',
              { speaker: 'Lily Kitchen' }
            )
          );
        }
        return { locationId, subLocationId };
      }

      // DAWN ARRIVALS
      if (day1Story.segment === 'dawn') {
        if (day1Story.slot === 1 && (locationId === 2 || locationId === 3)) {
          const anchor: 'mitch' | 'ashley' = locationId === 2 ? 'mitch' : 'ashley';
          const resolvedSub = anchor === 'mitch' ? '2.2' : '3.1';
          setInteractingNpcId(anchor);

          if (!day1Story.dawn.firstAnchor) {
            let giftNote: string | undefined;
            if (anchor === 'ashley' && archetypeDef) {
              const giftItem = getClothingItemById(archetypeDef.ashleyGiftItemId);
              setWardrobe((prev) =>
                grantWardrobeItemToInventory(prev, archetypeDef.ashleyGiftItemId)
              );
              giftNote = giftItem
                ? `Gift added to Inventory: ${giftItem.name}`
                : undefined;
            }
            setDay1Story((prev) => ({
              ...prev,
              dawn: {
                ...prev.dawn,
                firstAnchor: anchor,
                ...(anchor === 'ashley' && archetypeDef
                  ? { ashleyGiftItemId: archetypeDef.ashleyGiftItemId }
                  : {}),
              },
              storyLog: [
                createStoryLogEntry(
                  'dawn',
                  1,
                  anchor === 'mitch'
                    ? 'Mitch — Identity & Safe Ground'
                    : 'Ashley — Choosing Your Style',
                  anchor === 'mitch'
                    ? 'Mitch closes the door gently and hands you a warm mug. He listens without judgment as you try to put words to waking up as Lily, walking you through how to read people’s intentions and keep yourself safe.'
                    : `Ashley gasps, grabs your hands, and immediately pulls you toward her full-length mirror. "${archetypeDef?.ashleyGiftPitch ?? 'We are going to make your new look unforgettable!'}" She presses a fresh piece straight into your arms.`,
                  {
                    speaker: anchor === 'mitch' ? 'Mitch' : 'Ashley',
                    outcome: giftNote,
                    tone: giftNote ? 'success' : 'neutral',
                  }
                ),
                ...prev.storyLog.slice(0, 19),
              ],
            }));
          }
          return { locationId, subLocationId: resolvedSub };
        }

        if (day1Story.slot === 2) {
          const secondAnchor: 'mitch' | 'ashley' =
            day1Story.dawn.firstAnchor === 'mitch' ? 'ashley' : 'mitch';
          const targetLoc = secondAnchor === 'mitch' ? 2 : 3;
          if (locationId === targetLoc) {
            const resolvedSub = secondAnchor === 'mitch' ? '2.2' : '3.1';
            setInteractingNpcId(secondAnchor);

            if (!day1Story.dawn.secondAnchorDone) {
              let giftNote: string | undefined;
              if (
                secondAnchor === 'ashley' &&
                archetypeDef &&
                !day1Story.dawn.ashleyGiftItemId
              ) {
                const giftItem = getClothingItemById(archetypeDef.ashleyGiftItemId);
                setWardrobe((prev) =>
                  grantWardrobeItemToInventory(prev, archetypeDef.ashleyGiftItemId)
                );
                giftNote = giftItem
                  ? `Gift added to Inventory: ${giftItem.name}`
                  : undefined;
                setDay1Story((prev) => ({
                  ...prev,
                  dawn: { ...prev.dawn, ashleyGiftItemId: archetypeDef.ashleyGiftItemId },
                }));
              }

              appendStoryBeat(
                createStoryLogEntry(
                  'dawn',
                  2,
                  secondAnchor === 'ashley'
                    ? 'Ashley Challenges Mitch’s Caution'
                    : 'Mitch Weighs In On Your Style',
                  secondAnchor === 'ashley'
                    ? `Ashley laughs when you mention Mitch’s careful lectures. "Mitch means well, sweetie, but hiding in the corners won’t help you own this life. ${archetypeDef?.ashleyGiftPitch ?? 'Take this—wear it with pride.'}"`
                    : `Mitch glances over your look and nods thoughtfully. "${archetypeDef?.mitchStyleComment ?? 'You look sharp—just keep your boundaries crisp when you deal with strangers today.'}"`,
                  {
                    speaker: secondAnchor === 'ashley' ? 'Ashley' : 'Mitch',
                    outcome: giftNote,
                    tone: giftNote ? 'success' : 'neutral',
                  }
                )
              );
            }
            return { locationId, subLocationId: resolvedSub };
          }
        }

        if (day1Story.slot === 3 && locationId === 4) {
          // Selecting Coffee Shop transports Lily straight into the Manager's Office with Veronica
          setInteractingNpcId('veronica');
          if (!day1Story.dawn.hiredByVeronica) {
            appendStoryBeat(
              createStoryLogEntry(
                'dawn',
                3,
                "Veronica's Office — First Job",
                'Veronica waves you straight into Sleepy Sandra’s Manager’s Office amid the rich scent of dark roast. "Mitch and Ashley both vouched for you. Show me how you carry yourself and I’ll put you on the register right after this."',
                { speaker: 'Veronica' }
              )
            );
          }
          return { locationId: 4, subLocationId: '4.2' };
        }
      }

      // DAY ARRIVALS (COFFEE SHOP)
      if (day1Story.segment === 'day') {
        if ((day1Story.slot === 1 || day1Story.slot === 3) && subLocationId === '4.1') {
          if (!day1Story.dayShift.activeCustomerId) {
            spawnCoffeeCustomer(
              day1Story.slot,
              day1Story.dayShift.customerIndex,
              day1Story.dayShift.seenCustomerIds
            );
          }
          return { locationId: 4, subLocationId: '4.1' };
        }
        if (day1Story.slot === 2 && subLocationId === '4.4') {
          setInteractingNpcId('jax');
          appendStoryBeat(
            createStoryLogEntry(
              'day',
              2,
              'Basement Shift with Jax',
              'Down beneath the humming espresso lines, Jax tosses you a pair of canvas gloves and grins over sacks of green coffee beans. "Welcome to the dungeon, newbie. Survive morning rush okay?"',
              { speaker: 'Jax' }
            )
          );
          return { locationId: 4, subLocationId: '4.4' };
        }
      }

      // EVENING ARRIVALS (5 BRANCHING VENUES)
      if (day1Story.segment === 'evening' && !day1Story.evening.venue) {
        const locToVenue: Partial<Record<number, Day1EveningVenue>> = {
          5: 'boutique',
          7: 'nightclub',
          6: 'bar',
          2: 'mitch',
          3: 'ashley',
        };
        const venue = locToVenue[locationId];
        if (venue) {
          const fromClub = day1Story.evening.cameFromFailedClub;
          const slot = day1Story.slot;

          if (venue === 'boutique') {
            setInteractingNpcId('tiffany');
            setDay1Story((prev) => ({
              ...prev,
              evening: { ...prev.evening, venue: 'boutique' },
              storyLog: [
                createStoryLogEntry(
                  'evening',
                  slot,
                  fromClub ? 'Whole New U — Late Arrival' : 'Whole New U — Meet Tiffany',
                  fromClub
                    ? 'After getting turned away at Shut Up & Dance, the warm boutique spotlights feel like a relief. Tiffany glances over your outfit with a knowing smile. "Rough door check? Come browse—the right silhouette changes everything."'
                    : 'Chimes tinkle as you step into Whole New U. Tiffany glides out from behind the polished counter, assessing your presentation from heels to collar. "Welcome, darling. Around here, what you wear tells the whole room your status before you speak."',
                  { speaker: 'Tiffany' }
                ),
                ...prev.storyLog.slice(0, 19),
              ],
            }));
            return { locationId: 5, subLocationId: '5.1' };
          }

          if (venue === 'nightclub') {
            setInteractingNpcId('alistair');
            setDay1Story((prev) => ({
              ...prev,
              evening: { ...prev.evening, venue: 'nightclub' },
              storyLog: [
                createStoryLogEntry(
                  'evening',
                  1,
                  'Shut Up & Dance — Bouncer Check',
                  'Bass thrums through the sidewalk outside Shut Up & Dance. Alistair stands immovable beside the velvet rope, arms folded as his gaze sweeps over you. Pass his entry check—or you’ll have to find another spot for the night.',
                  {
                    speaker: 'Alistair',
                    outcome: 'Entry Check: Grace / Confidence',
                    tone: 'warning',
                  }
                ),
                ...prev.storyLog.slice(0, 19),
              ],
            }));
            return { locationId: 7, subLocationId: '7.1' };
          }

          if (venue === 'bar') {
            setInteractingNpcId('daliah');
            setDay1Story((prev) => ({
              ...prev,
              evening: { ...prev.evening, venue: 'bar', barSpot: null },
              storyLog: [
                createStoryLogEntry(
                  'evening',
                  slot,
                  'Sins of the Flesh — Behind the Bar',
                  fromClub
                    ? 'Neon amber glows over sticky oak tables as you duck in from the club line. Behind the counter, Daliah polishes a highball glass while Damian leans on the tap handles—both watching the newcomer.'
                    : 'Warm neon and low guitars greet you inside Sins of the Flesh. Behind the long mahogany bar, Daliah shoots you an appraising wink while Damian slides a coaster across the wood. Decide who to talk to first.',
                  { speaker: 'Daliah & Damian' }
                ),
                ...prev.storyLog.slice(0, 19),
              ],
            }));
            return { locationId: 6, subLocationId: '6.2' };
          }

          if (venue === 'mitch') {
            setInteractingNpcId('mitch');
            setDay1Story((prev) => ({
              ...prev,
              evening: { ...prev.evening, venue: 'mitch' },
              storyLog: [
                createStoryLogEntry(
                  'evening',
                  slot,
                  fromClub ? "Mitch's Kitchen — Dinner Waiting" : "Mitch's Kitchen — Cooking Together",
                  fromClub
                    ? 'Mitch opens the door and immediately sees the nightclub stamp missing from your wrist. "Rough door? Good timing—dinner is already plated and hot. Pull up a chair and tell me how today went."'
                    : 'Garlic and herbs fill Mitch’s kitchen as he stirs a skillet on the stove. He gestures to a stool across the counter. "Pull up a seat while I finish cooking—I want to hear everything about your first shift."',
                  { speaker: 'Mitch' }
                ),
                ...prev.storyLog.slice(0, 19),
              ],
            }));
            return { locationId: 2, subLocationId: '2.1' };
          }

          if (venue === 'ashley') {
            setInteractingNpcId('ashley');
            setDay1Story((prev) => ({
              ...prev,
              evening: {
                ...prev.evening,
                venue: 'ashley',
                streamRole: fromClub ? 'watch' : null,
              },
              storyLog: [
                createStoryLogEntry(
                  'evening',
                  slot,
                  fromClub ? "Ashley's Stream — Already Live!" : "Ashley's Stream Zone — Going Live",
                  fromClub
                    ? 'You slip into Ashley’s Stream Zone to find the red ON AIR light already glowing. Ashley mouths "Sit tight off-camera!"—you missed the intro, so you’ll be reacting from the sidelines while chat scrolls fast.'
                    : 'Ring lights blaze inside Ashley’s Stream Zone—she wasn’t expecting you and is thirty seconds from hitting Go Live! Use your Intent in Cell 17 to either JOIN her on camera or WATCH and support from off-screen.',
                  { speaker: 'Ashley' }
                ),
                ...prev.storyLog.slice(0, 19),
              ],
            }));
            return { locationId: 3, subLocationId: '3.3' };
          }
        }
      }

      return { locationId, subLocationId };
    },
    [day1Story, appendStoryBeat, spawnCoffeeCustomer]
  );

  // Main location travel advances 1 clock stage in Free Roam; Day 1 guided path controls clock directly
  const handleSelectLocation = useCallback(
    (locationId: number, subLocationId: string) => {
      if (navigationGuide.active && !settings.devMode) {
        if (
          navigationGuide.allowedLocationIds &&
          !navigationGuide.allowedLocationIds.includes(locationId)
        ) {
          return;
        }
        const allowedSubs = navigationGuide.allowedSubLocationIds?.[locationId];
        if (
          allowedSubs &&
          locationId === activeLocation.locationId &&
          !allowedSubs.includes(subLocationId)
        ) {
          return;
        }
      }

      const resolved = handleDay1Arrival(locationId, subLocationId);
      const isChangingMainLocation = resolved.locationId !== activeLocation.locationId;
      const isChangingSubLocation = resolved.subLocationId !== activeLocation.subLocationId;
      const destLocation = getLocationById(resolved.locationId);
      const destSub = getSubLocationById(destLocation, resolved.subLocationId);

      setActiveLocation(resolved);
      if (isChangingMainLocation || isChangingSubLocation) {
        setStanceMatrixResult(null);
        setStanceMatrixError(null);
        setLatestActionBeat(null);
      }

      if (day1Story.active) {
        if (isChangingMainLocation || isChangingSubLocation) {
          appendDiaryEntry(
            'travel',
            isChangingMainLocation
              ? `Traveled to ${destLocation.name} (${destSub.name}).`
              : `Moved to ${destSub.name}.`
          );
        }
      } else if (isChangingMainLocation) {
        setInteractingNpcId(null);
        const nextClock = advanceTimeAndCheckMorning(resolved.locationId);
        appendDiaryEntry(
          'travel',
          `Traveled to ${destLocation.name} (${destSub.name}).`,
          { day: nextClock.day, stageIndex: nextClock.stageIndex }
        );
      } else if (isChangingSubLocation) {
        appendDiaryEntry('travel', `Moved to ${destSub.name}.`);
      }
      setActiveModal(null);
    },
    [
      navigationGuide,
      settings.devMode,
      activeLocation.locationId,
      activeLocation.subLocationId,
      day1Story.active,
      handleDay1Arrival,
      advanceTimeAndCheckMorning,
      appendDiaryEntry,
    ]
  );

  const handleSelectSubLocation = useCallback(
    (subLocationId: string) => {
      if (navigationGuide.active && !settings.devMode) {
        const allowedSubs =
          navigationGuide.allowedSubLocationIds?.[activeLocation.locationId];
        if (allowedSubs && !allowedSubs.includes(subLocationId)) {
          return;
        }
      }
      const resolved = handleDay1Arrival(activeLocation.locationId, subLocationId);
      if (resolved.subLocationId !== activeLocation.subLocationId) {
        const loc = getLocationById(resolved.locationId);
        const sub = getSubLocationById(loc, resolved.subLocationId);
        appendDiaryEntry('travel', `Stepped into ${sub.name}.`);
        setStanceMatrixResult(null);
        setStanceMatrixError(null);
        setLatestActionBeat(null);
      }
      setActiveLocation(resolved);
      setActiveModal(null);
    },
    [
      navigationGuide,
      settings.devMode,
      activeLocation.locationId,
      activeLocation.subLocationId,
      handleDay1Arrival,
      appendDiaryEntry,
    ]
  );

  const handleAdjustBalance = useCallback(
    (delta: number, label: string) => {
      const stage = TIME_STAGES[clock.stageIndex] ?? TIME_STAGES[1];
      setFinances((prev) => {
        const nextBalance = Math.max(0, prev.balance + delta);
        const appliedDelta = nextBalance - prev.balance;
        if (appliedDelta === 0) return prev;
        return {
          balance: nextBalance,
          transactions: [
            {
              id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              label,
              amount: appliedDelta,
              day: clock.day,
              stageName: stage.name,
            },
            ...prev.transactions.slice(0, 29),
          ],
        };
      });
      if (delta !== 0) {
        const abs = Math.abs(delta).toLocaleString();
        appendDiaryEntry(
          'finance',
          delta > 0 ? `Earned $${abs} (${label}).` : `Spent $${abs} (${label}).`
        );
      }
    },
    [clock.day, clock.stageIndex, appendDiaryEntry]
  );

  const handleAdjustNpcScore = useCallback(
    (npcId: string, key: RelationalScoreKey, delta: number) => {
      setNpcScores((prev) => {
        const current = prev[npcId];
        if (!current) return prev;
        const nextVal = Math.max(0, Math.min(100, current[key] + delta));
        return {
          ...prev,
          [npcId]: {
            ...current,
            [key]: nextVal,
          },
        };
      });
    },
    []
  );

  const handleInspectNpc = useCallback((npcId: string) => {
    setSelectedNpcId(npcId);
    setActiveModal('characters');
  }, []);

  const handleOpenModal = useCallback((modal: GameModalId) => {
    if (modal === 'characters') {
      setSelectedNpcId(null);
    }
    setActiveModal(modal);
  }, []);

  const handleSaveSlot = useCallback(
    (slotId: string, label: string) => {
      const updated = saveToSlot(slotId, label, buildSnapshot());
      setSaveSlots(updated);
    },
    [buildSnapshot]
  );

  const handleLoadSlot = useCallback(
    (record: SaveSlotRecord) => {
      applySnapshot(record.snapshot);
    },
    [applySnapshot]
  );

  const handleDeleteSlot = useCallback((slotId: string) => {
    const updated = deleteSaveSlot(slotId);
    setSaveSlots(updated);
  }, []);

  const handleOpenInfo = useCallback((info: InfoModalContent) => {
    setInfoModalContent(info);
    setActiveModal('info');
  }, []);

  const handleReturnToTitle = useCallback(() => {
    setActiveModal(null);
    setActiveScreen('title');
  }, []);

  const handleCloseModal = useCallback(() => {
    setActiveModal(null);
  }, []);

  const canContinue = hasStartedGame || Boolean(saveSlots[AUTO_SAVE_SLOT_ID]);
  const currentLocationTemp = statusBars[1]?.value ?? 70;

  const outfitEvaluation = useMemo(
    () =>
      evaluateOutfit(
        wardrobe,
        currentLocationTemp,
        locationClimate.indoor,
        weather,
        statusBars
      ),
    [wardrobe, currentLocationTemp, locationClimate.indoor, weather, statusBars]
  );

  const effectiveStatusBars = useMemo(
    () => computeEffectiveStatusBars(statusBars, outfitEvaluation),
    [statusBars, outfitEvaluation]
  );

  const handleDay1ContextualAction = useCallback(
    (actionId: string) => {
      if (actionId !== 'open-closet-modal' && actionId !== 'open-map-guided') {
        setLatestActionBeat(null);
      }
      // Quick room travel triggers
      if (actionId === 'go-bathroom-mirror') {
        handleSelectSubLocation('1.3');
        return;
      }
      if (actionId === 'go-closet') {
        handleSelectSubLocation('1.2');
        return;
      }
      if (actionId === 'go-kitchen') {
        handleSelectSubLocation('1.4');
        return;
      }
      if (actionId === 'go-coffee-counter') {
        handleSelectSubLocation('4.1');
        return;
      }
      if (actionId === 'go-coffee-basement') {
        handleSelectSubLocation('4.4');
        return;
      }
      if (actionId === 'open-closet-modal') {
        setActiveModal('closet');
        return;
      }
      if (actionId === 'open-map-guided') {
        setActiveModal('map');
        return;
      }

      // Intro Slot 1: Archetype selection
      if (actionId.startsWith('archetype:')) {
        const archId = actionId.slice('archetype:'.length) as PlayerArchetype;
        const def = ARCHETYPE_DEFINITIONS.find((a) => a.id === archId);
        if (!def) return;
        applyStatusDeltas(def.statDeltas);
        setDay1Story((prev) => ({
          ...prev,
          slot: 2,
          archetype: def.id,
          storyLog: [
            createStoryLogEntry('intro', 1, `Archetype Set: ${def.label}`, def.mirrorReaction, {
              speaker: 'Lily',
              outcome: `${def.summary} · Next: Lily Closet (1.2)`,
              tone: 'success',
            }),
            ...prev.storyLog.slice(0, 19),
          ],
        }));
        appendDiaryEntry('note', `Chose the ${def.label} archetype at the mirror (${def.summary}).`);
        return;
      }

      // Intro Slot 2: Confirm daytime outfit
      if (actionId === 'confirm-intro-outfit') {
        if (!isLilyDressedForDay(wardrobe)) return;
        setDay1Story((prev) => ({
          ...prev,
          slot: 3,
          intro: { ...prev.intro, dressedForDay: true },
          storyLog: [
            createStoryLogEntry(
              'intro',
              2,
              'Dressed for Day 1',
              'You smooth down your outfit and test how it moves. Clothes aren’t just fabric anymore—they shift how comfortable you feel and how the city reads you. Head to Lily Kitchen (1.4) for food and coffee.',
              { speaker: 'Lily', outcome: 'Next: Lily Kitchen (1.4)', tone: 'success' }
            ),
            ...prev.storyLog.slice(0, 19),
          ],
        }));
        return;
      }

      // Intro Slot 3: Kitchen buff -> Transition to Dawn Slot 1
      if (actionId.startsWith('kitchen-buff:')) {
        const buffId = actionId.slice('kitchen-buff:'.length);
        const opt = KITCHEN_BUFF_OPTIONS.find((k) => k.id === buffId);
        if (!opt) return;
        applyStatusDeltas(opt.statDeltas);
        setClock({ day: 1, stageIndex: getSegmentClockStageIndex('dawn', 1) });
        setDay1Story((prev) => ({
          ...prev,
          segment: 'dawn',
          slot: 1,
          activeBuffLabel: opt.buffLabel,
          intro: { ...prev.intro, kitchenDone: true },
          storyLog: [
            createStoryLogEntry('dawn', 1, opt.label, opt.narration, {
              speaker: 'Dawn Begins',
              outcome: `${opt.buffLabel} · Open Map -> Mitch (#2) or Ashley (#3)`,
              tone: 'success',
            }),
            ...prev.storyLog.slice(0, 19),
          ],
        }));
        appendDiaryEntry('note', `Breakfast buff: ${opt.label} (${opt.buffLabel}). Day 1 Dawn started.`);
        return;
      }

      // Dawn Slot 3: Equip work uniform & start Day shift
      if (actionId === 'equip-coffee-uniform') {
        setWardrobe((prev) => equipClothingItem(prev, COFFEE_UNIFORM_ITEM_ID));
        setDay1Story((prev) => ({
          ...prev,
          dawn: { ...prev.dawn, uniformEquipped: true },
        }));
        appendDiaryEntry('outfit', "Put on Sleepy Sandra's Barista Apron.");
        return;
      }

      if (actionId === 'start-day-shift') {
        if (!isWearingCoffeeUniform(wardrobe)) return;
        setClock({ day: 1, stageIndex: getSegmentClockStageIndex('day', 1) });
        setActiveLocation({ locationId: 4, subLocationId: '4.1' });
        setDay1Story((prev) => ({
          ...prev,
          segment: 'day',
          slot: 1,
          dawn: { ...prev.dawn, uniformEquipped: true },
        }));
        spawnCoffeeCustomer(1, 0, []);
        appendDiaryEntry('note', "Clocked in for first shift at Sleepy Sandra's Coffee Shop.", {
          day: 1,
          stageIndex: 7,
        });
        return;
      }

      // Evening Boutique Slot 2: Pick featured garment or browse only
      if (actionId.startsWith('boutique-pick:')) {
        const picked = actionId.slice('boutique-pick:'.length);
        const isBrowseOnly = picked === 'browse-only';
        const entry = isBrowseOnly
          ? null
          : (BOUTIQUE_FEATURED_ITEMS.find((b) => b.itemId === picked) ?? null);
        const item = entry ? getClothingItemById(entry.itemId) : null;
        setClock({ day: 1, stageIndex: getSegmentClockStageIndex('evening', 3) });
        setActiveLocation({ locationId: 5, subLocationId: '5.2' });
        setInteractingNpcId('tiffany');
        setDay1Story((prev) => ({
          ...prev,
          slot: 3,
          evening: {
            ...prev.evening,
            boutiqueItemId: entry ? entry.itemId : null,
            boutiqueDiscount: 0,
            slot2Done: true,
          },
          storyLog: [
            createStoryLogEntry(
              'evening',
              3,
              isBrowseOnly ? 'Window Shopping Complete' : `Bringing ${item?.name ?? 'Piece'} to Tiffany`,
              isBrowseOnly
                ? 'You finish taking mental notes on silhouettes and price tags. Tiffany smiles warmly from the register—no pressure on your first visit.'
                : `You carry ${item?.name ?? 'the garment'} ($${entry?.price ?? 0}) up to Tiffany’s cash register. You can buy it outright, or use the Stance Matrix to haggle for a discount.`,
              { speaker: 'Tiffany' }
            ),
            ...prev.storyLog.slice(0, 19),
          ],
        }));
        return;
      }

      if (actionId === 'boutique-buy-direct' || actionId === 'boutique-buy-final') {
        const picked = BOUTIQUE_FEATURED_ITEMS.find(
          (b) => b.itemId === day1Story.evening.boutiqueItemId
        );
        const item = picked ? getClothingItemById(picked.itemId) : null;
        if (!picked || !item) {
          completeDay1ToFreeRoam(
            'Boutique Visit Complete',
            'You head home after picking up a sharp eye for city style at Whole New U.',
            true
          );
          return;
        }
        const discount = actionId === 'boutique-buy-final' ? day1Story.evening.boutiqueDiscount : 0;
        const finalPrice = Math.max(10, Math.round(picked.price * (1 - discount)));
        if (finances.balance < finalPrice) {
          appendStoryBeat(
            createStoryLogEntry(
              'evening',
              3,
              'Not Enough Cash',
              `You only have $${finances.balance.toLocaleString()}, short of the $${finalPrice} price tag. You can pass for tonight and come back after another shift.`,
              { speaker: 'Tiffany', tone: 'warning' }
            )
          );
          return;
        }
        handleAdjustBalance(-finalPrice, `Whole New U (${item.name})`);
        setWardrobe((prev) => grantWardrobeItemToInventory(prev, item.id));
        completeDay1ToFreeRoam(
          `Bought ${item.name}!`,
          `Tiffany folds ${item.name} neatly into a glossy boutique bag for $${finalPrice}. It is now in Lily’s Inventory as Day 1 wraps up.`,
          true
        );
        return;
      }

      // Evening Nightclub Slot 2 & 3 area picks
      if (actionId.startsWith('club-area:') || actionId.startsWith('club-slot3:')) {
        const area = actionId.split(':')[1] as 'dancefloor' | 'bar' | 'vip';
        const subId = area === 'dancefloor' ? '7.3' : area === 'vip' ? '7.6' : '7.2';
        const npcId = area === 'dancefloor' ? 'roxy' : area === 'vip' ? 'the-agent' : 'silas';
        setActiveLocation({ locationId: 7, subLocationId: subId });
        setInteractingNpcId(npcId);
        setDay1Story((prev) => ({
          ...prev,
          evening: { ...prev.evening, clubArea: area },
          storyLog: [
            createStoryLogEntry(
              'evening',
              prev.slot,
              area === 'vip'
                ? 'Inside the VIP Lounge'
                : area === 'dancefloor'
                  ? 'On the Dance Floor'
                  : 'At the Nightclub Bar',
              area === 'vip'
                ? 'Velvet ropes part for you. Plush booths and quiet conversation fill the VIP Lounge as The Agent gestures you over.'
                : area === 'dancefloor'
                  ? 'Strobe lights cut across the packed floor. Roxy catches your rhythm with an impressed grin as the beat drops.'
                  : 'Neon reflects off rows of top-shelf bottles. Silas slides a glass down the bar, sizing up how you handle the nightlife crowd.',
              { speaker: area === 'vip' ? 'The Agent' : area === 'dancefloor' ? 'Roxy' : 'Silas' }
            ),
            ...prev.storyLog.slice(0, 19),
          ],
        }));
        return;
      }

      // Evening Bar spot picks
      if (actionId.startsWith('bar-spot:')) {
        const spot = actionId.slice('bar-spot:'.length) as
          | 'daliah'
          | 'damian'
          | 'both'
          | 'bar'
          | 'helena'
          | 'ramone';
        const subId = spot === 'helena' ? '6.4' : spot === 'ramone' ? '6.5' : '6.2';
        const npcId =
          spot === 'damian'
            ? 'damian'
            : spot === 'helena'
              ? 'helena'
              : spot === 'ramone'
                ? 'ramone'
                : 'daliah';
        setActiveLocation({ locationId: 6, subLocationId: subId });
        setInteractingNpcId(npcId);
        setDay1Story((prev) => ({
          ...prev,
          evening: { ...prev.evening, barSpot: spot },
          storyLog: [
            createStoryLogEntry(
              'evening',
              prev.slot,
              spot === 'helena'
                ? 'Bar Bathroom — Helena'
                : spot === 'ramone'
                  ? 'Bar Alley — Ramone'
                  : spot === 'both'
                    ? 'Talking with Daliah & Damian'
                    : spot === 'damian'
                      ? 'Talking with Damian'
                      : 'At the Bar Counter',
              spot === 'helena'
                ? 'Helena leans against the bathroom vanity checking her transit pass. She pauses when she sees you, lowering her voice to share a tip about the neighborhood.'
                : spot === 'ramone'
                  ? 'Out behind the back exit by the dumpster, Ramone sits on an upturned crate watching the alley traffic. "New face around here. Buy a moment of my time and I’ll tell you who owns which corner."'
                  : spot === 'both'
                    ? 'Daliah and Damian trade a quick glance and lean across the bar together, playfully testing how well you hold court.'
                    : spot === 'damian'
                      ? 'Damian wipes down the counter right in front of you, offering a smooth half-smile as he asks what brought you to Sins of the Flesh.'
                      : 'Daliah pours a crisp house drink and leans in over the music, eager to hear your story.',
              {
                speaker:
                  spot === 'helena'
                    ? 'Helena'
                    : spot === 'ramone'
                      ? 'Ramone'
                      : spot === 'damian'
                        ? 'Damian'
                        : spot === 'both'
                          ? 'Daliah & Damian'
                          : 'Daliah',
              }
            ),
            ...prev.storyLog.slice(0, 19),
          ],
        }));
        return;
      }

      // Evening Ashley Stream Slot 3 debrief & exact 4-way payout matrix
      if (actionId === 'ashley-stream-settle') {
        const basePot = 120;
        const wentWell = day1Story.evening.streamScore >= 1;
        const lilyStarred = day1Story.evening.streamRole === 'join';
        let payout = 0;
        let summary = '';

        if (wentWell && lilyStarred) {
          payout = Math.round(basePot * 0.75); // 75% ($90)
          summary = `The stream blew up with you in the spotlight! Ashley insists on giving you 75% ($${payout}) tonight—"After tonight we go 50/50, star!"`;
          handleAdjustNpcScore('ashley', 'familiarity', 6);
          handleAdjustNpcScore('ashley', 'trust', 6);
        } else if (wentWell && !lilyStarred) {
          payout = Math.round(basePot * 0.5); // 50% ($60)
          summary = `Ashley’s stream crushed its goal thanks to your off-camera support. She splits the night’s pot 50/50 and hands you $${payout}.`;
          handleAdjustNpcScore('ashley', 'trust', 6);
        } else if (!wentWell && lilyStarred) {
          if (day1Story.evening.streamFallout) {
            payout = basePot; // 100% ($120)
            summary = `Chat got brutal and the stream went sideways—but Ashley immediately shuts the laptop, hugs you tight, and insists you take 100% ($${payout}) of tonight’s donations to make up for the fallout.`;
          } else {
            payout = Math.round(basePot * 0.5);
            summary = `The stream stumbled a bit on camera, yet Ashley stays fiercely supportive—laughing off the awkward clips and handing you $${payout} for jumping in with her.`;
          }
          handleAdjustNpcScore('ashley', 'trust', 8);
        } else {
          payout = 0; // $0
          summary = `Donations were slow and the stream fizzled out early, leaving $0 in the pot. Ashley isn’t mad at all—she laughs it off and thanks you for hanging out anyway.`;
          handleAdjustNpcScore('ashley', 'familiarity', 4);
        }

        if (payout > 0) {
          handleAdjustBalance(payout, "Ashley's Live Stream Split");
        }
        completeDay1ToFreeRoam("Ashley's Stream Debrief", summary, false);
        return;
      }

      if (actionId === 'evening-walk-home' || actionId === 'evening-finish-day') {
        completeDay1ToFreeRoam(
          actionId === 'evening-walk-home' ? 'Walked Home Safely' : 'Day 1 Complete',
          'You return to Lily’s Residence after a whirlwind first day. Tomorrow—and the rest of the city—are completely yours to explore.',
          true
        );
      }
    },
    [
      wardrobe,
      finances.balance,
      day1Story.evening.boutiqueItemId,
      day1Story.evening.boutiqueDiscount,
      day1Story.evening.streamScore,
      day1Story.evening.streamRole,
      day1Story.evening.streamFallout,
      handleSelectSubLocation,
      applyStatusDeltas,
      appendDiaryEntry,
      spawnCoffeeCustomer,
      handleAdjustBalance,
      handleAdjustNpcScore,
      appendStoryBeat,
      completeDay1ToFreeRoam,
    ]
  );

  const handleUseScriptedFallback = useCallback(() => {
    if (!selectedStance || !selectedIntent) return;
    const npcName = interactingNpcId
      ? (INITIAL_NPCS.find((n) => n.id === interactingNpcId)?.name ?? null)
      : null;
    setStanceMatrixError(null);
    setStanceMatrixResult(
      buildDay1FallbackChoices(selectedStance, selectedIntent, day1Story, npcName)
    );
  }, [selectedStance, selectedIntent, interactingNpcId, day1Story]);

  const handleSubmitStanceMatrix = useCallback(async () => {
    if (!selectedStance || !selectedIntent) return;
    setStanceMatrixLoading(true);
    setStanceMatrixError(null);
    setStanceMatrixResult(null);

    try {
      const location = getLocationById(activeLocation.locationId);
      const subLocation = getSubLocationById(location, activeLocation.subLocationId);
      const stage = TIME_STAGES[clock.stageIndex] ?? TIME_STAGES[1];
      const weatherDef = getWeatherEventById(weather.eventId);
      const npc = interactingNpcId
        ? (INITIAL_NPCS.find((n) => n.id === interactingNpcId) ?? null)
        : null;
      const archetypeDef = getArchetypeById(day1Story.archetype);

      const wornNames = Object.values(wardrobe.equipped)
        .map((id) => getClothingItemById(id)?.name)
        .filter((name): name is string => Boolean(name));

      const outfitSummary = [
        wornNames.length > 0 ? `Wearing: ${wornNames.join(', ')}` : 'Wearing: Minimal',
        `Thermal: ${outfitEvaluation.thermalLabel}`,
        `Exposure: ${outfitEvaluation.effectiveExposure}%`,
        outfitEvaluation.warnings.length > 0
          ? `Alerts: ${outfitEvaluation.warnings.map((w) => w.label).join(', ')}`
          : null,
      ]
        .filter(Boolean)
        .join(' | ');

      const statsSummary = [2, 3, 4, 5, 6, 7, 8]
        .map((id) => {
          const bar = effectiveStatusBars[id];
          return bar ? `${bar.label} ${bar.value}/${bar.max}` : null;
        })
        .filter(Boolean)
        .join(', ');

      const sceneContext: StanceMatrixSceneContext = {
        day: clock.day,
        stageName: stage.name,
        locationName: location.name,
        subLocationName: subLocation.name,
        weatherName: weatherDef.name,
        ambientTemp: currentLocationTemp,
        outfitSummary,
        statsSummary,
        nsfwEnabled: settings.nsfwEnabled,
        archetypeLabel: archetypeDef?.label,
        storyDirective: contextualPanel?.storyDirective,
        npc: npc
          ? {
              name: npc.name,
              role: npc.role,
              group: npc.group,
              subgroup: npc.subgroup,
              scores: npcScores[npc.id] ?? npc.scores,
            }
          : null,
      };

      if (settings.aiProvider === 'local') {
        const stanceDef = getStanceById(selectedStance);
        const intentDef = getIntentById(selectedIntent);
        if (!stanceDef || !intentDef) {
          throw new Error('Select both a Stance and an Intent before submitting.');
        }

        const localResult = await generateStanceChoicesLocal({
          endpoint: settings.localEndpoint,
          model: settings.localModel,
          stance: stanceDef,
          intent: intentDef,
          context: sceneContext,
        });

        setStanceMatrixResult(localResult);
        return;
      }

      const response = await fetch('/api/stance-matrix/choices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stanceId: selectedStance,
          intentId: selectedIntent,
          model: settings.aiModel,
          context: sceneContext,
        }),
      });

      const contentType = response.headers.get('content-type') ?? '';
      if (!contentType.includes('application/json')) {
        throw new Error(
          'No Gemini backend server detected on this host (such as GitHub Pages). Open AI Settings and switch to Local Server, or use Scripted Choices below.'
        );
      }

      const data = (await response.json()) as Partial<StanceMatrixResult> & {
        error?: string;
      };

      if (!response.ok || !Array.isArray(data.options)) {
        throw new Error(
          data.error || `Request failed with status ${response.status}.`
        );
      }

      setStanceMatrixResult({
        stanceId: selectedStance,
        intentId: selectedIntent,
        npcPreferenceNote: data.npcPreferenceNote ?? '',
        options: data.options,
      });
    } catch (err) {
      setStanceMatrixError(
        err instanceof Error ? err.message : 'Unable to fetch AI options.'
      );
    } finally {
      setStanceMatrixLoading(false);
    }
  }, [
    selectedStance,
    selectedIntent,
    settings.aiProvider,
    settings.aiModel,
    settings.localEndpoint,
    settings.localModel,
    settings.nsfwEnabled,
    activeLocation.locationId,
    activeLocation.subLocationId,
    clock.day,
    clock.stageIndex,
    weather.eventId,
    interactingNpcId,
    day1Story.archetype,
    contextualPanel?.storyDirective,
    wardrobe.equipped,
    outfitEvaluation,
    effectiveStatusBars,
    currentLocationTemp,
    npcScores,
  ]);

  const handleChooseStanceOption = useCallback(
    (option: StanceMatrixChoice) => {
      const stanceDef = getStanceById(selectedStance);
      const intentDef = getIntentById(selectedIntent);
      const pairLabel = `${stanceDef?.label ?? 'STANCE'} × ${intentDef?.label ?? 'INTENT'}`;

      // Resolve active NPC (explicitly selected, or the Day 1 scene partner)
      const fallbackDay1NpcId: string | null = day1Story.active
        ? day1Story.segment === 'dawn'
          ? day1Story.slot === 1
            ? day1Story.dawn.firstAnchor
            : day1Story.slot === 2
              ? day1Story.dawn.firstAnchor === 'mitch'
                ? 'ashley'
                : 'mitch'
              : day1Story.slot === 3
                ? 'veronica'
                : null
          : day1Story.segment === 'day'
            ? day1Story.slot === 2
              ? 'jax'
              : day1Story.dayShift.activeCustomerId
            : day1Story.segment === 'evening'
              ? day1Story.evening.venue === 'boutique'
                ? 'tiffany'
                : day1Story.evening.venue === 'nightclub' && day1Story.slot === 1
                  ? 'alistair'
                  : day1Story.evening.venue === 'mitch'
                    ? 'mitch'
                    : day1Story.evening.venue === 'ashley'
                      ? 'ashley'
                      : null
              : null
        : null;

      const resolvedNpcId = interactingNpcId ?? fallbackDay1NpcId;
      const targetNpc = resolvedNpcId
        ? (INITIAL_NPCS.find((n) => n.id === resolvedNpcId) ?? null)
        : null;

      // Compute & apply core stat deltas (Cells 2-8) and NPC relationship deltas
      const effects = computeStanceChoiceEffects(
        selectedStance,
        selectedIntent,
        option,
        targetNpc?.name ?? null
      );

      if (Object.keys(effects.statDeltas).length > 0) {
        applyStatusDeltas(effects.statDeltas);
      }

      if (targetNpc) {
        (Object.entries(effects.npcDeltas) as Array<[RelationalScoreKey, number | undefined]>).forEach(
          ([scoreKey, delta]) => {
            if (typeof delta === 'number' && delta !== 0) {
              handleAdjustNpcScore(targetNpc.id, scoreKey, delta);
            }
          }
        );
      }

      setLatestActionBeat({
        id: `beat-${Date.now()}`,
        pairLabel,
        text: option.text,
        targetName: targetNpc?.name,
        statFocus: option.statFocus,
        effectSummary: effects.effectSummary || undefined,
        effectTone: effects.tone,
      });

      const effectSuffix = effects.effectSummary ? ` (${effects.effectSummary})` : '';
      appendDiaryEntry(
        targetNpc ? 'interaction' : 'note',
        targetNpc
          ? `[${pairLabel}] To ${targetNpc.name}: "${option.text}"${effectSuffix}`
          : `[${pairLabel}] ${option.text}${effectSuffix}`,
        targetNpc ? { npcId: targetNpc.id } : undefined
      );

      // Resolve Day 1 Guided Path progression when active
      if (day1Story.active) {
        // DAWN SEGMENT
        if (day1Story.segment === 'dawn') {
          if (day1Story.slot === 1 && day1Story.dawn.firstAnchor) {
            const first = day1Story.dawn.firstAnchor;
            const second = first === 'mitch' ? 'ashley' : 'mitch';
            setClock({ day: 1, stageIndex: getSegmentClockStageIndex('dawn', 2) });
            setInteractingNpcId(null);
            setDay1Story((prev) => ({
              ...prev,
              slot: 2,
              dawn: { ...prev.dawn, firstAnchorDone: true },
              storyLog: [
                createStoryLogEntry(
                  'dawn',
                  1,
                  first === 'mitch' ? 'Mitch’s Advice Logged' : 'Ashley’s Style Boost Logged',
                  first === 'mitch'
                    ? `Mitch nods at your response. "Good head on your shoulders. Go see Ashley (#3) before work—she’ll want to see you."`
                    : `Ashley grins and snaps a quick mental picture. "You’re a natural! Swing by Mitch’s (#2) next so he doesn’t worry all morning."`,
                  {
                    speaker: first === 'mitch' ? 'Mitch' : 'Ashley',
                    outcome: `Next: Open Map -> ${second === 'ashley' ? "Ashley's Residence (#3)" : "Mitch's Residence (#2)"}`,
                    tone: 'success',
                  }
                ),
                ...prev.storyLog.slice(0, 19),
              ],
            }));
          } else if (day1Story.slot === 2) {
            const second = day1Story.dawn.firstAnchor === 'mitch' ? 'ashley' : 'mitch';
            setClock({ day: 1, stageIndex: getSegmentClockStageIndex('dawn', 3) });
            setInteractingNpcId(null);
            setDay1Story((prev) => ({
              ...prev,
              slot: 3,
              dawn: { ...prev.dawn, secondAnchorDone: true },
              storyLog: [
                createStoryLogEntry(
                  'dawn',
                  2,
                  'Ready for Your First Job',
                  'With both perspectives ringing in your ears, it’s time to earn your own money. Open the Map and select Sleepy Sandra’s Coffee Shop (#4) to meet Veronica.',
                  {
                    speaker: second === 'ashley' ? 'Ashley' : 'Mitch',
                    outcome: "Next: Open Map -> Sleepy Sandra's Coffee Shop (#4)",
                    tone: 'success',
                  }
                ),
                ...prev.storyLog.slice(0, 19),
              ],
            }));
          } else if (day1Story.slot === 3 && !day1Story.dawn.hiredByVeronica) {
            setWardrobe((prev) => grantWardrobeItemToInventory(prev, COFFEE_UNIFORM_ITEM_ID));
            setDay1Story((prev) => ({
              ...prev,
              dawn: { ...prev.dawn, hiredByVeronica: true },
              storyLog: [
                createStoryLogEntry(
                  'dawn',
                  3,
                  'Hired at Sleepy Sandra’s!',
                  'Veronica stamps your onboarding sheet and slides a crisp navy Barista Apron across her desk. "You’re hired. Counter orders run on quick reading and skill checks—throw your apron on and hit the register."',
                  {
                    speaker: 'Veronica',
                    outcome: "Received: Sleepy Sandra's Barista Apron · Put on work attire to clock in",
                    tone: 'success',
                  }
                ),
                ...prev.storyLog.slice(0, 19),
              ],
            }));
            appendDiaryEntry('note', "Hired by Veronica at Sleepy Sandra's Coffee Shop.");
          }
        }

        // DAY SEGMENT (COFFEE SHOP SHIFT)
        else if (day1Story.segment === 'day') {
          if (day1Story.slot === 1 || day1Story.slot === 3) {
            const isRush = day1Story.slot === 3;
            const checkCell = day1Story.dayShift.activeCheckStat ?? 2;
            const check = resolveDay1SkillCheck(
              effectiveStatusBars,
              checkCell,
              option.alignment,
              isRush ? 2 : 0
            );
            if (isRush) {
              applyStatusDeltas({ 6: -3 }); // Heightened afternoon rush Vitality strain
            }
            if (day1Story.dayShift.activeCustomerId) {
              // Skill-check bonus/penalty on top of base stance interaction deltas
              if (check.passed) {
                handleAdjustNpcScore(day1Story.dayShift.activeCustomerId, 'familiarity', 2);
                handleAdjustNpcScore(day1Story.dayShift.activeCustomerId, 'trust', 2);
              } else {
                handleAdjustNpcScore(day1Story.dayShift.activeCustomerId, 'trust', -2);
              }
            }

            const nextMorningPasses =
              day1Story.dayShift.morningPasses + (!isRush && check.passed ? 1 : 0);
            const nextRushPasses =
              day1Story.dayShift.rushPasses + (isRush && check.passed ? 1 : 0);

            if (day1Story.dayShift.customerIndex < 2) {
              const nextIndex = day1Story.dayShift.customerIndex + 1;
              const nextCust = pickNextCoffeeCustomer(day1Story.dayShift.seenCustomerIds);
              const nextPrompt = isRush ? nextCust.rushPrompt : nextCust.morningPrompt;
              setInteractingNpcId(nextCust.npcId);
              setDay1Story((prev) => ({
                ...prev,
                dayShift: {
                  ...prev.dayShift,
                  customerIndex: nextIndex,
                  seenCustomerIds: [...prev.dayShift.seenCustomerIds, nextCust.npcId],
                  activeCustomerId: nextCust.npcId,
                  activePrompt: nextPrompt,
                  activeCheckStat: nextCust.checkStat,
                  morningPasses: nextMorningPasses,
                  rushPasses: nextRushPasses,
                },
                storyLog: [
                  createStoryLogEntry(
                    'day',
                    prev.slot,
                    isRush
                      ? `Afternoon Rush ${nextIndex + 1}/3 · ${nextCust.name}`
                      : `Counter Order ${nextIndex + 1}/3 · ${nextCust.name}`,
                    `${check.summary} with ${targetNpc?.name ?? 'customer'}! Next up: ${nextPrompt}`,
                    {
                      speaker: nextCust.name,
                      outcome: `Skill Check: ${nextCust.checkStatLabel}${isRush ? ' (High Stress)' : ''}`,
                      tone: check.passed ? 'success' : 'warning',
                    }
                  ),
                  ...prev.storyLog.slice(0, 19),
                ],
              }));
            } else if (!isRush) {
              // Finished Day Slot 1 -> Move to Day Slot 2 (Basement with Jax)
              setClock({ day: 1, stageIndex: getSegmentClockStageIndex('day', 2) });
              setInteractingNpcId(null);
              setDay1Story((prev) => ({
                ...prev,
                slot: 2,
                dayShift: {
                  ...prev.dayShift,
                  customerIndex: 0,
                  activeCustomerId: null,
                  activePrompt: null,
                  activeCheckStat: null,
                  morningPasses: nextMorningPasses,
                },
                storyLog: [
                  createStoryLogEntry(
                    'day',
                    1,
                    'Morning Counter Complete',
                    `${check.summary}. The morning queue finally thins out—Veronica motions toward the basement stairs to help Jax with bean inventory.`,
                    {
                      speaker: 'Veronica',
                      outcome: `Morning checks passed: ${nextMorningPasses}/3 · Next: Coffee Basement (4.4)`,
                      tone: 'success',
                    }
                  ),
                  ...prev.storyLog.slice(0, 19),
                ],
              }));
            } else {
              // Finished Day Slot 3 (Afternoon Rush) -> Guaranteed shift paycheck + tips -> Evening Slot 1
              const totalPasses = nextMorningPasses + nextRushPasses;
              const basePay = 85;
              const tipBonus = totalPasses * 5;
              const totalPay = basePay + tipBonus;
              handleAdjustBalance(totalPay, "Sleepy Sandra's Day 1 Shift Pay + Tips");
              setClock({ day: 1, stageIndex: getSegmentClockStageIndex('evening', 1) });
              setInteractingNpcId(null);
              setDay1Story((prev) => ({
                ...prev,
                segment: 'evening',
                slot: 1,
                dayShift: {
                  ...prev.dayShift,
                  customerIndex: 3,
                  activeCustomerId: null,
                  activePrompt: null,
                  activeCheckStat: null,
                  rushPasses: nextRushPasses,
                  paidOut: true,
                },
                storyLog: [
                  createStoryLogEntry(
                    'evening',
                    1,
                    'Shift Complete — Payday!',
                    `${check.summary}. The afternoon rush finally breaks and Veronica counts out your full shift envelope ($${basePay} base${tipBonus > 0 ? ` + $${tipBonus} tips` : ''}). The evening is yours—open the Map to pick 1 of 5 Evening destinations!`,
                    {
                      speaker: 'Veronica',
                      outcome: `Earned $${totalPay} · Pick Evening Venue: Boutique, Nightclub, Bar, Mitch, or Ashley`,
                      tone: 'success',
                    }
                  ),
                  ...prev.storyLog.slice(0, 19),
                ],
              }));
            }
          } else if (day1Story.slot === 2) {
            // Day Slot 2 (Basement with Jax) -> Advance to Day Slot 3 (Afternoon Rush)
            handleAdjustNpcScore('jax', 'familiarity', 2); // Extra basement shift teamwork bonus
            setClock({ day: 1, stageIndex: getSegmentClockStageIndex('day', 3) });
            setInteractingNpcId(null);
            setDay1Story((prev) => ({
              ...prev,
              slot: 3,
              dayShift: {
                ...prev.dayShift,
                customerIndex: 0,
                activeCustomerId: null,
                activePrompt: null,
                activeCheckStat: null,
                jaxDone: true,
              },
              storyLog: [
                createStoryLogEntry(
                  'day',
                  2,
                  'Basement Shift Wrapped',
                  'Jax fist-bumps you as the upstairs door chime rings nonstop. "Sounds like the afternoon rush just hit—good luck up there, Lily!" Return to Coffee Cashier (4.1).',
                  {
                    speaker: 'Jax',
                    outcome: 'Next: Coffee Cashier (4.1) — 3 Afternoon Rush Customers',
                    tone: 'warning',
                  }
                ),
                ...prev.storyLog.slice(0, 19),
              ],
            }));
          }
        }

        // EVENING SEGMENT (5 BRANCHING VENUES)
        else if (day1Story.segment === 'evening' && day1Story.evening.venue) {
          const venue = day1Story.evening.venue;

          // 1. BOUTIQUE
          if (venue === 'boutique') {
            if (day1Story.slot === 1) {
              setClock({ day: 1, stageIndex: getSegmentClockStageIndex('evening', 2) });
              setDay1Story((prev) => ({
                ...prev,
                slot: 2,
                evening: { ...prev.evening, slot1Done: true },
                storyLog: [
                  createStoryLogEntry(
                    'evening',
                    2,
                    'Tiffany’s Social Status Lesson',
                    'Tiffany gestures gracefully toward the curated racks. "Good instincts. Higher-tier pieces open doors at clubs and VIP rooms—take a look around and bring your favorite piece to the register."',
                    { speaker: 'Tiffany', outcome: 'Pick a featured piece or window-shop', tone: 'success' }
                  ),
                  ...prev.storyLog.slice(0, 19),
                ],
              }));
            } else if (day1Story.slot === 3) {
              const checkCell = option.statFocus.toUpperCase().includes('WIT') ? 3 : 2;
              const check = resolveDay1SkillCheck(effectiveStatusBars, checkCell, option.alignment, 0);
              const discount = check.passed ? 0.25 : option.alignment === 'penalty' ? 0.05 : 0.1;
              setDay1Story((prev) => ({
                ...prev,
                evening: { ...prev.evening, boutiqueDiscount: discount },
                storyLog: [
                  createStoryLogEntry(
                    'evening',
                    3,
                    check.passed ? 'Sharp Negotiation!' : 'Polite Counter-Offer',
                    check.passed
                      ? `Tiffany laughs with genuine admiration. "Alright, you drive a sharp bargain—I’ll knock 25% off for your first visit."`
                      : `Tiffany tilts her head with a practiced smile. "I can’t go that low, darling, but I’ll give you ${Math.round(discount * 100)}% off as a welcome gesture."`,
                    {
                      speaker: 'Tiffany',
                      outcome: `${check.summary} · ${Math.round(discount * 100)}% Discount Offered`,
                      tone: check.passed ? 'success' : 'neutral',
                    }
                  ),
                  ...prev.storyLog.slice(0, 19),
                ],
              }));
            }
          }

          // 2. NIGHTCLUB
          else if (venue === 'nightclub') {
            if (day1Story.slot === 1) {
              const graceVal = effectiveStatusBars[4]?.value ?? 10;
              const confVal = effectiveStatusBars[2]?.value ?? 10;
              const checkCell = graceVal >= confVal ? 4 : 2;
              const check = resolveDay1SkillCheck(effectiveStatusBars, checkCell, option.alignment, 1);

              if (check.passed) {
                setClock({ day: 1, stageIndex: getSegmentClockStageIndex('evening', 2) });
                setInteractingNpcId(null);
                setDay1Story((prev) => ({
                  ...prev,
                  slot: 2,
                  evening: {
                    ...prev.evening,
                    bouncerResolved: true,
                    clubArea: null,
                    slot1Done: true,
                  },
                  storyLog: [
                    createStoryLogEntry(
                      'evening',
                      2,
                      'Past the Velvet Rope!',
                      'Alistair gives a brief, approving nod and unhooks the velvet rope. "Enjoy your night." The pulse of Shut Up & Dance washes over you—choose the Dance Floor or the Club Bar.',
                      { speaker: 'Alistair', outcome: check.summary, tone: 'success' }
                    ),
                    ...prev.storyLog.slice(0, 19),
                  ],
                }));
              } else {
                // Failed Bouncer Check -> Pick one of the other 4 Evening venues arriving at Slot 2!
                setClock({ day: 1, stageIndex: getSegmentClockStageIndex('evening', 2) });
                setInteractingNpcId(null);
                setDay1Story((prev) => ({
                  ...prev,
                  slot: 2,
                  evening: {
                    ...prev.evening,
                    venue: null,
                    cameFromFailedClub: true,
                    bouncerResolved: true,
                    slot1Done: true,
                  },
                  storyLog: [
                    createStoryLogEntry(
                      'evening',
                      2,
                      'Turned Away at the Door',
                      'Alistair doesn’t budge. "Not tonight—tight list." You step back onto the neon sidewalk with your pride bruised, but the evening isn’t over. Open the Map to head to the Boutique, Bar, Mitch’s, or Ashley’s for Slot 2.',
                      {
                        speaker: 'Alistair',
                        outcome: `${check.summary} · Choose 1 of the other 4 Evening venues`,
                        tone: 'warning',
                      }
                    ),
                    ...prev.storyLog.slice(0, 19),
                  ],
                }));
              }
            } else if (day1Story.slot === 2) {
              const check = resolveDay1SkillCheck(effectiveStatusBars, 4, option.alignment, 0);
              const unlockedVip = check.passed;
              if (targetNpc) {
                handleAdjustNpcScore(targetNpc.id, 'attraction', check.passed ? 3 : 1);
              }
              setClock({ day: 1, stageIndex: getSegmentClockStageIndex('evening', 3) });
              setInteractingNpcId(null);
              setDay1Story((prev) => ({
                ...prev,
                slot: 3,
                evening: {
                  ...prev.evening,
                  vipUnlocked: prev.evening.vipUnlocked || unlockedVip,
                  clubArea: null,
                  slot2Done: true,
                },
                storyLog: [
                  createStoryLogEntry(
                    'evening',
                    3,
                    unlockedVip ? 'VIP Lounge Pass Earned!' : 'Holding Your Own in the Club',
                    unlockedVip
                      ? 'Your presence catches the eye of the club regulars—a black wristband slides into your palm, unlocking the VIP Lounge (7.6) for your final slot!'
                      : 'You settle into the rhythm of the crowd and trade sharp banter over the music. Decide where to spend your final late-night slot—or walk home.',
                    {
                      speaker: targetNpc?.name ?? 'Nightclub',
                      outcome: unlockedVip ? `${check.summary} · VIP Unlocked!` : check.summary,
                      tone: unlockedVip ? 'success' : 'neutral',
                    }
                  ),
                  ...prev.storyLog.slice(0, 19),
                ],
              }));
            } else {
              completeDay1ToFreeRoam(
                'Nightclub Finale Complete',
                `You wrap up an electric first night at Shut Up & Dance${day1Story.evening.clubArea === 'vip' ? ' inside the VIP Lounge' : ''} and head home with the city wide open tomorrow.`,
                true
              );
            }
          }

          // 3. BAR
          else if (venue === 'bar') {
            if (day1Story.evening.barSpot === 'both' && targetNpc?.id !== 'damian') {
              handleAdjustNpcScore('damian', 'familiarity', 3);
            }

            if (day1Story.slot === 1) {
              setClock({ day: 1, stageIndex: getSegmentClockStageIndex('evening', 2) });
              setInteractingNpcId(null);
              setDay1Story((prev) => ({
                ...prev,
                slot: 2,
                evening: { ...prev.evening, barSpot: null, slot1Done: true },
                storyLog: [
                  createStoryLogEntry(
                    'evening',
                    2,
                    'Sins of the Flesh Opens Up',
                    'Word travels fast inside a neighborhood bar. You can stay at the Bar Counter, duck into the Bar Bathroom (6.4) to catch Helena, or step into the Bar Alley (6.5) to speak with Ramone.',
                    { speaker: targetNpc?.name ?? 'Bar', outcome: 'Pick your Slot 2 Bar spot', tone: 'success' }
                  ),
                  ...prev.storyLog.slice(0, 19),
                ],
              }));
            } else if (day1Story.slot === 2) {
              setClock({ day: 1, stageIndex: getSegmentClockStageIndex('evening', 3) });
              setInteractingNpcId(null);
              setDay1Story((prev) => ({
                ...prev,
                slot: 3,
                evening: { ...prev.evening, barSpot: null, slot2Done: true },
                storyLog: [
                  createStoryLogEntry(
                    'evening',
                    3,
                    'Last Call Approaches',
                    'The neon sign flickers softly outside as the night deepens. Choose one final conversation inside Sins of the Flesh—or walk home safely.',
                    { speaker: targetNpc?.name ?? 'Bar', outcome: 'Pick your Slot 3 spot or Walk Home', tone: 'neutral' }
                  ),
                  ...prev.storyLog.slice(0, 19),
                ],
              }));
            } else {
              completeDay1ToFreeRoam(
                'Sins of the Flesh Night Complete',
                'You wrap up your late-night conversations at Sins of the Flesh and head back to Lily’s Residence.',
                true
              );
            }
          }

          // 4. MITCH'S HOUSE
          else if (venue === 'mitch') {

            if (day1Story.slot === 1) {
              setClock({ day: 1, stageIndex: getSegmentClockStageIndex('evening', 2) });
              setDay1Story((prev) => ({
                ...prev,
                slot: 2,
                evening: { ...prev.evening, slot1Done: true },
                storyLog: [
                  createStoryLogEntry(
                    'evening',
                    2,
                    'Dinner at the Table',
                    'Mitch plates two steaming bowls and slides one across to you. Between bites, he gives you his honest take on how you handled today—protective, grounded, and genuinely proud of your grit.',
                    { speaker: 'Mitch', outcome: 'Respond to Mitch’s perspective', tone: 'success' }
                  ),
                  ...prev.storyLog.slice(0, 19),
                ],
              }));
            } else if (day1Story.slot === 2) {
              setClock({ day: 1, stageIndex: getSegmentClockStageIndex('evening', 3) });
              setDay1Story((prev) => ({
                ...prev,
                slot: 3,
                evening: { ...prev.evening, slot2Done: true },
                storyLog: [
                  createStoryLogEntry(
                    'evening',
                    3,
                    'Mitch Packs a Fridge Meal',
                    'Before you leave, Mitch pulls out a glass meal container. "I cooked extra so you have something solid in your fridge tomorrow." Pick your Intent (Cell 17) to decide which stat tomorrow’s meal boosts!',
                    { speaker: 'Mitch', outcome: 'Intent in Cell 17 chooses your Day 2 Meal Stat Boost', tone: 'success' }
                  ),
                  ...prev.storyLog.slice(0, 19),
                ],
              }));
            } else {
              const mealIntent: IntentId = selectedIntent ?? 'engage';
              const meal = FRIDGE_MEAL_BY_INTENT[mealIntent];
              setDay1Story((prev) => ({ ...prev, fridgeMealStat: meal.label }));
              completeDay1ToFreeRoam(
                'Take-Home Meal Saved in Fridge',
                `Mitch hands you ${meal.label} (${meal.note}) and walks you to the door. Your Day 2 boost is tucked safely in the fridge!`,
                true
              );
            }
          }

          // 5. ASHLEY'S HOUSE (STREAM EVENT)
          else if (venue === 'ashley') {
            if (day1Story.slot === 1) {
              const chosenIntent: IntentId = selectedIntent ?? 'engage';
              const joinIntents: IntentId[] = ['engage', 'demand', 'reveal', 'mock'];
              const role: 'join' | 'watch' = joinIntents.includes(chosenIntent) ? 'join' : 'watch';
              const delta = option.alignment === 'bonus' ? 1 : option.alignment === 'penalty' ? -1 : 0;
              setClock({ day: 1, stageIndex: getSegmentClockStageIndex('evening', 2) });
              setDay1Story((prev) => ({
                ...prev,
                slot: 2,
                evening: {
                  ...prev.evening,
                  streamRole: role,
                  streamScore: prev.evening.streamScore + delta,
                  slot1Done: true,
                },
                storyLog: [
                  createStoryLogEntry(
                    'evening',
                    2,
                    role === 'join' ? 'Live On Camera with Ashley!' : 'Supporting From Off-Camera',
                    role === 'join'
                      ? 'Ashley hits GO LIVE and pulls you right into the glowing ring light—chat explodes with questions about the mystery guest! Keep the momentum rolling.'
                      : 'You slide smoothly out of frame as the ON AIR light blinks red, ready to feed Ashley cues and keep her stream running smooth from the sidelines.',
                    {
                      speaker: 'Ashley',
                      outcome: role === 'join' ? 'Role: Co-Starring On Camera' : 'Role: Sideline Support',
                      tone: 'success',
                    }
                  ),
                  ...prev.storyLog.slice(0, 19),
                ],
              }));
            } else if (day1Story.slot === 2) {
              const isJoin =
                day1Story.evening.streamRole === 'join' && !day1Story.evening.cameFromFailedClub;
              const check = resolveDay1SkillCheck(
                effectiveStatusBars,
                isJoin ? 2 : 3,
                option.alignment,
                0
              );
              const scoreDelta =
                (check.passed ? 2 : -2) +
                (option.alignment === 'bonus' ? 1 : option.alignment === 'penalty' ? -1 : 0);
              const nextScore = day1Story.evening.streamScore + scoreDelta;
              const majorFallout =
                isJoin && !check.passed && (option.alignment === 'penalty' || nextScore <= -2);

              setClock({ day: 1, stageIndex: getSegmentClockStageIndex('evening', 3) });
              setActiveLocation({ locationId: 3, subLocationId: '3.2' });
              setInteractingNpcId('ashley');
              setDay1Story((prev) => ({
                ...prev,
                slot: 3,
                evening: {
                  ...prev.evening,
                  streamScore: nextScore,
                  streamFallout: majorFallout,
                  slot2Done: true,
                },
                storyLog: [
                  createStoryLogEntry(
                    'evening',
                    3,
                    'Stream Wrapped — Bedroom Debrief',
                    check.passed
                      ? 'The viewer count spikes right as Ashley closes out the stream! She kills the ring light and pulls you into her bedroom (3.2) to count up the night’s split.'
                      : majorFallout
                        ? 'A tense chat spiral forces Ashley to cut the feed early. She exhales, shuts the camera down, and leads you quietly into her bedroom (3.2) to check in on you.'
                        : 'The broadcast wraps up a little quieter than Ashley hoped. She stretches, shuts off the studio mic, and invites you into her bedroom (3.2) to debrief.',
                    {
                      speaker: 'Ashley',
                      outcome: `${check.summary} · Collect your split in Cell 16`,
                      tone: check.passed ? 'success' : 'warning',
                    }
                  ),
                  ...prev.storyLog.slice(0, 19),
                ],
              }));
            }
          }
        }
      }

      setSelectedStance(null);
      setSelectedIntent(null);
      setStanceMatrixResult(null);
      setStanceMatrixError(null);
    },
    [
      selectedStance,
      selectedIntent,
      interactingNpcId,
      day1Story,
      effectiveStatusBars,
      appendDiaryEntry,
      handleAdjustNpcScore,
      applyStatusDeltas,
      handleAdjustBalance,
      completeDay1ToFreeRoam,
    ]
  );

  return (
    <div className="relative min-h-dvh w-full overflow-x-hidden">
      {/* Persistent Glitter Atmosphere Overlay */}
      <div className="glitter-bg pointer-events-none fixed inset-0 z-0" aria-hidden="true" />

      {activeScreen === 'title' ? (
        <TitleScreen
          canContinue={canContinue}
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onNewGame={handleNewGame}
          onContinueGame={handleContinueGame}
          onOpenLoadGame={() => setActiveModal('load-game')}
          onOpenInfo={handleOpenInfo}
        />
      ) : (
        <GameGrid
          day={clock.day}
          stageIndex={clock.stageIndex}
          statusBars={effectiveStatusBars}
          activeLocation={activeLocation}
          weather={weather}
          wardrobe={wardrobe}
          outfitEvaluation={outfitEvaluation}
          diaryEntries={diaryEntries}
          interactingNpcId={interactingNpcId}
          selectedStance={selectedStance}
          selectedIntent={selectedIntent}
          stanceMatrixLoading={stanceMatrixLoading}
          stanceMatrixError={stanceMatrixError}
          stanceMatrixResult={stanceMatrixResult}
          day1Story={day1Story}
          navigationGuide={navigationGuide}
          contextualPanel={contextualPanel}
          latestActionBeat={latestActionBeat}
          isLocationIndoor={locationClimate.indoor}
          sceneImageUrl={sceneImageUrl}
          finances={finances}
          devMode={settings.devMode}
          cheatMode={settings.cheatMode}
          onAdvanceTime={handleAdvanceTime}
          onAdjustStatus={handleAdjustStatus}
          onEquipClothing={handleEquipClothing}
          onUnequipClothingSlot={handleUnequipClothingSlot}
          onCheatAddAllToInventory={handleCheatAddAllToInventory}
          onReturnAllInventoryToCloset={handleReturnAllInventoryToCloset}
          onStartNpcInteraction={handleStartNpcInteraction}
          onEndNpcInteraction={handleEndNpcInteraction}
          onSelectStance={handleSelectStance}
          onSelectIntent={handleSelectIntent}
          onSubmitStanceMatrix={handleSubmitStanceMatrix}
          onUseScriptedFallback={handleUseScriptedFallback}
          onContextualAction={handleDay1ContextualAction}
          onChooseStanceOption={handleChooseStanceOption}
          onResetStanceMatrix={handleResetStanceMatrix}
          onOpenModal={handleOpenModal}
          onInspectNpc={handleInspectNpc}
        />
      )}

      <GameModals
        activeModal={activeModal}
        infoContent={infoModalContent}
        settings={settings}
        stageIndex={clock.stageIndex}
        activeLocation={activeLocation}
        weather={weather}
        currentLocationTemp={currentLocationTemp}
        isCurrentLocationIndoor={locationClimate.indoor}
        finances={finances}
        wardrobe={wardrobe}
        outfitEvaluation={outfitEvaluation}
        npcScores={npcScores}
        selectedNpcId={selectedNpcId}
        saveSlots={saveSlots}
        navigationGuide={navigationGuide}
        onUpdateSettings={handleUpdateSettings}
        onSelectLocation={handleSelectLocation}
        onSelectSubLocation={handleSelectSubLocation}
        onAdjustBalance={handleAdjustBalance}
        onAdjustNpcScore={handleAdjustNpcScore}
        onRerollWeather={handleRerollWeather}
        onEquipClothing={handleEquipClothing}
        onUnequipClothingSlot={handleUnequipClothingSlot}
        onMoveClosetToInventory={handleMoveClosetToInventory}
        onMoveInventoryToCloset={handleMoveInventoryToCloset}
        onApplyOutfitPreset={handleApplyOutfitPreset}
        onSaveOutfitPreset={handleSaveOutfitPreset}
        onDeleteOutfitPreset={handleDeleteOutfitPreset}
        onCheatAddAllToInventory={handleCheatAddAllToInventory}
        onReturnAllInventoryToCloset={handleReturnAllInventoryToCloset}
        onSaveSlot={handleSaveSlot}
        onLoadSlot={handleLoadSlot}
        onDeleteSlot={handleDeleteSlot}
        onOpenModal={handleOpenModal}
        onInspectNpc={handleInspectNpc}
        onReturnToTitle={handleReturnToTitle}
        onClose={handleCloseModal}
      />
    </div>
  );
}
