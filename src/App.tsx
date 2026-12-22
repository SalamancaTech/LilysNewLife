import { useCallback, useEffect, useMemo, useState } from 'react';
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
  deleteOutfitPreset,
  equipClothingItem,
  getClothingItemById,
  moveClosetItemToInventory,
  moveInventoryItemToCloset,
  normalizeWardrobeState,
  returnAllInventoryToCloset,
  saveOutfitPreset,
  unequipClothingSlot,
} from './data/wardrobe';
import { getIntentById, getStanceById } from './data/stanceMatrix';
import type {
  ActiveLocationState,
  ActiveScreen,
  ActiveWeatherState,
  ClothingCategory,
  DiaryEntry,
  DiaryEntryCategory,
  FinanceState,
  GameModalId,
  GameSaveSnapshot,
  GameSettings,
  InfoModalContent,
  IntentId,
  OutfitPreset,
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
  npcId?: string
): DiaryEntry {
  const stage = TIME_STAGES[stageIndex] ?? TIME_STAGES[1];
  return {
    id: `diary-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    day,
    stageName: stage.name,
    category,
    text,
    ...(npcId ? { npcId } : {}),
  };
}

function createMorningDiaryEntry(weatherState: ActiveWeatherState): DiaryEntry {
  const weatherDef = getWeatherEventById(weatherState.eventId);
  return createDiaryEntry(
    weatherState.day,
    1,
    'morning',
    `Woke up to ${weatherDef.name}. ${weatherDef.moodSummary}`
  );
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
    ]
  );

  const appendDiaryEntry = useCallback(
    (
      category: DiaryEntryCategory,
      text: string,
      opts?: { day?: number; stageIndex?: number; npcId?: string }
    ) => {
      const entry = createDiaryEntry(
        opts?.day ?? clock.day,
        opts?.stageIndex ?? clock.stageIndex,
        category,
        text,
        opts?.npcId
      );
      setDiaryEntries((prev) => [entry, ...prev.slice(0, 199)]);
    },
    [clock.day, clock.stageIndex]
  );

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
    setWardrobe(createInitialWardrobe());
    setDiaryEntries([createMorningDiaryEntry(firstMorningWeather)]);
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
    setClock({ day: snapshot.day, stageIndex: snapshot.stageIndex });
    setStatusBars({ ...INITIAL_STATUS_BARS, ...snapshot.statusBars });
    setActiveLocation(snapshot.activeLocation);
    setFinances(snapshot.finances);
    setNpcScores({ ...createInitialNpcScores(), ...snapshot.npcScores });
    setWeather(resolvedWeather);
    setWardrobe(normalizeWardrobeState(snapshot.wardrobe));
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
        setDiaryEntries((prev) => [
          createMorningDiaryEntry(nextWeather),
          ...prev.slice(0, 199),
        ]);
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
    [clock, weather.eventId, activeLocation.locationId, interactingNpcId]
  );

  const handleAdvanceTime = useCallback(() => {
    advanceTimeAndCheckMorning();
  }, [advanceTimeAndCheckMorning]);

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

  // Main location travel advances 1 clock stage; same-location room switches do not
  const handleSelectLocation = useCallback(
    (locationId: number, subLocationId: string) => {
      const isChangingMainLocation = locationId !== activeLocation.locationId;
      const isChangingSubLocation = subLocationId !== activeLocation.subLocationId;
      const destLocation = getLocationById(locationId);
      const destSub = getSubLocationById(destLocation, subLocationId);

      setActiveLocation({ locationId, subLocationId });
      if (isChangingMainLocation || isChangingSubLocation) {
        setStanceMatrixResult(null);
        setStanceMatrixError(null);
      }
      if (isChangingMainLocation) {
        setInteractingNpcId(null);
        const nextClock = advanceTimeAndCheckMorning(locationId);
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
      activeLocation.locationId,
      activeLocation.subLocationId,
      advanceTimeAndCheckMorning,
      appendDiaryEntry,
    ]
  );

  const handleSelectSubLocation = useCallback(
    (subLocationId: string) => {
      if (subLocationId !== activeLocation.subLocationId) {
        const loc = getLocationById(activeLocation.locationId);
        const sub = getSubLocationById(loc, subLocationId);
        appendDiaryEntry('travel', `Stepped into ${sub.name}.`);
      }
      setActiveLocation((prev) => ({ ...prev, subLocationId }));
      setActiveModal(null);
    },
    [activeLocation.locationId, activeLocation.subLocationId, appendDiaryEntry]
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
          'No Gemini backend server detected on this host (such as GitHub Pages). Open AI Settings and switch to Local Server to connect LM Studio or Ollama.'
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
      const targetNpc = interactingNpcId
        ? (INITIAL_NPCS.find((n) => n.id === interactingNpcId) ?? null)
        : null;

      setLatestActionBeat({
        id: `beat-${Date.now()}`,
        pairLabel,
        text: option.text,
        targetName: targetNpc?.name,
        statFocus: option.statFocus,
      });

      appendDiaryEntry(
        targetNpc ? 'interaction' : 'note',
        targetNpc
          ? `[${pairLabel}] To ${targetNpc.name}: "${option.text}"`
          : `[${pairLabel}] ${option.text}`,
        targetNpc ? { npcId: targetNpc.id } : undefined
      );

      setSelectedStance(null);
      setSelectedIntent(null);
      setStanceMatrixResult(null);
      setStanceMatrixError(null);
    },
    [selectedStance, selectedIntent, interactingNpcId, appendDiaryEntry]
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
