import { useCallback, useEffect, useState } from 'react';
import { GameGrid } from './components/GameGrid';
import { GameModals } from './components/GameModals';
import { TitleScreen } from './components/TitleScreen';
import { DEFAULT_SETTINGS, INITIAL_STATUS_BARS, TIME_STAGES } from './data/gameConfig';
import {
  DEFAULT_ACTIVE_LOCATION,
  getLocationById,
  getSubLocationById,
} from './data/locations';
import { createInitialNpcScores, INITIAL_FINANCES } from './data/npcs';
import {
  applyWeatherModifiersToStatusBars,
  computeEffectiveTemperature,
  createInitialWeather,
  rollMorningWeather,
} from './data/weather';
import {
  createInitialWardrobe,
  equipClothingItem,
  normalizeWardrobeState,
  unequipClothingSlot,
} from './data/wardrobe';
import type {
  ActiveLocationState,
  ActiveScreen,
  ActiveWeatherState,
  ClothingCategory,
  FinanceState,
  GameModalId,
  GameSaveSnapshot,
  GameSettings,
  InfoModalContent,
  RelationalScoreKey,
  RelationalScores,
  SaveSlotRecord,
  StatusBarState,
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
  const [locationClimate, setLocationClimate] = useState<{
    baseTemp: number;
    indoor: boolean;
  }>({ baseTemp: 70, indoor: true });
  const [sceneImageUrl, setSceneImageUrl] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<GameModalId | null>(null);
  const [infoModalContent, setInfoModalContent] = useState<InfoModalContent | null>(null);

  // Sync theme, font family, and base font size with document root & localStorage
  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.darkMode);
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
    ]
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
    setSelectedNpcId(null);
    setActiveModal(null);
    setActiveScreen('game');
  }, []);

  const applySnapshot = useCallback((snapshot: GameSaveSnapshot) => {
    setClock({ day: snapshot.day, stageIndex: snapshot.stageIndex });
    setStatusBars({ ...INITIAL_STATUS_BARS, ...snapshot.statusBars });
    setActiveLocation(snapshot.activeLocation);
    setFinances(snapshot.finances);
    setNpcScores({ ...createInitialNpcScores(), ...snapshot.npcScores });
    setWeather(snapshot.weather ?? createInitialWeather(snapshot.day));
    setWardrobe(normalizeWardrobeState(snapshot.wardrobe));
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

  const advanceTimeAndCheckMorning = useCallback(() => {
    const nextClock = advanceClockState(clock);
    setClock(nextClock);
    if (nextClock.day > clock.day) {
      const nextWeather = rollMorningWeather(nextClock.day, weather.eventId);
      setWeather(nextWeather);
      setStatusBars((prev) => applyWeatherModifiersToStatusBars(prev, nextWeather));
    }
  }, [clock, weather.eventId]);

  const handleAdvanceTime = useCallback(() => {
    advanceTimeAndCheckMorning();
  }, [advanceTimeAndCheckMorning]);

  const handleRerollWeather = useCallback(() => {
    const nextWeather = rollMorningWeather(clock.day, weather.eventId);
    setWeather(nextWeather);
    setStatusBars((prev) => applyWeatherModifiersToStatusBars(prev, nextWeather));
  }, [clock.day, weather.eventId]);

  const handleEquipClothing = useCallback((itemId: string) => {
    setWardrobe((prev) => equipClothingItem(prev, itemId));
  }, []);

  const handleUnequipClothingSlot = useCallback((category: ClothingCategory) => {
    setWardrobe((prev) => unequipClothingSlot(prev, category));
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
      setActiveLocation({ locationId, subLocationId });
      if (isChangingMainLocation) {
        advanceTimeAndCheckMorning();
      }
      setActiveModal(null);
    },
    [activeLocation.locationId, advanceTimeAndCheckMorning]
  );

  const handleSelectSubLocation = useCallback((subLocationId: string) => {
    setActiveLocation((prev) => ({ ...prev, subLocationId }));
    setActiveModal(null);
  }, []);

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
    },
    [clock.day, clock.stageIndex]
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
          statusBars={statusBars}
          activeLocation={activeLocation}
          weather={weather}
          wardrobe={wardrobe}
          isLocationIndoor={locationClimate.indoor}
          sceneImageUrl={sceneImageUrl}
          finances={finances}
          npcScores={npcScores}
          devMode={settings.devMode}
          onAdvanceTime={handleAdvanceTime}
          onAdjustStatus={handleAdjustStatus}
          onEquipClothing={handleEquipClothing}
          onUnequipClothingSlot={handleUnequipClothingSlot}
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
        currentLocationTemp={statusBars[1]?.value ?? 70}
        isCurrentLocationIndoor={locationClimate.indoor}
        finances={finances}
        npcScores={npcScores}
        selectedNpcId={selectedNpcId}
        saveSlots={saveSlots}
        onUpdateSettings={handleUpdateSettings}
        onSelectLocation={handleSelectLocation}
        onSelectSubLocation={handleSelectSubLocation}
        onAdjustBalance={handleAdjustBalance}
        onAdjustNpcScore={handleAdjustNpcScore}
        onRerollWeather={handleRerollWeather}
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
