import type { GameSaveSnapshot, GameSettings, SaveSlotRecord } from '../types/game';

const SAVES_STORAGE_KEY = 'lilys_life_saves_v1';
const SETTINGS_STORAGE_KEY = 'lilys_life_settings_v1';

export const MANUAL_SAVE_SLOT_IDS = ['slot-1', 'slot-2', 'slot-3', 'slot-4', 'slot-5'] as const;
export const AUTO_SAVE_SLOT_ID = 'auto-save';

export function loadSavedSettings(): Partial<GameSettings> | null {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === 'object') {
      return parsed as Partial<GameSettings>;
    }
    return null;
  } catch {
    return null;
  }
}

export function persistSettings(settings: GameSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota / privacy mode errors gracefully
  }
}

export function readAllSaveSlots(): Record<string, SaveSlotRecord> {
  try {
    const raw = window.localStorage.getItem(SAVES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed as Record<string, SaveSlotRecord>;
  } catch {
    return {};
  }
}

function writeAllSaveSlots(slots: Record<string, SaveSlotRecord>): boolean {
  try {
    window.localStorage.setItem(SAVES_STORAGE_KEY, JSON.stringify(slots));
    return true;
  } catch {
    return false;
  }
}

export function saveToSlot(
  slotId: string,
  label: string,
  snapshot: GameSaveSnapshot
): Record<string, SaveSlotRecord> {
  const existing = readAllSaveSlots();
  const next: Record<string, SaveSlotRecord> = {
    ...existing,
    [slotId]: {
      slotId,
      label,
      savedAt: new Date().toISOString(),
      snapshot,
    },
  };
  writeAllSaveSlots(next);
  return next;
}

export function deleteSaveSlot(slotId: string): Record<string, SaveSlotRecord> {
  const existing = readAllSaveSlots();
  if (!(slotId in existing)) return existing;
  const next = { ...existing };
  delete next[slotId];
  writeAllSaveSlots(next);
  return next;
}

export function formatSaveTimestamp(iso: string): string {
  try {
    const date = new Date(iso);
    return date.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return 'Saved';
  }
}
