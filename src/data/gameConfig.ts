import type {
  CellDefinition,
  ClockStage,
  FontFamilyValue,
  FontSizeValue,
  GameSettings,
} from '../types/game';

export const LILY_PORTRAIT_SRC = '/assets/images01/Lily-fullbody-pose-001.png';
export const CLOCK_ASSET_BASE = '/assets/clock/';

export const DEFAULT_SETTINGS: GameSettings = {
  fontFamily: "'Hachi Maru Pop', cursive",
  fontSize: '16px',
  darkMode: false,
  nsfwEnabled: false,
  devMode: false,
};

export const FONT_OPTIONS: ReadonlyArray<{ value: FontFamilyValue; label: string }> = [
  { value: "'Hachi Maru Pop', cursive", label: 'Hachi Maru Pop (90s Cute)' },
  { value: "'Quicksand', sans-serif", label: 'Quicksand (Clean Modern)' },
  { value: "'VT323', monospace", label: 'VT323 (Retro Pixel)' },
  { value: "'Pacifico', cursive", label: 'Pacifico (Smooth Cursive)' },
];

export const FONT_SIZE_OPTIONS: ReadonlyArray<{ value: FontSizeValue; label: string }> = [
  { value: '14px', label: 'Small' },
  { value: '16px', label: 'Normal' },
  { value: '20px', label: 'Large' },
  { value: '24px', label: 'Extra Large' },
];

export const TIME_STAGES: ReadonlyArray<ClockStage> = [
  { name: 'End of day', file: 'Clock-end-of-day-01.png' },
  { name: 'Dawn-1', file: 'clock-1.1-01.png' },
  { name: 'Dawn-2', file: 'clock-1.2-01.png' },
  { name: 'Dawn-3', file: 'clock-1.3-01.png' },
  { name: 'Morn-1', file: 'clock-2.1-01.png' },
  { name: 'Morn-2', file: 'clock-2.2-01.png' },
  { name: 'Morn-3', file: 'clock-2.3-01.png' },
  { name: 'Noon-1', file: 'clock-3.1-01.png' },
  { name: 'Noon-2', file: 'clock-3.2-01.png' },
  { name: 'Noon-3', file: 'clock-3.3-01.png' },
  { name: 'Eve-1', file: 'clock-4.1-01.png' },
  { name: 'Eve-2', file: 'clock-4.2-01.png' },
  { name: 'Eve-3', file: 'clock-4.3-01.png' },
  { name: 'Night-1', file: 'clock-5.1-01.png' },
  { name: 'Night-2', file: 'clock-5.2-01.png' },
  { name: 'Night-3', file: 'clock-5.3-01.png' },
];

export const GAME_CELLS: Record<number, CellDefinition> = {
  1: {
    id: 1,
    label: 'Status Rail',
    slot: 'rail',
    visualHint: 'Vertical indicator track',
    infoHint: 'Status icon / vertical meter slot',
  },
  2: {
    id: 2,
    label: 'Stat 1',
    slot: 'stat',
    visualHint: 'Meter fill slot',
    infoHint: 'Attribute 1 value',
  },
  3: {
    id: 3,
    label: 'Stat 2',
    slot: 'stat',
    visualHint: 'Meter fill slot',
    infoHint: 'Attribute 2 value',
  },
  4: {
    id: 4,
    label: 'Stat 3',
    slot: 'stat',
    visualHint: 'Meter fill slot',
    infoHint: 'Attribute 3 value',
  },
  5: {
    id: 5,
    label: 'Stat 4',
    slot: 'stat',
    visualHint: 'Meter fill slot',
    infoHint: 'Attribute 4 value',
  },
  6: {
    id: 6,
    label: 'Stat 5',
    slot: 'stat',
    visualHint: 'Meter fill slot',
    infoHint: 'Attribute 5 value',
  },
  7: {
    id: 7,
    label: 'Stat 6',
    slot: 'stat',
    visualHint: 'Meter fill slot',
    infoHint: 'Attribute 6 value',
  },
  8: {
    id: 8,
    label: 'Stat 7',
    slot: 'stat',
    visualHint: 'Meter fill slot',
    infoHint: 'Attribute 7 value',
  },
  9: {
    id: 9,
    label: 'Menu',
    slot: 'action',
    visualHint: 'Menu icon layer',
    infoHint: 'Open game menu',
    interactive: true,
  },
  10: {
    id: 10,
    label: 'Clothing',
    slot: 'action',
    visualHint: 'Wardrobe icon layer',
    infoHint: 'Open clothing panel',
    interactive: true,
  },
  11: {
    id: 11,
    label: 'Characters',
    slot: 'action',
    visualHint: 'Roster icon layer',
    infoHint: 'Open characters panel',
    interactive: true,
  },
  12: {
    id: 12,
    label: 'Character Portrait',
    slot: 'portrait',
    visualHint: 'Full-body sprite & outfit visual container',
    infoHint: 'Active body poses and outfit layers',
  },
  13: {
    id: 13,
    label: 'Scene Visual',
    slot: 'stage',
    visualHint: 'Location backdrop & event artwork frame',
    infoHint: 'Current scene caption and visual overlays',
  },
  14: {
    id: 14,
    label: 'Story & Dialogue',
    slot: 'narrative',
    visualHint: 'Optional speaker portrait & backdrop tint',
    infoHint: 'Scrollable CYOA narrative and dialogue log',
  },
  15: {
    id: 15,
    label: 'Left Action',
    slot: 'control',
    visualHint: 'Utility graphic slot',
    infoHint: 'Secondary control or navigation slot',
  },
  16: {
    id: 16,
    label: 'Choices & Actions',
    slot: 'control',
    visualHint: 'Action highlight layer',
    infoHint: 'Primary CYOA decision controls',
  },
  17: {
    id: 17,
    label: 'Right Action',
    slot: 'control',
    visualHint: 'Utility graphic slot',
    infoHint: 'Secondary control or quick action slot',
  },
  18: {
    id: 18,
    label: 'Map',
    slot: 'diagonal',
    visualHint: 'Map visual layer',
    infoHint: 'Open world map',
    interactive: true,
  },
  19: {
    id: 19,
    label: 'Sub-Locations',
    slot: 'diagonal',
    visualHint: 'Sub-location visual layer',
    infoHint: 'Open local areas',
    interactive: true,
  },
  20: {
    id: 20,
    label: 'Clock',
    slot: 'clock',
    visualHint: '16-stage time-of-day dial artwork',
    infoHint: 'Current day counter & time stage',
    interactive: true,
  },
  21: {
    id: 21,
    label: 'Side Context',
    slot: 'sidebar',
    visualHint: 'Companion artwork or item preview frame',
    infoHint: 'Scrollable scene notes, inventory, or companion info',
  },
};
