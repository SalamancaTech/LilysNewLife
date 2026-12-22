import type {
  AiModelId,
  CellDefinition,
  ClockStage,
  FontFamilyValue,
  FontSizeValue,
  GameSettings,
  StatusBarState,
} from '../types/game';

import { assetUrl } from '../utils/assetUrl';

export const LILY_PORTRAIT_SRC = assetUrl('assets/images01/Lily-fullbody-pose-001.png');
export const CLOCK_ASSET_BASE = assetUrl('assets/clock/');

export const DEFAULT_SETTINGS: GameSettings = {
  fontFamily: "'Hachi Maru Pop', cursive",
  fontSize: '16px',
  aiProvider: 'gemini',
  aiModel: 'gemini-helium',
  localEndpoint: 'http://localhost:1234/v1',
  localModel: '',
  nsfwEnabled: false,
  devMode: false,
  cheatMode: false,
};

export const LOCAL_SERVER_PRESETS: ReadonlyArray<{
  id: string;
  label: string;
  endpoint: string;
  note: string;
}> = [
  {
    id: 'lm-studio',
    label: 'LM Studio',
    endpoint: 'http://localhost:1234/v1',
    note: 'Default LM Studio Local Server (port 1234)',
  },
  {
    id: 'ollama',
    label: 'Ollama',
    endpoint: 'http://localhost:11434/v1',
    note: 'Ollama OpenAI-compatible API (port 11434)',
  },
  {
    id: 'koboldcpp',
    label: 'KoboldCpp',
    endpoint: 'http://localhost:5001/v1',
    note: 'KoboldCpp OpenAI-compatible API (port 5001)',
  },
];

export const AI_MODEL_OPTIONS: ReadonlyArray<{
  value: AiModelId;
  label: string;
  summary: string;
}> = [
  {
    value: 'gemini-helium',
    label: 'Gemini Flash (Balanced)',
    summary: 'Richer character voice, scene awareness, and nuanced Stance × Intent choices.',
  },
  {
    value: 'gemini-3.5-flash-lite',
    label: 'Gemini Flash Lite (Fast)',
    summary: 'Lowest-latency choice generation for rapid play.',
  },
];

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

export const INITIAL_STATUS_BARS: Record<number, StatusBarState> = {
  1: {
    cellId: 1,
    label: 'Temp',
    fullName: 'Location Temperature',
    focus: 'Environment',
    kind: 'temperature',
    value: 70,
    max: 100,
    step: 5,
    displayMode: 'degrees',
  },
  2: {
    cellId: 2,
    label: 'Confidence',
    fullName: 'Confidence',
    focus: 'Mental/Social Buffer (0–20)',
    kind: 'confidence',
    value: 10,
    max: 20,
    step: 1,
    displayMode: 'fraction',
  },
  3: {
    cellId: 3,
    label: 'Wit',
    fullName: 'Wit',
    focus: 'Analysis/Perception (0–20)',
    kind: 'wit',
    value: 12,
    max: 20,
    step: 1,
    displayMode: 'fraction',
  },
  4: {
    cellId: 4,
    label: 'Grace',
    fullName: 'Grace',
    focus: 'Physical/Aesthetic (0–20)',
    kind: 'grace',
    value: 9,
    max: 20,
    step: 1,
    displayMode: 'fraction',
  },
  5: {
    cellId: 5,
    label: 'Intimidation',
    fullName: 'Intimidation',
    focus: 'Social/Threat (0–20)',
    kind: 'intimidation',
    value: 5,
    max: 20,
    step: 1,
    displayMode: 'fraction',
  },
  6: {
    cellId: 6,
    label: 'Vitality',
    fullName: 'Vitality',
    focus: 'Resource Pool (0–100)',
    kind: 'vitality',
    value: 85,
    max: 100,
    step: 10,
    displayMode: 'percent',
  },
  7: {
    cellId: 7,
    label: 'NBA',
    fullName: 'New Body Acceptance (NBA)',
    focus: 'Identity/Mental State (0–100)',
    kind: 'nba',
    value: 35,
    max: 100,
    step: 10,
    displayMode: 'percent',
  },
  8: {
    cellId: 8,
    label: 'Will',
    fullName: 'Will',
    focus: 'Personality/Social Stance (0=Submissive, 100=Dominant)',
    kind: 'will',
    value: 50,
    max: 100,
    step: 10,
    displayMode: 'percent',
  },
};

export const GAME_CELLS: Record<number, CellDefinition> = {
  1: {
    id: 1,
    label: 'Temperature',
    slot: 'rail',
    visualHint: 'Location temperature thermometer gauge',
    infoHint: 'Current ambient location temperature',
  },
  2: {
    id: 2,
    label: 'Confidence',
    slot: 'stat',
    visualHint: 'Mental/Social Buffer gauge (0–20)',
    infoHint: 'Self-assurance used to mitigate social pressure and danger',
  },
  3: {
    id: 3,
    label: 'Wit',
    slot: 'stat',
    visualHint: 'Analysis/Perception gauge (0–20)',
    infoHint: 'Perception and buffer against mental load',
  },
  4: {
    id: 4,
    label: 'Grace',
    slot: 'stat',
    visualHint: 'Physical/Aesthetic gauge (0–20)',
    infoHint: 'Poise used for athletic and aesthetic checks',
  },
  5: {
    id: 5,
    label: 'Intimidation',
    slot: 'stat',
    visualHint: 'Social/Threat gauge (0–20)',
    infoHint: 'Projects threat and unlocks forceful dialogue',
  },
  6: {
    id: 6,
    label: 'Vitality',
    slot: 'stat',
    visualHint: 'Resource Pool gauge (0–100)',
    infoHint: 'Mental and physical capacity pool',
  },
  7: {
    id: 7,
    label: 'NBA',
    slot: 'stat',
    visualHint: 'New Body Acceptance gauge (0–100)',
    infoHint: 'Determines mental and vitality impact of presentation',
  },
  8: {
    id: 8,
    label: 'Will',
    slot: 'stat',
    visualHint: 'Social Stance gauge (0=Submissive, 100=Dominant)',
    infoHint: 'Shapes NPC interactions and CYOA paths',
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
    label: 'Finances',
    slot: 'action',
    visualHint: 'Wallet balance layer',
    infoHint: 'Current cash balance & transaction ledger',
    interactive: true,
  },
  11: {
    id: 11,
    label: 'Characters',
    slot: 'action',
    visualHint: 'Roster icon layer',
    infoHint: 'Open NPC roster & relational scores',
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
    label: 'Stance',
    slot: 'control',
    visualHint: '7-slice Dynamic Stance Matrix wheel (The How)',
    infoHint: 'Choose Lily’s psychological stance for the scene',
  },
  16: {
    id: 16,
    label: 'Actions',
    slot: 'control',
    visualHint: 'Submit selected Stance + Intent and pick from 5 AI options',
    infoHint: 'Submit your Stance & Intent to generate 5 tailored CYOA choices',
  },
  17: {
    id: 17,
    label: 'Intent',
    slot: 'control',
    visualHint: '7-slice Dynamic Intent Matrix wheel (The What)',
    infoHint: 'Choose Lily’s core action verb for the scene',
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
    label: 'Diary & NPC',
    slot: 'sidebar',
    visualHint: 'Daily event diary log and active interacting NPC portrait',
    infoHint: 'Daily event diary log, or active NPC portrait during interactions',
  },
};
