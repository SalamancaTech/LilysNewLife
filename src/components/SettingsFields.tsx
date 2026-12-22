import { FONT_OPTIONS, FONT_SIZE_OPTIONS } from '../data/gameConfig';
import type { FontFamilyValue, FontSizeValue, GameSettings } from '../types/game';

interface SettingsFieldsProps {
  idPrefix: string;
  settings: GameSettings;
  onChange: (patch: Partial<GameSettings>) => void;
}

export function SettingsFields({ idPrefix, settings, onChange }: SettingsFieldsProps) {
  return (
    <div className="flex flex-col gap-4 text-left">
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={`${idPrefix}-font-select`}
          className="text-sm font-semibold text-[var(--ink-secondary)]"
        >
          Font Style
        </label>
        <select
          id={`${idPrefix}-font-select`}
          value={settings.fontFamily}
          onChange={(e) => onChange({ fontFamily: e.target.value as FontFamilyValue })}
          className="gel-control w-full rounded-lg px-3 py-2 text-sm cursor-pointer outline-none"
        >
          {FONT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={`${idPrefix}-size-select`}
          className="text-sm font-semibold text-[var(--ink-secondary)]"
        >
          Font Size
        </label>
        <select
          id={`${idPrefix}-size-select`}
          value={settings.fontSize}
          onChange={(e) => onChange({ fontSize: e.target.value as FontSizeValue })}
          className="gel-control w-full rounded-lg px-3 py-2 text-sm cursor-pointer outline-none"
        >
          {FONT_SIZE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <label
        htmlFor={`${idPrefix}-theme-toggle`}
        className="flex items-center justify-between gap-3 py-1 cursor-pointer select-none"
      >
        <span className="text-sm font-semibold text-[var(--ink-secondary)]">Dark Mode</span>
        <input
          id={`${idPrefix}-theme-toggle`}
          type="checkbox"
          checked={settings.darkMode}
          onChange={(e) => onChange({ darkMode: e.target.checked })}
          className="h-5 w-5 cursor-pointer accent-[var(--accent-primary)]"
        />
      </label>

      <label
        htmlFor={`${idPrefix}-nsfw-toggle`}
        className="flex items-center justify-between gap-3 py-1 cursor-pointer select-none"
      >
        <span className="text-sm font-semibold text-[var(--ink-secondary)]">NSFW Content</span>
        <input
          id={`${idPrefix}-nsfw-toggle`}
          type="checkbox"
          checked={settings.nsfwEnabled}
          onChange={(e) => onChange({ nsfwEnabled: e.target.checked })}
          className="h-5 w-5 cursor-pointer accent-[var(--accent-primary)]"
        />
      </label>

      <label
        htmlFor={`${idPrefix}-dev-mode-toggle`}
        className="flex items-center justify-between gap-3 py-1 cursor-pointer select-none"
      >
        <span className="text-sm font-semibold text-[var(--ink-secondary)]">Developer Mode</span>
        <input
          id={`${idPrefix}-dev-mode-toggle`}
          type="checkbox"
          checked={settings.devMode}
          onChange={(e) => onChange({ devMode: e.target.checked })}
          className="h-5 w-5 cursor-pointer accent-[var(--accent-primary)]"
        />
      </label>

      <label
        htmlFor={`${idPrefix}-cheat-mode-toggle`}
        className="flex items-center justify-between gap-3 py-1 cursor-pointer select-none"
      >
        <span className="flex flex-col">
          <span className="text-sm font-semibold text-[var(--ink-secondary)]">Cheat Mode</span>
          <span className="text-[11px] text-[var(--ink-muted)]">
            Allow adding all closet clothes to inventory &amp; closet access anywhere
          </span>
        </span>
        <input
          id={`${idPrefix}-cheat-mode-toggle`}
          type="checkbox"
          checked={settings.cheatMode}
          onChange={(e) => onChange({ cheatMode: e.target.checked })}
          className="h-5 w-5 shrink-0 cursor-pointer accent-[var(--accent-primary)]"
        />
      </label>
    </div>
  );
}
