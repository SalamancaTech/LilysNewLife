import { useState } from 'react';
import { HardDrive, Save, Trash2 } from 'lucide-react';
import { TIME_STAGES } from '../data/gameConfig';
import { getLocationById, getSubLocationById } from '../data/locations';
import type { SaveSlotRecord } from '../types/game';
import {
  AUTO_SAVE_SLOT_ID,
  formatSaveTimestamp,
  MANUAL_SAVE_SLOT_IDS,
} from '../utils/saveStorage';

interface SaveLoadModalViewProps {
  mode: 'save' | 'load';
  saveSlots: Record<string, SaveSlotRecord>;
  onSaveSlot: (slotId: string, label: string) => void;
  onLoadSlot: (slot: SaveSlotRecord) => void;
  onDeleteSlot: (slotId: string) => void;
}

export function SaveLoadModalView({
  mode,
  saveSlots,
  onSaveSlot,
  onLoadSlot,
  onDeleteSlot,
}: SaveLoadModalViewProps) {
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const autoSaveRecord = saveSlots[AUTO_SAVE_SLOT_ID];

  const renderSlotSummary = (record: SaveSlotRecord) => {
    const { snapshot } = record;
    const loc = getLocationById(snapshot.activeLocation.locationId);
    const sub = getSubLocationById(loc, snapshot.activeLocation.subLocationId);
    const stage = TIME_STAGES[snapshot.stageIndex] ?? TIME_STAGES[1];
    return (
      <div className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--ink-muted)] tabular-nums">
        <span>Day {snapshot.day}</span>
        <span aria-hidden="true">·</span>
        <span>{stage.name}</span>
        <span aria-hidden="true">·</span>
        <span className="truncate">
          {loc.name} ({sub.name})
        </span>
        <span aria-hidden="true">·</span>
        <span>${snapshot.finances.balance.toLocaleString()}</span>
      </div>
    );
  };

  return (
    <div className="flex flex-1 min-h-0 flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-secondary)]">
        <span className="flex items-center gap-1.5">
          <HardDrive className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
          <span>
            {mode === 'save'
              ? 'Choose a slot to store your current stats, relationships, wallet, and location.'
              : 'Select a saved slot from browser storage to resume your playthrough.'}
          </span>
        </span>
        {statusMessage && (
          <span className="font-semibold text-[var(--ink-primary)]">{statusMessage}</span>
        )}
      </div>

      <div className="cell-scroll flex flex-1 min-h-0 flex-col gap-2.5 overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)] p-3">
        {/* Auto-Save Slot (Shown in Load mode when present) */}
        {mode === 'load' && autoSaveRecord && (
          <div className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--accent-primary)] bg-[var(--surface-cell-hover)] p-3.5 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold">Auto-Save</span>
                <span className="text-[11px] text-[var(--ink-muted)]">
                  · {formatSaveTimestamp(autoSaveRecord.savedAt)}
                </span>
              </div>
              <div className="mt-1">{renderSlotSummary(autoSaveRecord)}</div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => onLoadSlot(autoSaveRecord)}
                className="gel-btn whitespace-nowrap shrink-0 cursor-pointer rounded-lg px-4 py-1.5 text-xs font-semibold"
              >
                Load
              </button>
            </div>
          </div>
        )}

        {/* 5 Manual Save Slots */}
        {MANUAL_SAVE_SLOT_IDS.map((slotId, index) => {
          const slotLabel = `Save Slot ${index + 1}`;
          const record = saveSlots[slotId];
          const isConfirmingDelete = confirmDeleteId === slotId;

          return (
            <div
              key={slotId}
              className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-cell)] p-3.5 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold tabular-nums">{slotLabel}</span>
                  <span className="text-[11px] text-[var(--ink-muted)]">
                    · {record ? formatSaveTimestamp(record.savedAt) : 'Empty slot'}
                  </span>
                </div>
                <div className="mt-1">
                  {record ? (
                    renderSlotSummary(record)
                  ) : (
                    <span className="text-xs text-[var(--ink-muted)]">
                      No saved progress in this slot yet.
                    </span>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {mode === 'save' ? (
                  <button
                    type="button"
                    onClick={() => {
                      onSaveSlot(slotId, slotLabel);
                      setConfirmDeleteId(null);
                      setStatusMessage(`Saved to ${slotLabel}.`);
                    }}
                    className="gel-btn inline-flex whitespace-nowrap shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold"
                  >
                    <Save className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{record ? 'Overwrite' : 'Save'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!record}
                    onClick={() => record && onLoadSlot(record)}
                    className={`whitespace-nowrap shrink-0 rounded-lg px-4 py-1.5 text-xs font-semibold ${
                      record
                        ? 'gel-btn cursor-pointer'
                        : 'cursor-not-allowed border border-[var(--border-subtle)] bg-[var(--surface-slot)] opacity-45'
                    }`}
                  >
                    Load
                  </button>
                )}

                {record && (
                  <button
                    type="button"
                    onClick={() => {
                      if (isConfirmingDelete) {
                        onDeleteSlot(slotId);
                        setConfirmDeleteId(null);
                        setStatusMessage(`Deleted ${slotLabel}.`);
                      } else {
                        setConfirmDeleteId(slotId);
                      }
                    }}
                    aria-label={`Delete ${slotLabel}`}
                    className="gel-btn-secondary inline-flex whitespace-nowrap shrink-0 cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isConfirmingDelete ? 'Confirm' : 'Delete'}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
