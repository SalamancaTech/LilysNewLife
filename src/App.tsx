import { useCallback, useEffect, useState } from 'react';
import { GameGrid } from './components/GameGrid';
import { GameModals } from './components/GameModals';
import { TitleScreen } from './components/TitleScreen';
import { DEFAULT_SETTINGS, TIME_STAGES } from './data/gameConfig';
import type {
  ActiveScreen,
  GameModalId,
  GameSettings,
  InfoModalContent,
} from './types/game';

export function App() {
  const [activeScreen, setActiveScreen] = useState<ActiveScreen>('title');
  const [hasStartedGame, setHasStartedGame] = useState(false);
  const [settings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS);
  const [clock, setClock] = useState({ day: 1, stageIndex: 1 }); // Start at Day 1, Dawn-1
  const [activeModal, setActiveModal] = useState<GameModalId | null>(null);
  const [infoModalContent, setInfoModalContent] = useState<InfoModalContent | null>(null);

  // Sync theme, font family, and base font size with document root
  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.darkMode);
    document.documentElement.style.fontSize = settings.fontSize;
    document.body.style.fontFamily = settings.fontFamily;
  }, [settings.darkMode, settings.fontSize, settings.fontFamily]);

  const handleUpdateSettings = useCallback((patch: Partial<GameSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleNewGame = useCallback(() => {
    setHasStartedGame(true);
    setClock({ day: 1, stageIndex: 1 });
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
          onAdvanceTime={handleAdvanceTime}
          onOpenModal={setActiveModal}
        />
      )}

      <GameModals
        activeModal={activeModal}
        infoContent={infoModalContent}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onOpenModal={setActiveModal}
        onOpenInfo={handleOpenInfo}
        onReturnToTitle={handleReturnToTitle}
        onClose={handleCloseModal}
      />
    </div>
  );
}
