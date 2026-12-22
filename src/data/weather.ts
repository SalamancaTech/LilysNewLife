import { INITIAL_STATUS_BARS } from './gameConfig';
import type {
  ActiveWeatherState,
  StatusBarState,
  WeatherEventDefinition,
  WeatherEventId,
} from '../types/game';

export const WEATHER_EVENTS: ReadonlyArray<WeatherEventDefinition> = [
  {
    id: 'clear-breeze',
    name: 'Crisp & Clear',
    icon: 'wind',
    outdoorTempDelta: 0,
    indoorTempDelta: 0,
    moodName: 'Refreshed',
    moodSummary: 'A steady morning breeze clears your head and steadies your footing.',
    statModifiers: { 6: 5, 2: 1 },
    weight: 22,
  },
  {
    id: 'golden-morning',
    name: 'Golden Morning',
    icon: 'sun',
    outdoorTempDelta: 8,
    indoorTempDelta: 2,
    moodName: 'Radiant',
    moodSummary: 'Warm sunlight lifts spirits across town and adds an effortless bounce to your step.',
    statModifiers: { 6: 10, 2: 2, 4: 1 },
    weight: 16,
  },
  {
    id: 'sunshower',
    name: 'Warm Sunshower',
    icon: 'cloud-sun',
    outdoorTempDelta: 5,
    indoorTempDelta: 1,
    moodName: 'Playful Glow',
    moodSummary: 'Light mist sparkles in the sunlight, softening the air and sharpening your poise.',
    statModifiers: { 4: 2, 7: 5 },
    weight: 12,
  },
  {
    id: 'heatwave',
    name: 'Scorching Heatwave',
    icon: 'flame',
    outdoorTempDelta: 18,
    indoorTempDelta: 6,
    moodName: 'Sluggish',
    moodSummary: 'Blistering heat radiates off the pavement, draining energy fast outdoors.',
    statModifiers: { 6: -8, 4: -1 },
    weight: 11,
  },
  {
    id: 'humid-haze',
    name: 'Humid Haze',
    icon: 'cloud-sun',
    outdoorTempDelta: 13,
    indoorTempDelta: 4,
    moodName: 'Flustered',
    moodSummary: 'Heavy, sticky air clings to every layer and makes staying composed harder.',
    statModifiers: { 6: -6, 3: -1, 7: 4 },
    weight: 11,
  },
  {
    id: 'heavy-downpour',
    name: 'Heavy Downpour',
    icon: 'cloud-rain',
    outdoorTempDelta: -10,
    indoorTempDelta: -3,
    moodName: 'Gloomy & Alert',
    moodSummary: 'Sheets of rain sweep the streets, dampening confidence while keeping your mind sharp.',
    statModifiers: { 6: -6, 2: -1, 3: 1 },
    weight: 12,
  },
  {
    id: 'cold-snap',
    name: 'Sudden Cold Snap',
    icon: 'snowflake',
    outdoorTempDelta: -18,
    indoorTempDelta: -5,
    moodName: 'Brisk & Guarded',
    moodSummary: 'A sharp frost drops temperatures sharply, putting everyone on edge.',
    statModifiers: { 6: -5, 3: 1, 5: 1 },
    weight: 9,
  },
  {
    id: 'electric-storm',
    name: 'Electric Storm',
    icon: 'cloud-lightning',
    outdoorTempDelta: -12,
    indoorTempDelta: -4,
    moodName: 'Charged Tension',
    moodSummary: 'Low thunder rolls over the rooftops, spiking adrenaline and sharpening your resolve.',
    statModifiers: { 8: 6, 5: 2, 6: -5 },
    weight: 7,
  },
];

export function getWeatherEventById(id: WeatherEventId): WeatherEventDefinition {
  return WEATHER_EVENTS.find((ev) => ev.id === id) ?? WEATHER_EVENTS[0];
}

export function createInitialWeather(day = 1): ActiveWeatherState {
  return {
    day,
    eventId: 'clear-breeze',
    tempVariance: 0,
  };
}

/**
 * Rolls a fresh morning weather event using weighted probability,
 * avoiding repeating the previous day's exact weather event when possible.
 */
export function rollMorningWeather(
  day: number,
  previousEventId?: WeatherEventId
): ActiveWeatherState {
  const candidates =
    previousEventId && WEATHER_EVENTS.length > 1
      ? WEATHER_EVENTS.filter((ev) => ev.id !== previousEventId)
      : WEATHER_EVENTS;

  const totalWeight = candidates.reduce((sum, ev) => sum + ev.weight, 0);
  let roll = Math.random() * totalWeight;
  let chosen = candidates[0];

  for (const candidate of candidates) {
    roll -= candidate.weight;
    if (roll <= 0) {
      chosen = candidate;
      break;
    }
  }

  // Random micro-variance between -3°F and +3°F
  const tempVariance = Math.floor(Math.random() * 7) - 3;

  return {
    day,
    eventId: chosen.id,
    tempVariance,
  };
}

/**
 * Calculates the temperature shift (°F) for a given indoor/outdoor environment.
 */
export function getWeatherTempShift(
  indoor: boolean,
  weather: ActiveWeatherState
): number {
  const def = getWeatherEventById(weather.eventId);
  if (indoor) {
    // Indoors feels a smaller fraction of the daily micro-variance
    return def.indoorTempDelta + Math.round(weather.tempVariance / 2);
  }
  return def.outdoorTempDelta + weather.tempVariance;
}

/**
 * Computes the effective clamped temperature (0–100°F) for a location.
 */
export function computeEffectiveTemperature(
  baseTemperature: number,
  indoor: boolean,
  weather: ActiveWeatherState
): number {
  const shift = getWeatherTempShift(indoor, weather);
  return Math.max(0, Math.min(100, Math.round(baseTemperature + shift)));
}

/**
 * Applies the active morning weather's mood stat modifiers to Lily's Core Attributes.
 */
export function applyWeatherModifiersToStatusBars(
  statusBars: Record<number, StatusBarState>,
  weather: ActiveWeatherState
): Record<number, StatusBarState> {
  const def = getWeatherEventById(weather.eventId);
  const next: Record<number, StatusBarState> = { ...statusBars };

  for (const [cellKey, delta] of Object.entries(def.statModifiers)) {
    const cellId = Number(cellKey);
    if (typeof delta !== 'number' || delta === 0) continue;
    const bar = next[cellId];
    if (!bar) continue;
    next[cellId] = {
      ...bar,
      value: Math.max(0, Math.min(bar.max, bar.value + delta)),
    };
  }

  return next;
}

export interface FormattedWeatherModifier {
  cellId: number;
  label: string;
  delta: number;
  formatted: string;
}

export function getFormattedWeatherModifiers(
  weather: ActiveWeatherState
): FormattedWeatherModifier[] {
  const def = getWeatherEventById(weather.eventId);
  return Object.entries(def.statModifiers)
    .filter((entry): entry is [string, number] => typeof entry[1] === 'number' && entry[1] !== 0)
    .map(([cellKey, delta]) => {
      const cellId = Number(cellKey);
      const label = INITIAL_STATUS_BARS[cellId]?.label ?? `Stat ${cellId}`;
      return {
        cellId,
        label,
        delta,
        formatted: `${label} ${delta > 0 ? `+${delta}` : delta}`,
      };
    });
}

export function formatSignedTemp(delta: number): string {
  if (delta === 0) return '0°F';
  return `${delta > 0 ? '+' : ''}${delta}°F`;
}
