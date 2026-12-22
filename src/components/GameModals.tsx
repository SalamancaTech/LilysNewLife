import { useEffect } from 'react';
import { X } from 'lucide-react';
import type {
  ActiveLocationState,
  GameModalId,
  GameSettings,
  InfoModalContent,
} from '../types/game';
import { MapModalView, SubLocationsModalView } from './LocationModals';
import { SettingsFields } from './SettingsFields';

interface GameModalsProps {
  activeModal: GameModalId | null;
  infoContent: InfoModalContent | null;
  settings: GameSettings;
  activeLocation: ActiveLocationState;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
  onSelectLocation: (locationId: number, subLocationId: string) => void;
  onSelectSubLocation: (subLocationId: string) => void;
  onOpenModal: (modal: GameModalId) => void;
  onOpenInfo: (info: InfoModalContent) => void;
  onReturnToTitle: () => void;
  onClose: () => void;
}

const LARGE_MODAL_META: Record<
  'clothing' | 'characters' | 'map' | 'sub-locations',
  { title: string; placeholder: string }
> = {
  clothing: {
    title: 'Clothing',
    placeholder: 'Wardrobe inventory and outfit slots will appear here.',
  },
  characters: {
    title: 'Characters',
    placeholder: 'Character profiles and relationship details will appear here.',
  },
  map: {
    title: 'Map',
    placeholder: 'Interactive world locations and travel routes will appear here.',
  },
  'sub-locations': {
    title: 'Areas',
    placeholder: 'Local rooms and points of interest will appear here.',
  },
};

export function GameModals({
  activeModal,
  infoContent,
  settings,
  activeLocation,
  onUpdateSettings,
  onSelectLocation,
  onSelectSubLocation,
  onOpenModal,
  onOpenInfo,
  onReturnToTitle,
  onClose,
}: GameModalsProps) {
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

  if (!activeModal) return null;

  const isLargePanel =
    activeModal === 'clothing' ||
    activeModal === 'characters' ||
    activeModal === 'map' ||
    activeModal === 'sub-locations';

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
    >
      {activeModal === 'pause' && (
        <div className="gel-panel relative flex w-full max-w-md flex-col gap-3.5 rounded-2xl p-6 text-center sm:p-8">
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
            onClick={() =>
              onOpenInfo({
                title: 'Save Game',
                description:
                  'Save slots will be enabled once persistent game state serialization is connected.',
              })
            }
            className="gel-btn rounded-xl px-5 py-2.5 text-base cursor-pointer"
          >
            Save Game
          </button>

          <button
            type="button"
            onClick={() =>
              onOpenInfo({
                title: 'Load Game',
                description:
                  'Saved game slots will appear here once save files are wired into the game engine.',
              })
            }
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

      {activeModal === 'pause-settings' && (
        <div className="gel-panel relative flex w-full max-w-md flex-col gap-5 rounded-2xl p-6 sm:p-8">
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

      {isLargePanel && (
        <div className="gel-panel relative flex h-[84dvh] w-full max-w-4xl flex-col gap-4 rounded-2xl p-5 sm:p-7">
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${LARGE_MODAL_META[activeModal].title}`}
            className="absolute top-4 right-4 rounded-lg p-1.5 opacity-75 transition-opacity hover:opacity-100 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          <h2 className="gel-title text-center text-2xl sm:text-3xl">
            {LARGE_MODAL_META[activeModal].title}
          </h2>

          {activeModal === 'map' ? (
            <MapModalView
              activeLocation={activeLocation}
              onSelectLocation={onSelectLocation}
            />
          ) : activeModal === 'sub-locations' ? (
            <SubLocationsModalView
              activeLocation={activeLocation}
              onSelectSubLocation={onSelectSubLocation}
              onOpenFullMap={() => onOpenModal('map')}
            />
          ) : (
            <div className="cell-scroll flex flex-1 min-h-0 items-center justify-center overflow-y-auto rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--surface-slot)] p-6 text-center">
              <p className="max-w-md text-sm leading-relaxed text-[var(--ink-secondary)]">
                {LARGE_MODAL_META[activeModal].placeholder}
              </p>
            </div>
          )}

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

      {activeModal === 'info' && infoContent && (
        <div className="gel-panel relative flex w-full max-w-md flex-col gap-4 rounded-2xl p-6 text-center sm:p-8">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="absolute top-4 right-4 rounded-lg p-1.5 opacity-75 transition-opacity hover:opacity-100 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          <h2 className="gel-title text-2xl sm:text-3xl">{infoContent.title}</h2>
          <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
            {infoContent.description}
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
