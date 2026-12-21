import { useState } from 'react';
import { User } from 'lucide-react';
import { LILY_PORTRAIT_SRC } from '../data/gameConfig';
import type { GameSettings, InfoModalContent } from '../types/game';
import { SettingsFields } from './SettingsFields';

interface TitleScreenProps {
  hasStartedGame: boolean;
  settings: GameSettings;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
  onNewGame: () => void;
  onContinueGame: () => void;
  onOpenInfo: (info: InfoModalContent) => void;
}

export function TitleScreen({
  hasStartedGame,
  settings,
  onUpdateSettings,
  onNewGame,
  onContinueGame,
  onOpenInfo,
}: TitleScreenProps) {
  const [showSettings, setShowSettings] = useState(false);
  const [portraitFailed, setPortraitFailed] = useState(false);

  return (
    <main className="relative z-10 flex min-h-dvh w-full items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="flex w-full max-w-[1400px] flex-col items-center justify-between gap-6 lg:flex-row lg:gap-8">
        {/* Left Side: Floating Lily Character Portrait */}
        <div className="flex flex-1 items-center justify-center">
          {!portraitFailed ? (
            <img
              src={LILY_PORTRAIT_SRC}
              alt="Lily Character Portrait"
              referrerPolicy="no-referrer"
              onError={() => setPortraitFailed(true)}
              className="animate-lily-float max-h-[42vh] max-w-full object-contain drop-shadow-[0_0_20px_rgba(255,100,150,0.4)] lg:max-h-[88dvh]"
            />
          ) : (
            <div className="gel-panel flex h-72 w-56 flex-col items-center justify-center gap-3 rounded-2xl p-6 text-center lg:h-96 lg:w-72">
              <User className="h-12 w-12 opacity-60" aria-hidden="true" />
              <span className="text-sm font-semibold">Lily Portrait</span>
            </div>
          )}
        </div>

        {/* Right Side: Main Menu / Settings Panel */}
        <div className="flex w-full flex-1 justify-center lg:justify-end">
          <div className="gel-panel w-full max-w-[450px] rounded-2xl p-6 sm:p-8 lg:p-10">
            {!showSettings ? (
              <div className="text-right">
                <h1 className="gel-title mb-2 text-4xl tracking-wide sm:text-5xl">
                  Lily&apos;s Life
                </h1>
                <p className="gel-subtitle mb-8 text-sm leading-relaxed sm:text-base">
                  Body-swap themed,
                  <br />
                  Clothing-based CYOA RPG
                </p>

                <nav className="flex flex-col items-end gap-3.5" aria-label="Main menu">
                  {hasStartedGame && (
                    <button
                      type="button"
                      onClick={onContinueGame}
                      className="gel-btn whitespace-nowrap shrink-0 rounded-xl px-5 py-2.5 text-base cursor-pointer"
                    >
                      Continue Game
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={onNewGame}
                    className="gel-btn whitespace-nowrap shrink-0 rounded-xl px-5 py-2.5 text-base cursor-pointer"
                  >
                    New Game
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
                    className="gel-btn whitespace-nowrap shrink-0 rounded-xl px-5 py-2.5 text-base cursor-pointer"
                  >
                    Load Game
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowSettings(true)}
                    className="gel-btn whitespace-nowrap shrink-0 rounded-xl px-5 py-2.5 text-base cursor-pointer"
                  >
                    Game Settings
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onOpenInfo({
                        title: 'AI Settings',
                        description:
                          'Optional AI narration and dialogue configuration controls will live in this panel.',
                      })
                    }
                    className="gel-btn whitespace-nowrap shrink-0 rounded-xl px-5 py-2.5 text-base cursor-pointer"
                  >
                    AI Settings
                  </button>

                  <div className="mt-2 flex w-full justify-end gap-3.5">
                    <button
                      type="button"
                      onClick={() =>
                        onOpenInfo({
                          title: 'Support',
                          description:
                            'Check the project repository for updates, bug reports, and community links.',
                        })
                      }
                      className="gel-btn-secondary flex-1 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm cursor-pointer"
                    >
                      Support
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenInfo({
                          title: "About Lily's Life",
                          description:
                            "Lily's Life is a body-swap themed, clothing-based CYOA RPG built around a 21-cell responsive game interface.",
                        })
                      }
                      className="gel-btn-secondary flex-1 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm cursor-pointer"
                    >
                      About
                    </button>
                  </div>
                </nav>
              </div>
            ) : (
              <div>
                <h2 className="gel-title mb-6 text-right text-3xl sm:text-4xl">Settings</h2>
                <SettingsFields
                  idPrefix="title"
                  settings={settings}
                  onChange={onUpdateSettings}
                />
                <div className="mt-7 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setShowSettings(false)}
                    className="gel-btn whitespace-nowrap shrink-0 rounded-xl px-5 py-2.5 text-base cursor-pointer"
                  >
                    Back to Menu
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
