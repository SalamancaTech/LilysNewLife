import { AlertTriangle, Loader2, RotateCcw, Send, Sparkles } from 'lucide-react';
import { getIntentById, getStanceById } from '../../data/stanceMatrix';
import type {
  IntentId,
  StanceId,
  StanceMatrixChoice,
  StanceMatrixResult,
} from '../../types/game';

interface StanceMatrixActionCellProps {
  selectedStance: StanceId | null;
  selectedIntent: IntentId | null;
  isLoading: boolean;
  error: string | null;
  result: StanceMatrixResult | null;
  onSubmit: () => void;
  onChooseOption: (option: StanceMatrixChoice) => void;
  onReset: () => void;
}

/**
 * Cell 16: Dynamic Stance Matrix submission & 5 AI-generated choice options.
 * - Shows a Submit button ONLY when both a Stance (Cell 15) and Intent (Cell 17)
 *   have been selected and not yet submitted.
 * - Once submitted, the Submit button disappears and Cell 16 displays the 5
 *   AI-generated choices tailored to the pair and current scene/NPC.
 */
export function StanceMatrixActionCell({
  selectedStance,
  selectedIntent,
  isLoading,
  error,
  result,
  onSubmit,
  onChooseOption,
  onReset,
}: StanceMatrixActionCellProps) {
  const stanceDef = getStanceById(selectedStance);
  const intentDef = getIntentById(selectedIntent);
  const bothSelected = Boolean(stanceDef && intentDef);

  return (
    <section
      data-cell-id={16}
      data-cell-slot="control"
      aria-label="Cell 16: Stance Matrix Actions"
      className="game-cell relative flex h-full w-full min-h-0 min-w-0 flex-col overflow-hidden p-2"
    >
      {/* Compact Header */}
      <div
        data-cell-layer="header"
        className="mb-1 flex shrink-0 items-center justify-between gap-2 text-[11px] leading-none"
      >
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="font-bold tabular-nums opacity-80">16</span>
          <span className="truncate font-bold opacity-85">
            {result
              ? `${stanceDef?.label ?? result.stanceId.toUpperCase()} × ${intentDef?.label ?? result.intentId.toUpperCase()}`
              : 'Actions'}
          </span>
        </div>

        {(result || error) && !isLoading && (
          <button
            type="button"
            onClick={onReset}
            title="Clear options and pick a new Stance & Intent"
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-control)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--ink-primary)]"
          >
            <RotateCcw className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Main Content Area */}
      <div className="flex flex-1 min-h-0 flex-col justify-center overflow-hidden">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center gap-1.5 text-center">
            <Loader2
              className="h-5 w-5 animate-spin text-[var(--accent-primary)]"
              aria-hidden="true"
            />
            <span className="text-xs font-bold text-[var(--ink-primary)]">
              Weighing {stanceDef?.label} × {intentDef?.label}…
            </span>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center gap-2 px-2 text-center">
            <div className="flex items-center gap-1.5 text-xs font-bold text-rose-600 dark:text-rose-300">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="line-clamp-2">{error}</span>
            </div>
            {bothSelected && (
              <button
                type="button"
                onClick={onSubmit}
                className="gel-btn inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-bold"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Retry</span>
              </button>
            )}
          </div>
        ) : result ? (
          /* Submitted State: Submit button is gone — show the 5 AI options */
          <div className="cell-scroll flex flex-1 min-h-0 flex-col gap-1 overflow-y-auto pr-0.5">
            {result.npcPreferenceNote && (
              <div className="flex items-center gap-1 px-1 text-[10px] font-semibold text-[var(--ink-muted)]">
                <Sparkles className="h-3 w-3 shrink-0 opacity-80" aria-hidden="true" />
                <span className="truncate">{result.npcPreferenceNote}</span>
              </div>
            )}

            {result.options.map((opt, index) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChooseOption(opt)}
                title={`${opt.subtext} (${opt.statFocus})`}
                className="group flex w-full shrink-0 cursor-pointer items-start justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-slot)] px-2.5 py-1.5 text-left transition-colors hover:border-[var(--accent-primary)] hover:bg-[var(--surface-cell-hover)]"
              >
                <div className="flex min-w-0 items-start gap-1.5">
                  <span className="mt-0.5 shrink-0 text-[10px] font-extrabold tabular-nums text-[var(--ink-muted)] group-hover:text-[var(--ink-primary)]">
                    {index + 1}.
                  </span>
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold leading-snug text-[var(--ink-primary)]">
                      {opt.text}
                    </div>
                    <div className="truncate text-[9px] text-[var(--ink-muted)]">
                      {opt.subtext}
                    </div>
                  </div>
                </div>

                <span
                  className={`mt-0.5 shrink-0 text-[9px] font-extrabold tracking-wide uppercase ${
                    opt.alignment === 'bonus'
                      ? 'text-emerald-600 dark:text-emerald-300'
                      : opt.alignment === 'penalty'
                        ? 'text-rose-600 dark:text-rose-300'
                        : 'text-[var(--ink-muted)]'
                  }`}
                >
                  {opt.statFocus}
                </span>
              </button>
            ))}
          </div>
        ) : bothSelected ? (
          /* Ready State: Both Stance & Intent selected — show Submit button */
          <div className="flex flex-col items-center justify-center gap-1.5 text-center">
            <span className="text-[11px] font-bold tracking-wide text-[var(--ink-secondary)]">
              {stanceDef?.label} × {intentDef?.label}
            </span>
            <button
              type="button"
              onClick={onSubmit}
              className="gel-btn inline-flex cursor-pointer items-center gap-2 rounded-xl px-6 py-2 text-sm font-bold"
            >
              <Send className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Submit</span>
            </button>
          </div>
        ) : (
          /* Waiting State: Only show Submit when both wheels have a selection */
          <div className="flex flex-col items-center justify-center gap-1 px-2 text-center">
            <span className="text-xs font-semibold text-[var(--ink-muted)]">
              {!stanceDef && !intentDef
                ? 'Choose a Stance (15) & Intent (17)'
                : !stanceDef
                  ? `Intent: ${intentDef?.label} — now choose a Stance (15)`
                  : `Stance: ${stanceDef.label} — now choose an Intent (17)`}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
