import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type {
  ActiveLocationState,
  ActiveWeatherState,
  ClothingCategory,
  FinanceState,
  GameModalId,
  GameSettings,
  InfoModalContent,
  NavigationGuide,
  OutfitEvaluation,
  OutfitPreset,
  RelationalScoreKey,
  RelationalScores,
  SaveSlotRecord,
  WardrobeState,
} from '../types/game';
import { usePresenceTransition } from '../utils/usePresenceTransition';
import { AiSettingsPanel } from './AiSettingsPanel';
import { CharactersModalView } from './CharactersModalView';
import { ClosetModalView } from './ClosetModalView';
import { FinancesModalView } from './FinancesModalView';
import { MapModalView, SubLocationsModalView } from './LocationModals';
import { SaveLoadModalView } from './SaveLoadModalView';
import { SettingsFields } from './SettingsFields';
import { WeatherModalView } from './WeatherModalView';

interface GameModalsProps {
  activeModal: GameModalId | null;
  infoContent: InfoModalContent | null;
  settings: GameSettings;
  stageIndex: number;
  activeLocation: ActiveLocationState;
  weather: ActiveWeatherState;
  currentLocationTemp: number;
  isCurrentLocationIndoor: boolean;
  finances: FinanceState;
  wardrobe: WardrobeState;
  outfitEvaluation: OutfitEvaluation;
  npcScores: Record<string, RelationalScores>;
  selectedNpcId: string | null;
  saveSlots: Record<string, SaveSlotRecord>;
  navigationGuide?: NavigationGuide;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
  onSelectLocation: (locationId: number, subLocationId: string) => void;
  onSelectSubLocation: (subLocationId: string) => void;
  onAdjustBalance: (delta: number, label: string) => void;
  onAdjustNpcScore: (npcId: string, key: RelationalScoreKey, delta: number) => void;
  onRerollWeather: () => void;
  onEquipClothing: (itemId: string) => void;
  onUnequipClothingSlot: (
    category: ClothingCategory,
    destination?: 'inventory' | 'closet'
  ) => void;
  onMoveClosetToInventory: (itemId: string) => void;
  onMoveInventoryToCloset: (itemId: string) => void;
  onApplyOutfitPreset: (preset: OutfitPreset) => void;
  onSaveOutfitPreset: (name: string) => void;
  onDeleteOutfitPreset: (presetId: string) => void;
  onCheatAddAllToInventory: () => void;
  onReturnAllInventoryToCloset: () => void;
  onSaveSlot: (slotId: string, label: string) => void;
  onLoadSlot: (slot: SaveSlotRecord) => void;
  onDeleteSlot: (slotId: string) => void;
  onOpenModal: (modal: GameModalId) => void;
  onInspectNpc: (npcId: string) => void;
  onReturnToTitle: () => void;
  onClose: () => void;
}

const LARGE_MODAL_TITLES: Record<
  | 'finances'
  | 'characters'
  | 'map'
  | 'sub-locations'
  | 'weather'
  | 'closet'
  | 'save-game'
  | 'load-game',
  string
> = {
  finances: 'Finances',
  characters: 'Characters',
  map: 'Map',
  'sub-locations': 'Areas',
  weather: 'Weather & Mood',
  closet: "Lily's Closet",
  'save-game': 'Save Game',
  'load-game': 'Load Game',
};

