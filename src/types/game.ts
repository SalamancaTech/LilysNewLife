export type ActiveScreen = 'title' | 'game';

export type FontFamilyValue =
  | "'Hachi Maru Pop', cursive"
  | "'Quicksand', sans-serif"
  | "'VT323', monospace"
  | "'Pacifico', cursive";

export type FontSizeValue = '14px' | '16px' | '20px' | '24px';

export interface GameSettings {
  fontFamily: FontFamilyValue;
  fontSize: FontSizeValue;
  darkMode: boolean;
  nsfwEnabled: boolean;
  devMode: boolean;
}

export interface ClockStage {
  name: string;
  file: string;
}

export type GameModalId =
  | 'pause'
  | 'pause-settings'
  | 'clothing'
  | 'characters'
  | 'map'
  | 'sub-locations'
  | 'info';

export interface InfoModalContent {
  title: string;
  description: string;
}

export type CellSlotKind =
  | 'rail'
  | 'stat'
  | 'action'
  | 'portrait'
  | 'stage'
  | 'narrative'
  | 'control'
  | 'diagonal'
  | 'clock'
  | 'sidebar';

export interface CellDefinition {
  id: number;
  label: string;
  slot: CellSlotKind;
  visualHint: string;
  infoHint: string;
  interactive?: boolean;
}
