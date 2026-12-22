import { Wallet } from 'lucide-react';
import type { FinanceState } from '../types/game';

interface FinancesModalViewProps {
  finances: FinanceState;
  devMode: boolean;
  onAdjustBalance: (delta: number, label: string) => void;
}

const DEV_DELTAS = [
  { delta: -50, label: '-$50' },
  { delta: -10, label: '-$10' },
  { delta: 10, label: '+$10' },
  { delta: 50, label: '+$50' },
] as const;

export function FinancesModalView({
  finances,
  devMode,
  onAdjustBalance,
}: FinancesModalViewProps) {
  return (
    <div className="flex flex-1 min-h-0 flex-col gap-4">
      {/* Balance Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)] p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-cell)] bg-[var(--surface-cell)]">
            <Wallet className="h-5 w-5 opacity-85" aria-hidden="true" />
          </div>
          <div>
            <div className="text-xs font-semibold text-[var(--ink-muted)]">
              Available Balance
            </div>
            <div className="text-2xl font-bold tabular-nums sm:text-3xl">
              ${finances.balance.toLocaleString()}
            </div>
          </div>
        </div>

        <p className="max-w-xs text-xs leading-relaxed text-[var(--ink-secondary)]">
          Used for purchasing items and clothing across town, which in turn shapes Lily&apos;s
          Social Class impression.
        </p>
      </div>

      {/* Optional Dev Mode Quick Balance Adjustments */}
      {devMode && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-cell)] px-4 py-2.5">
          <span className="text-xs font-semibold text-[var(--ink-secondary)]">
            Developer Mode · Adjust Wallet
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {DEV_DELTAS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() =>
                  onAdjustBalance(
                    item.delta,
                    item.delta > 0 ? 'Dev Cash Adjustment' : 'Dev Expense Test'
                  )
                }
                className="gel-btn-secondary whitespace-nowrap shrink-0 cursor-pointer rounded-lg px-3 py-1 text-xs font-semibold tabular-nums"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Transaction Ledger */}
      <div className="cell-scroll flex flex-1 min-h-0 flex-col gap-2 overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-slot)] p-3">
        <div className="px-1 text-xs font-semibold text-[var(--ink-muted)]">
          Recent Activity
        </div>

        {finances.transactions.length === 0 ? (
          <p className="py-8 text-center text-xs text-[var(--ink-muted)]">
            No transactions recorded yet.
          </p>
        ) : (
          finances.transactions.map((entry) => (
            <div
              key={entry.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-cell)] px-3.5 py-2.5"
            >
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold">{entry.label}</div>
                <div className="text-[11px] text-[var(--ink-muted)] tabular-nums">
                  Day {entry.day} · {entry.stageName}
                </div>
              </div>
              <span className="shrink-0 text-sm font-bold tabular-nums">
                {entry.amount >= 0 ? `+$${entry.amount}` : `-$${Math.abs(entry.amount)}`}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
