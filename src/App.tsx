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
import type {
  ActiveLocationState,
  ActiveScreen,
  GameModalId,
  GameSettings,
  InfoModalContent,
  StatusBarState,
} from './types/game';

interface LocationJsonData {
  defaultTemperature?: number;
  subLocations?: Record<
    string,
    {
      temperature?: number;
      image?: string;
    }
  >;
}

export function App() {
  const [activeScreen, setActiveScreen] = useState<ActiveScreen>('title');
  const [hasStartedGame, setHasStartedGame] = useState(false);
  const [settings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS);
  const [clock, setClock] = useState({ day: 1, stageIndex: 1 }); // Start at Day 1, Dawn-1
  const [statusBars, setStatusBars] = useState<Record<number, StatusBarState>>(
    () => ({ ...INITIAL_STATUS_BARS })
  );
  const [activeLocation, setActiveLocation] = useState<ActiveLocationState>(
    DEFAULT_ACTIVE_LOCATION
  );
  const [sceneImageUrl, setSceneImageUrl] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<GameModalId | null>(null);
  const [infoModalContent, setInfoModalContent] = useState<InfoModalContent | null>(null);

  // Sync theme, font family, and base font size with document root
  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.darkMode);
    document.documentElement.style.fontSize = settings.fontSize;
    document.body.style.fontFamily = settings.fontFamily;
  }, [settings.darkMode, settings.fontSize, settings.fontFamily]);

  // Load per-location stats (Temperature) & scene image from public/assets/locations/<slug>/location.json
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
        const nextTemp =
          typeof subData?.temperature === 'number'
            ? subData.temperature
            : typeof data.defaultTemperature === 'number'
              ? data.defaultTemperature
              : null;

        if (nextTemp !== null) {
          setStatusBars((prev) => {
            const tempBar = prev[1];
            if (!tempBar) return prev;
            const clamped = Math.max(0, Math.min(tempBar.max, nextTemp));
            if (tempBar.value === clamped) return prev;
            return {
              ...prev,
              1: { ...tempBar, value: clamped },
            };
          });
        }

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

  const handleUpdateSettings = useCallback((patch: Partial<GameSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleNewGame = useCallback(() => {
    setHasStartedGame(true);
    setClock({ day: 1, stageIndex: 1 });
    setStatusBars({ ...INITIAL_STATUS_BARS });
    setActiveLocation(DEFAULT_ACTIVE_LOCATION);
    setActiveModal(null);
    setActiveScreen('game');
  }, []);

  const handleContinueGame = useCallback(() => {
    setActiveModal(null);
    setActiveScreen('game');
  }, []);

  const handleAdvanceTime = useCallback(() => {
    setClock((prev) => {
      const nextStage = prev.stageIndex + 1 >= TIME_STAGES.length ? 0 : prev.stageIndex + 1;
      return {
        stageIndex: nextStage,
        day: nextStage === 1 ? prev.day + 1 : prev.day,
      };
    });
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

  const handleSelectLocation = useCallback((locationId: number, subLocationId: string) => {
    setActiveLocation({ locationId, subLocationId });
    setActiveModal(null);
  }, []);

  const handleSelectSubLocation = useCallback((subLocationId: string) => {
    setActiveLocation((prev) => ({ ...prev, subLocationId }));
    setActiveModal(null);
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

  return (
    <div className="relative min-h-dvh w-full overflow-x-hidden">
      {/* Persistent Glitter Atmosphere Overlay */}
      <div className="glitter-bg pointer-events-none fixed inset-0 z-0" aria-hidden="true" />

      {activeScreen === 'title' ? (
        <TitleScreen
          hasStartedGame={hasStartedGame}
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onNewGame={handleNewGame}
          onContinueGame={handleContinueGame}
          onOpenInfo={handleOpenInfo}
        />
      ) : (
        <GameGrid
          day={clock.day}
          stageIndex={clock.stageIndex}
          statusBars={statusBars}
          activeLocation={activeLocation}
          sceneImageUrl={sceneImageUrl}
          devMode={settings.devMode}
          onAdvanceTime={handleAdvanceTime}
          onAdjustStatus={handleAdjustStatus}
          onOpenModal={setActiveModal}
        />
      )}

      <GameModals
        activeModal={activeModal}
        infoContent={infoModalContent}
        settings={settings}
        activeLocation={activeLocation}
        onUpdateSettings={handleUpdateSettings}
        onSelectLocation={handleSelectLocation}
        onSelectSubLocation={handleSelectSubLocation}
        onOpenModal={setActiveModal}
        onOpenInfo={handleOpenInfo}
        onReturnToTitle={handleReturnToTitle}
        onClose={handleCloseModal}
      />
    </div>
  );
}
