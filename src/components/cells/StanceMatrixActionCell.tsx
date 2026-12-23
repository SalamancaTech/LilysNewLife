import {
  AlertTriangle,
  Loader2,
  RotateCcw,
  Send,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import type { Day1ContextualPanelConfig } from '../../data/day1Path';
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
  contextualPanel?: Day1ContextualPanelConfig | null;
  onContextualAction?: (actionId: string) => void;
  onUseScriptedFallback?: () => void;
  onOpenAiSettings?: () => void;
  onSubmit: () => void;
  onChooseOption: (option: StanceMatrixChoice) => void;
  onReset: () => void;
}

/**
 * Cell 16: Contextual Action Hub & Dynamic Stance Matrix submission panel.
 * - During Day 1 scripted milestone gates (Archetype mirror, Closet, Kitchen buffs,
 *   Uniform check, Evening venue/room picks), renders clean direct action buttons.
 * - During social / skill-check beats and Free Roam, shows Submit ONLY when both
 *   Stance (15) and Intent (17) are selected, then replaces Submit with the 5 AI
 *   (or scripted offline fallback) choices.
 */
export function StanceMatrixActionCell({
  selectedStance,
  selectedIntent,
  isLoading,
  error,
  result,
  contextualPanel,
  onContextualAction,
  onUseScriptedFallback,
  onOpenAiSettings,
  onSubmit,
  onChooseOption,
  onReset,
}: StanceMatrixActionCellProps) {
  const stanceDef = getStanceById(selectedStance);
  const intentDef = getIntentById(selectedIntent);
  const bothSelected = Boolean(stanceDef && intentDef);

  const isScriptedGate =
    contextualPanel &&
    (contextualPanel.mode === 'scripted' || contextualPanel.mode === 'travel');

  const headerLabel = result
    ? `${stanceDef?.label ?? result.stanceId.toUpperCase()} × ${intentDef?.label ?? result.intentId.toUpperCase()}`
    : contextualPanel
      ? contextualPanel.headerTitle
      : 'Actions';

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
          <span className="truncate font-bold opacity-85">{headerLabel}</span>
        </div>

        {(result || error) && !isLoading && !isScriptedGate && (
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
        {isScriptedGate ? (
          <div className="cell-scroll flex flex-1 min-h-0 flex-col gap-1.5 overflow-y-auto pr-0.5">
            {contextualPanel.helperText && (
              <p className="px-0.5 text-[11px] leading-snug text-[var(--ink-secondary)]">
                {contextualPanel.helperText}
              </p>
            )}
            <div
              className={`grid gap-1.5 ${
                contextualPanel.actions.length >= 4
                  ? 'grid-cols-1 sm:grid-cols-2'
                  : 'grid-cols-1'
              }`}
            >
              {contextualPanel.actions.map((action) => (
                <button
                  key={action.id}
                  type="button"
                  disabled={action.disabled}
                  onClick={() => onContextualAction?.(action.id)}
                  className={`flex w-full flex-col items-start gap-0.5 rounded-lg border px-2.5 py-1.5 text-left transition-colors ${
                    action.disabled
                      ? 'cursor-not-allowed border-[var(--border-subtle)] bg-[var(--surface-slot)] opacity-55'
                      : action.accent === 'success'
                        ? 'cursor-pointer border-emerald-500/60 bg-emerald-500/12 hover:bg-emerald-500/20'
                        : action.accent === 'secondary'
                          ? 'cursor-pointer border-[var(--border-subtle)] bg-[var(--surface-slot)] hover:border-[var(--accent-primary)] hover:bg-[var(--surface-cell-hover)]'
                          : 'cursor-pointer border-[var(--accent-primary)]/70 bg-[var(--surface-control)] hover:border-[var(--accent-primary)] hover:bg-[var(--surface-cell-hover)]'
                  }`}
                >
                  <span className="text-[11px] font-bold leading-snug text-[var(--ink-primary)]">
                    {action.label}
                  </span>
                  {action.subtext && (
                    <span className="text-[10px] leading-tight text-[var(--ink-muted)]">
                      {action.subtext}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        ) : isLoading ? (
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
            <div className="flex items-start gap-1.5 text-[11px] font-bold leading-snug text-rose-600 dark:text-rose-300">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="line-clamp-3">{error}</span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {bothSelected && onUseScriptedFallback && (
                <button
                  type="button"
                  onClick={onUseScriptedFallback}
                  className="gel-btn inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-bold"
                >
                  <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>Scripted Choices</span>
                </button>
              )}
              {onOpenAiSettings && (
                <button
                  type="button"
                  onClick={onOpenAiSettings}
                  className="gel-btn-secondary inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-bold"
                >
                  <SlidersHorizontal className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>AI Settings</span>
                </button>
              )}
              {bothSelected && (
                <button
                  type="button"
                  onClick={onSubmit}
                  className="gel-btn-secondary inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-bold"
                >
                  <RotateCcw className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>Retry</span>
                </button>
              )}
            </div>
          </div>
        ) : result ? (
          /* Submitted State: Submit button is gone — show the 5 AI / scripted options */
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
            {contextualPanel?.actions && contextualPanel.actions.length > 0 && (
              <div className="mt-0.5 flex flex-wrap justify-center gap-1.5">
                {contextualPanel.actions.map((action) => (
                  <button
                    key={action.id}
                    type="button"
                    onClick={() => onContextualAction?.(action.id)}
                    className="cursor-pointer text-[11px] font-semibold text-[var(--ink-secondary)] underline-offset-2 hover:text-[var(--ink-primary)] hover:underline"
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Waiting State: Only show Submit when both wheels have a selection */
          <div className="flex flex-col items-center justify-center gap-1.5 px-2 text-center">
            {contextualPanel?.helperText && (
              <span className="text-[11px] leading-snug text-[var(--ink-secondary)]">
                {contextualPanel.helperText}
              </span>
            )}
            <span className="text-xs font-semibold text-[var(--ink-muted)]">
              {!stanceDef && !intentDef
                ? 'Choose a Stance (15) & Intent (17)'
                : !stanceDef
                  ? `Intent: ${intentDef?.label} — now choose a Stance (15)`
                  : `Stance: ${stanceDef.label} — now choose an Intent (17)`}
            </span>
            {contextualPanel?.actions && contextualPanel.actions.length > 0 && (
              <div className="mt-0.5 flex flex-wrap justify-center gap-1.5">
                {contextualPanel.actions.map((action) => (
                  <button
                    key={action.id}
                    type="button"
                    onClick={() => onContextualAction?.(action.id)}
                    className="gel-btn-secondary cursor-pointer rounded-lg px-3 py-1 text-[11px] font-bold"
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
