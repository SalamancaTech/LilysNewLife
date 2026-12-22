import { useMemo, useState } from 'react';
import { ArrowLeft, ChevronRight, Compass, MapPin, Search } from 'lucide-react';
import { GAME_LOCATIONS, getLocationById, getSubLocationById } from '../data/locations';
import type { ActiveLocationState } from '../types/game';

interface MapModalViewProps {
  activeLocation: ActiveLocationState;
  onSelectLocation: (locationId: number, subLocationId: string) => void;
}

/**
 * Cell 18 (Map) modal body:
 * Lists all 21 Main Locations with an interactive Sub-Locations submenu for
 * whichever location is selected.
 */
export function MapModalView({
  activeLocation,
  onSelectLocation,
}: MapModalViewProps) {
  const [selectedLocationId, setSelectedLocationId] = useState<number>(
    activeLocation.locationId
  );
  const [mobileShowSubmenu, setMobileShowSubmenu] = useState(false);
  const [query, setQuery] = useState('');

  const filteredLocations = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return GAME_LOCATIONS;
    return GAME_LOCATIONS.filter(
      (loc) =>
        loc.name.toLowerCase().includes(trimmed) ||
        (loc.subtitle && loc.subtitle.toLowerCase().includes(trimmed)) ||
        String(loc.id) === trimmed ||
        loc.subLocations.some((sub) => sub.name.toLowerCase().includes(trimmed))
    );
  }, [query]);

  const selectedLocation = getLocationById(selectedLocationId);
  const currentLocation = getLocationById(activeLocation.locationId);
  const currentSubLocation = getSubLocationById(
    currentLocation,
    activeLocation.subLocationId
  );

  return (
    <div className="flex flex-1 min-h-0 flex-col gap-3">
      {/* Quiet Current Location Breadcrumb & Search */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex min-w-0 items-center gap-1.5 text-xs text-[var(--ink-secondary)] sm:text-sm">
          <MapPin className="h-3.5 w-3.5 shrink-0 opacity-80" aria-hidden="true" />
          <span className="truncate">
            Current: <strong className="font-semibold">{currentLocation.name}</strong>
            <span aria-hidden="true"> · </span>
            <span>{currentSubLocation.name}</span>
          </span>
        </p>

        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 opacity-65"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter locations or areas..."
            aria-label="Filter locations or sub-locations"
            className="gel-control w-full rounded-lg py-1.5 pr-3 pl-8 text-xs outline-none sm:text-sm"
          />
        </div>
      </div>

      {/* Master-Detail Layout: Main Locations (Left) -> Sub-Locations Submenu (Right) */}
      <div className="grid flex-1 min-h-0 grid-cols-1 gap-3 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        {/* Main Locations List */}
        <div
          className={`cell-scroll flex min-h-0 flex-col gap-1.5 overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)] p-2.5 ${
            mobileShowSubmenu ? 'hidden md:flex' : 'flex'
          }`}
        >
          <div className="flex items-center justify-between px-2 pb-1 text-xs font-semibold text-[var(--ink-muted)]">
            <span>Main Locations</span>
            <span className="tabular-nums">{filteredLocations.length} / 21</span>
          </div>

          {filteredLocations.length === 0 ? (
            <p className="py-8 text-center text-xs text-[var(--ink-muted)]">
              No locations match &ldquo;{query}&rdquo;.
            </p>
          ) : (
            filteredLocations.map((location) => {
              const isSelected = location.id === selectedLocation.id;
              const isCurrent = location.id === activeLocation.locationId;
              return (
                <button
                  key={location.id}
                  type="button"
                  onClick={() => {
                    setSelectedLocationId(location.id);
                    setMobileShowSubmenu(true);
                  }}
                  aria-current={isSelected ? 'true' : undefined}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-colors duration-150 ${
                    isSelected
                      ? 'border-[var(--accent-primary)] bg-[var(--surface-cell-hover)] shadow-[var(--glow-btn)]'
                      : 'border-transparent bg-[var(--surface-cell)] hover:border-[var(--border-subtle)] hover:bg-[var(--surface-cell-hover)]'
                  }`}
                >
                  <div className="flex min-w-0 items-baseline gap-2">
                    <span className="w-6 shrink-0 text-xs font-bold tabular-nums opacity-75">
                      {String(location.id).padStart(2, '0')}.
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold leading-snug">
                        {location.name}
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-[var(--ink-muted)]">
                        {location.subtitle && (
                          <>
                            <span className="truncate">{location.subtitle}</span>
                            <span aria-hidden="true">·</span>
                          </>
                        )}
                        <span className="tabular-nums shrink-0">
                          {location.subLocations.length} areas
                        </span>
                        {isCurrent && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-[var(--ink-primary)]">
                              Current
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <ChevronRight className="h-4 w-4 shrink-0 opacity-65" aria-hidden="true" />
                </button>
              );
            })
          )}
        </div>

        {/* Sub-Locations Submenu Panel */}
        <div
          className={`cell-scroll flex min-h-0 flex-col gap-2 overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)] p-3 ${
            mobileShowSubmenu ? 'flex' : 'hidden md:flex'
          }`}
        >
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2">
            <div className="min-w-0">
              <button
                type="button"
                onClick={() => setMobileShowSubmenu(false)}
                className="mb-1 inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[var(--ink-secondary)] hover:underline md:hidden"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>All Locations</span>
              </button>
              <h3 className="truncate text-base font-bold leading-snug">
                <span className="tabular-nums opacity-75">
                  {String(selectedLocation.id).padStart(2, '0')}.{' '}
                </span>
                {selectedLocation.name}
              </h3>
              <p className="text-xs text-[var(--ink-muted)]">
                {selectedLocation.subtitle ? `${selectedLocation.subtitle} · ` : ''}
                {selectedLocation.subLocations.length} sub-locations
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {selectedLocation.subLocations.map((sub) => {
              const isCurrentArea =
                selectedLocation.id === activeLocation.locationId &&
                sub.id === activeLocation.subLocationId;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => onSelectLocation(selectedLocation.id, sub.id)}
                  className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-all duration-150 ${
                    isCurrentArea
                      ? 'border-[var(--accent-primary)] bg-[var(--surface-cell-hover)] shadow-[var(--glow-btn)]'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-cell)] hover:border-[var(--accent-primary)] hover:bg-[var(--surface-cell-hover)]'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2 text-sm font-semibold">
                    <span className="w-5 shrink-0 text-xs font-bold tabular-nums opacity-70">
                      {sub.number}.
                    </span>
                    <span className="truncate">{sub.name}</span>
                  </span>
                  <span className="shrink-0 text-xs font-semibold text-[var(--ink-secondary)]">
                    {isCurrentArea ? 'Here' : 'Travel'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

interface SubLocationsModalViewProps {
  activeLocation: ActiveLocationState;
  onSelectSubLocation: (subLocationId: string) => void;
  onOpenFullMap: () => void;
}

/**
 * Cell 19 (Areas / Sub-Locations) modal body:
 * Shows only the sub-locations belonging to the current main location.
 */
export function SubLocationsModalView({
  activeLocation,
  onSelectSubLocation,
  onOpenFullMap,
}: SubLocationsModalViewProps) {
  const currentLocation = getLocationById(activeLocation.locationId);
  const currentSubLocation = getSubLocationById(
    currentLocation,
    activeLocation.subLocationId
  );

  return (
    <div className="flex flex-1 min-h-0 flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-base font-bold">
            <Compass className="h-4 w-4 shrink-0 opacity-85" aria-hidden="true" />
            <span className="truncate">
              <span className="tabular-nums opacity-75">
                {String(currentLocation.id).padStart(2, '0')}.{' '}
              </span>
              {currentLocation.name}
            </span>
          </div>
          <p className="text-xs text-[var(--ink-muted)]">
            {currentLocation.subtitle ? `${currentLocation.subtitle} · ` : ''}
            Currently in <strong className="text-[var(--ink-secondary)]">{currentSubLocation.name}</strong>
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenFullMap}
          className="gel-btn-secondary whitespace-nowrap shrink-0 cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold"
        >
          Open Full Map
        </button>
      </div>

      <div className="cell-scroll grid flex-1 min-h-0 content-start grid-cols-1 gap-2.5 overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)] p-3 sm:grid-cols-2">
        {currentLocation.subLocations.map((sub) => {
          const isCurrent = sub.id === activeLocation.subLocationId;
          return (
            <button
              key={sub.id}
              type="button"
              onClick={() => onSelectSubLocation(sub.id)}
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-all duration-150 ${
                isCurrent
                  ? 'border-[var(--accent-primary)] bg-[var(--surface-cell-hover)] shadow-[var(--glow-btn)]'
                  : 'border-[var(--border-subtle)] bg-[var(--surface-cell)] hover:border-[var(--accent-primary)] hover:bg-[var(--surface-cell-hover)]'
              }`}
            >
              <span className="flex min-w-0 items-center gap-2 text-sm font-semibold">
                <span className="w-5 shrink-0 text-xs font-bold tabular-nums opacity-75">
                  {sub.number}.
                </span>
                <span className="truncate">{sub.name}</span>
              </span>
              <span className="shrink-0 text-xs font-semibold text-[var(--ink-secondary)]">
                {isCurrent ? 'Current' : 'Go'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