export function GameModals({
  activeModal,
  infoContent,
  settings,
  stageIndex,
  activeLocation,
  weather,
  currentLocationTemp,
  isCurrentLocationIndoor,
  finances,
  wardrobe,
  outfitEvaluation,
  npcScores,
  selectedNpcId,
  saveSlots,
  navigationGuide,
  onUpdateSettings,
  onSelectLocation,
  onSelectSubLocation,
  onAdjustBalance,
  onAdjustNpcScore,
  onRerollWeather,
  onEquipClothing,
  onUnequipClothingSlot,
  onMoveClosetToInventory,
  onMoveInventoryToCloset,
  onApplyOutfitPreset,
  onSaveOutfitPreset,
  onDeleteOutfitPreset,
  onCheatAddAllToInventory,
  onReturnAllInventoryToCloset,
  onSaveSlot,
  onLoadSlot,
  onDeleteSlot,
  onOpenModal,
  onInspectNpc,
  onReturnToTitle,
  onClose,
}: GameModalsProps) {
  const isOpen = Boolean(activeModal);
  const { mounted, phase } = usePresenceTransition(isOpen, 220);
  const [renderedModal, setRenderedModal] = useState<GameModalId | null>(activeModal);
  const [renderedInfo, setRenderedInfo] = useState<InfoModalContent | null>(infoContent);

  useEffect(() => {
    if (activeModal) {
      setRenderedModal(activeModal);
    }
  }, [activeModal]);

  useEffect(() => {
    if (infoContent) {
      setRenderedInfo(infoContent);
    }
  }, [infoContent]);

  useEffect(() => {
    if (!activeModal) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModal, onClose]);

  const currentModal = activeModal ?? renderedModal;
  const currentInfo = infoContent ?? renderedInfo;

  if (!mounted || !currentModal) return null;

  const isLargePanel =
    currentModal === 'finances' ||
    currentModal === 'characters' ||
    currentModal === 'map' ||
    currentModal === 'sub-locations' ||
    currentModal === 'weather' ||
    currentModal === 'closet' ||
    currentModal === 'save-game' ||
    currentModal === 'load-game';

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-state={phase}
      onClick={(e) => {
        if (e.target === e.currentTarget && activeModal) onClose();
      }}
      className="modal-backdrop-transition fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
    >
      {currentModal === 'pause' && (
        <div
          data-state={phase}
          className="modal-panel-transition gel-panel relative flex w-full max-w-md flex-col gap-3.5 rounded-2xl p-6 text-center sm:p-8"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="absolute top-4 right-4 rounded-lg p-1.5 opacity-75 transition-opacity hover:opacity-100 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          <h2 className="gel-title mb-2 text-3xl">Menu</h2>

          <button
            type="button"
            onClick={() => onOpenModal('save-game')}
            className="gel-btn rounded-xl px-5 py-2.5 text-base cursor-pointer"
          >
            Save Game
          </button>

          <button
            type="button"
            onClick={() => onOpenModal('load-game')}
            className="gel-btn rounded-xl px-5 py-2.5 text-base cursor-pointer"
          >
            Load Game
          </button>

          <button
            type="button"
            onClick={() => onOpenModal('pause-settings')}
            className="gel-btn rounded-xl px-5 py-2.5 text-base cursor-pointer"
          >
            Settings
          </button>

          <button
            type="button"
            onClick={() => onOpenModal('pause-ai-settings')}
            className="gel-btn rounded-xl px-5 py-2.5 text-base cursor-pointer"
          >
            AI Settings
          </button>

          <button
            type="button"
            onClick={onReturnToTitle}
            className="gel-btn rounded-xl px-5 py-2.5 text-base cursor-pointer"
          >
            Main Menu
          </button>

          <button
            type="button"
            onClick={onClose}
            className="gel-btn-secondary mt-2 rounded-xl px-5 py-2.5 text-base cursor-pointer"
          >
            Close
          </button>
        </div>
      )}

      {currentModal === 'pause-settings' && (
        <div
          data-state={phase}
          className="modal-panel-transition gel-panel relative flex w-full max-w-md flex-col gap-5 rounded-2xl p-6 sm:p-8"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="absolute top-4 right-4 rounded-lg p-1.5 opacity-75 transition-opacity hover:opacity-100 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          <h2 className="gel-title text-center text-3xl">Settings</h2>

          <SettingsFields
            idPrefix="pause"
            settings={settings}
            onChange={onUpdateSettings}
          />

          <button
            type="button"
            onClick={() => onOpenModal('pause')}
            className="gel-btn mt-2 rounded-xl px-5 py-2.5 text-base cursor-pointer"
          >
            Back
          </button>
        </div>
      )}

      {currentModal === 'pause-ai-settings' && (
        <div
          data-state={phase}
          className="modal-panel-transition gel-panel relative flex max-h-[88dvh] w-full max-w-lg flex-col gap-5 overflow-y-auto rounded-2xl p-6 sm:p-8"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI settings"
            className="absolute top-4 right-4 rounded-lg p-1.5 opacity-75 transition-opacity hover:opacity-100 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          <h2 className="gel-title text-center text-3xl">AI Settings</h2>

          <AiSettingsPanel
            idPrefix="pause"
            settings={settings}
            onChange={onUpdateSettings}
          />

          <button
            type="button"
            onClick={() => onOpenModal('pause')}
            className="gel-btn mt-2 rounded-xl px-5 py-2.5 text-base cursor-pointer"
          >
            Back
          </button>
        </div>
      )}

      {isLargePanel && (
        <div
          data-state={phase}
          className={`modal-panel-transition gel-panel relative flex w-full flex-col gap-3.5 rounded-2xl p-5 sm:p-6 ${
            currentModal === 'closet'
              ? 'h-[90dvh] max-w-6xl'
              : currentModal === 'map'
                ? 'h-[86dvh] max-w-5xl'
                : 'h-[86dvh] max-w-4xl'
          }`}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${LARGE_MODAL_TITLES[currentModal]}`}
            className="absolute top-4 right-4 rounded-lg p-1.5 opacity-75 transition-opacity hover:opacity-100 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          <h2 className="gel-title text-center text-2xl sm:text-3xl">
            {LARGE_MODAL_TITLES[currentModal]}
          </h2>

          <div
            key={currentModal}
            className="modal-view-enter flex flex-1 min-h-0 flex-col"
          >

          {currentModal === 'map' && (
            <MapModalView
              activeLocation={activeLocation}
              stageIndex={stageIndex}
              weather={weather}
              navigationGuide={navigationGuide}
              onSelectLocation={onSelectLocation}
              onInspectNpc={onInspectNpc}
            />
          )}

          {currentModal === 'sub-locations' && (
            <SubLocationsModalView
              activeLocation={activeLocation}
              navigationGuide={navigationGuide}
              onSelectSubLocation={onSelectSubLocation}
              onOpenFullMap={() => onOpenModal('map')}
            />
          )}

          {currentModal === 'weather' && (
            <WeatherModalView
              weather={weather}
              currentLocationTemp={currentLocationTemp}
              isCurrentLocationIndoor={isCurrentLocationIndoor}
              devMode={settings.devMode}
              onRerollWeather={onRerollWeather}
            />
          )}

          {currentModal === 'closet' && (
            <ClosetModalView
              wardrobe={wardrobe}
              weather={weather}
              currentLocationTemp={currentLocationTemp}
              isCurrentLocationIndoor={isCurrentLocationIndoor}
              outfitEvaluation={outfitEvaluation}
              cheatMode={settings.cheatMode}
              onEquipItem={onEquipClothing}
              onUnequipSlot={onUnequipClothingSlot}
              onMoveClosetToInventory={onMoveClosetToInventory}
              onMoveInventoryToCloset={onMoveInventoryToCloset}
              onApplyPreset={onApplyOutfitPreset}
              onSavePreset={onSaveOutfitPreset}
              onDeletePreset={onDeleteOutfitPreset}
              onCheatAddAllToInventory={onCheatAddAllToInventory}
              onReturnAllInventoryToCloset={onReturnAllInventoryToCloset}
            />
          )}

          {currentModal === 'characters' && (
            <CharactersModalView
              npcScores={npcScores}
              activeLocation={activeLocation}
              stageIndex={stageIndex}
              initialSelectedNpcId={selectedNpcId}
              devMode={settings.devMode}
              onAdjustNpcScore={onAdjustNpcScore}
              onTravelToNpc={onSelectLocation}
            />
          )}

          {currentModal === 'finances' && (
            <FinancesModalView
              finances={finances}
              devMode={settings.devMode}
              onAdjustBalance={onAdjustBalance}
            />
          )}

          {(currentModal === 'save-game' || currentModal === 'load-game') && (
            <SaveLoadModalView
              mode={currentModal === 'save-game' ? 'save' : 'load'}
              saveSlots={saveSlots}
              onSaveSlot={onSaveSlot}
              onLoadSlot={onLoadSlot}
              onDeleteSlot={onDeleteSlot}
            />
          )}

          </div>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={onClose}
              className="gel-btn min-w-36 rounded-xl px-6 py-2 text-sm cursor-pointer sm:text-base"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {currentModal === 'info' && currentInfo && (
        <div
          data-state={phase}
          className="modal-panel-transition gel-panel relative flex w-full max-w-md flex-col gap-4 rounded-2xl p-6 text-center sm:p-8"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="absolute top-4 right-4 rounded-lg p-1.5 opacity-75 transition-opacity hover:opacity-100 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          <h2 className="gel-title text-2xl sm:text-3xl">{currentInfo.title}</h2>
          <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
            {currentInfo.description}
          </p>

          <div className="mt-2 flex justify-center">
            <button
              type="button"
              onClick={onClose}
              className="gel-btn min-w-32 rounded-xl px-6 py-2 text-sm cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
