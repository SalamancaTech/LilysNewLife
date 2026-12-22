import {
  CloudLightning,
  CloudRain,
  CloudSun,
  Flame,
  RefreshCw,
  Snowflake,
  Sun,
  Thermometer,
  Wind,
} from 'lucide-react';
import {
  formatSignedTemp,
  getFormattedWeatherModifiers,
  getWeatherEventById,
  getWeatherTempShift,
  WEATHER_EVENTS,
} from '../data/weather';
import type { ActiveWeatherState, WeatherIconKind } from '../types/game';

export function WeatherIcon({
  kind,
  className = 'h-4 w-4',
}: {
  kind: WeatherIconKind;
  className?: string;
}) {
  switch (kind) {
    case 'sun':
      return <Sun className={className} aria-hidden="true" />;
    case 'cloud-sun':
      return <CloudSun className={className} aria-hidden="true" />;
    case 'cloud-rain':
      return <CloudRain className={className} aria-hidden="true" />;
    case 'cloud-lightning':
      return <CloudLightning className={className} aria-hidden="true" />;
    case 'snowflake':
      return <Snowflake className={className} aria-hidden="true" />;
    case 'flame':
      return <Flame className={className} aria-hidden="true" />;
    case 'wind':
    default:
      return <Wind className={className} aria-hidden="true" />;
  }
}

interface WeatherModalViewProps {
  weather: ActiveWeatherState;
  currentLocationTemp: number;
  isCurrentLocationIndoor: boolean;
  devMode: boolean;
  onRerollWeather: () => void;
}

export function WeatherModalView({
  weather,
  currentLocationTemp,
  isCurrentLocationIndoor,
  devMode,
  onRerollWeather,
}: WeatherModalViewProps) {
  const def = getWeatherEventById(weather.eventId);
  const outdoorShift = getWeatherTempShift(false, weather);
  const indoorShift = getWeatherTempShift(true, weather);
  const modifiers = getFormattedWeatherModifiers(weather);

  return (
    <div className="cell-scroll flex flex-1 min-h-0 flex-col gap-4 overflow-y-auto pr-0.5">
      {/* Active Morning Weather Summary */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)] p-4">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--accent-primary)] bg-[var(--surface-cell)] shadow-[var(--glow-btn)]">
              <WeatherIcon kind={def.icon} className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[var(--ink-muted)]">
                Day {weather.day} Morning Forecast
              </div>
              <h3 className="truncate text-lg font-bold leading-snug">{def.name}</h3>
              <p className="text-xs text-[var(--ink-secondary)]">
                Mood: <strong className="font-semibold">{def.moodName}</strong>
              </p>
            </div>
          </div>

          {devMode && (
            <button
              type="button"
              onClick={onRerollWeather}
              className="gel-btn-secondary inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Roll New Weather</span>
            </button>
          )}
        </div>

        <p className="mt-3 text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-sm">
          {def.moodSummary}
        </p>

        {/* Temperature Shift Grid */}
        <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-cell)] px-3 py-2.5">
            <div className="flex items-center gap-1 text-[11px] font-semibold text-[var(--ink-muted)]">
              <Thermometer className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
              <span>Current Area ({isCurrentLocationIndoor ? 'Indoor' : 'Outdoor'})</span>
            </div>
            <div className="mt-1 text-base font-bold tabular-nums">
              {currentLocationTemp}°F
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-cell)] px-3 py-2.5">
            <div className="text-[11px] font-semibold text-[var(--ink-muted)]">
              Outdoor Shift
            </div>
            <div className="mt-1 text-base font-bold tabular-nums">
              {formatSignedTemp(outdoorShift)}
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-cell)] px-3 py-2.5">
            <div className="text-[11px] font-semibold text-[var(--ink-muted)]">
              Indoor Shift
            </div>
            <div className="mt-1 text-base font-bold tabular-nums">
              {formatSignedTemp(indoorShift)}
            </div>
          </div>
        </div>

        {/* Applied Morning Mood Modifiers */}
        <div className="mt-3.5">
          <div className="mb-1.5 text-xs font-bold text-[var(--ink-secondary)]">
            Morning Mood Modifiers
          </div>
          <div className="flex flex-wrap gap-2">
            {modifiers.map((mod) => (
              <span
                key={mod.cellId}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-cell)] px-2.5 py-1 text-xs font-bold tabular-nums"
              >
                {mod.formatted}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Weather Almanac Reference */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs font-bold text-[var(--ink-secondary)]">
          <span>Possible Morning Weather Events</span>
          <span className="font-normal text-[var(--ink-muted)]">
            Rolls automatically each Dawn-1
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {WEATHER_EVENTS.map((ev) => {
            const isActive = ev.id === weather.eventId;
            return (
              <div
                key={ev.id}
                className={`flex items-start gap-2.5 rounded-xl border p-3 ${
                  isActive
                    ? 'border-[var(--accent-primary)] bg-[var(--surface-cell-hover)] shadow-[var(--glow-btn)]'
                    : 'border-[var(--border-subtle)] bg-[var(--surface-slot)]'
                }`}
              >
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-cell)]">
                  <WeatherIcon kind={ev.icon} className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-bold sm:text-sm">
                      {ev.name}
                    </span>
                    <span className="shrink-0 text-[11px] font-semibold tabular-nums text-[var(--ink-muted)]">
                      {formatSignedTemp(ev.outdoorTempDelta)}
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--ink-muted)]">
                    Mood: {ev.moodName} · Indoor {formatSignedTemp(ev.indoorTempDelta)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
