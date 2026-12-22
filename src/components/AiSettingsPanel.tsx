import { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Loader2,
  RefreshCw,
  Server,
  Sparkles,
} from 'lucide-react';
import { AI_MODEL_OPTIONS, LOCAL_SERVER_PRESETS } from '../data/gameConfig';
import type { AiModelId, AiProviderId, GameSettings } from '../types/game';
import { normalizeLocalEndpoint, probeLocalLlmServer } from '../utils/stanceMatrixAi';

interface AiSettingsPanelProps {
  idPrefix: string;
  settings: GameSettings;
  onChange: (patch: Partial<GameSettings>) => void;
}

type GuideTabId = 'lm-studio' | 'ollama' | 'other';

export function AiSettingsPanel({
  idPrefix,
  settings,
  onChange,
}: AiSettingsPanelProps) {
  const [testing, setTesting] = useState(false);
  const [probeError, setProbeError] = useState<string | null>(null);
  const [probeSuccess, setProbeSuccess] = useState<string | null>(null);
  const [detectedModels, setDetectedModels] = useState<string[]>([]);
  const [guideOpen, setGuideOpen] = useState(false);
  const [guideTab, setGuideTab] = useState<GuideTabId>('lm-studio');

  const selectedGeminiMeta =
    AI_MODEL_OPTIONS.find((opt) => opt.value === settings.aiModel) ??
    AI_MODEL_OPTIONS[0];

  const handleSelectProvider = (provider: AiProviderId) => {
    setProbeError(null);
    setProbeSuccess(null);
    onChange({ aiProvider: provider });
  };

  const handleApplyPreset = (endpoint: string) => {
    setProbeError(null);
    setProbeSuccess(null);
    setDetectedModels([]);
    onChange({ localEndpoint: endpoint });
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setProbeError(null);
    setProbeSuccess(null);

    try {
      const normalized = normalizeLocalEndpoint(settings.localEndpoint);
      if (normalized !== settings.localEndpoint) {
        onChange({ localEndpoint: normalized });
      }
      const result = await probeLocalLlmServer(normalized);
      setDetectedModels(result.models);

      if (result.models.length > 0) {
        if (!settings.localModel.trim() || !result.models.includes(settings.localModel)) {
          onChange({ localModel: result.models[0] });
        }
        setProbeSuccess(
          `Connected! Detected ${result.models.length} loaded ${
            result.models.length === 1 ? 'model' : 'models'
          }.`
        );
      } else {
        setProbeSuccess(
          'Server reachable, but no model is currently loaded. Load a model in your local server and test again.'
        );
      }
    } catch (err) {
      setDetectedModels([]);
      setProbeError(
        err instanceof Error ? err.message : 'Unable to reach local server.'
      );
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 text-left">
      {/* Provider Switcher */}
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-bold tracking-wide uppercase text-[var(--ink-muted)]">
          AI Provider
        </span>
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="AI Provider">
          <button
            type="button"
            role="radio"
            aria-checked={settings.aiProvider === 'local'}
            onClick={() => handleSelectProvider('local')}
            className={`flex flex-col items-start gap-1 rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer ${
              settings.aiProvider === 'local'
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/14 shadow-xs'
                : 'border-[var(--panel-border)] bg-[var(--surface-soft)]/50 opacity-80 hover:opacity-100'
            }`}
          >
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--ink-primary)]">
              <Cpu className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>Local Server</span>
            </span>
            <span className="text-[11px] leading-snug text-[var(--ink-muted)]">
              LM Studio, Ollama, KoboldCpp
            </span>
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={settings.aiProvider === 'gemini'}
            onClick={() => handleSelectProvider('gemini')}
            className={`flex flex-col items-start gap-1 rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer ${
              settings.aiProvider === 'gemini'
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/14 shadow-xs'
                : 'border-[var(--panel-border)] bg-[var(--surface-soft)]/50 opacity-80 hover:opacity-100'
            }`}
          >
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--ink-primary)]">
              <Sparkles className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>Gemini Server</span>
            </span>
            <span className="text-[11px] leading-snug text-[var(--ink-muted)]">
              Hosted Node backend
            </span>
          </button>
        </div>
      </div>

      {/* LOCAL LLM SETTINGS */}
      {settings.aiProvider === 'local' && (
        <div className="flex flex-col gap-3.5">
          {/* Quick Presets */}
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-[var(--ink-secondary)]">
              Quick Presets
            </span>
            <div className="flex flex-wrap gap-1.5">
              {LOCAL_SERVER_PRESETS.map((preset) => {
                const isActive =
                  settings.localEndpoint.trim().replace(/\/+$/, '') === preset.endpoint;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleApplyPreset(preset.endpoint)}
                    title={preset.note}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/15 text-[var(--ink-primary)]'
                        : 'border-[var(--panel-border)] bg-[var(--surface-soft)]/60 text-[var(--ink-secondary)] hover:border-[var(--accent-primary)]/60'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Local Endpoint URL */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={`${idPrefix}-local-endpoint`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--ink-secondary)]"
            >
              <Server className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>OpenAI-Compatible Server URL</span>
            </label>
            <div className="flex gap-2">
              <input
                id={`${idPrefix}-local-endpoint`}
                type="url"
                value={settings.localEndpoint}
                onChange={(e) => {
                  setProbeError(null);
                  setProbeSuccess(null);
                  onChange({ localEndpoint: e.target.value });
                }}
                placeholder="http://localhost:1234/v1"
                spellCheck={false}
                className="gel-control min-w-0 flex-1 rounded-lg px-3 py-2 text-sm outline-none"
              />
              <button
                type="button"
                onClick={handleTestConnection}
                disabled={testing}
                className="gel-btn-secondary inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                {testing ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{testing ? 'Testing…' : 'Test & Detect'}</span>
              </button>
            </div>

            {probeSuccess && (
              <p className="flex items-start gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-2 text-xs leading-snug text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{probeSuccess}</span>
              </p>
            )}

            {probeError && (
              <p className="flex items-start gap-1.5 rounded-lg border border-rose-500/35 bg-rose-500/10 px-2.5 py-2 text-xs leading-snug text-rose-700 dark:text-rose-300">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{probeError}</span>
              </p>
            )}
          </div>

          {/* Model Selection */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={`${idPrefix}-local-model`}
              className="text-sm font-semibold text-[var(--ink-secondary)]"
            >
              Local Model ID
            </label>

            {detectedModels.length > 0 && (
              <select
                aria-label="Detected local models"
                value={
                  detectedModels.includes(settings.localModel) ? settings.localModel : ''
                }
                onChange={(e) => onChange({ localModel: e.target.value })}
                className="gel-control w-full cursor-pointer rounded-lg px-3 py-2 text-sm outline-none"
              >
                <option value="">Auto (use first loaded model)</option>
                {detectedModels.map((modelId) => (
                  <option key={modelId} value={modelId}>
                    {modelId}
                  </option>
                ))}
              </select>
            )}

            <input
              id={`${idPrefix}-local-model`}
              type="text"
              value={settings.localModel}
              onChange={(e) => onChange({ localModel: e.target.value })}
              placeholder="Leave blank to auto-detect loaded model"
              spellCheck={false}
              className="gel-control w-full rounded-lg px-3 py-2 text-sm outline-none"
            />
            <p className="text-[11px] leading-relaxed text-[var(--ink-muted)]">
              Runs directly from your browser to your PC—works offline and on GitHub Pages with no API key required.
            </p>
          </div>

          {/* Content Tone shortcut synced with Game Settings */}
          <label
            htmlFor={`${idPrefix}-ai-nsfw-toggle`}
            className="flex items-center justify-between gap-3 rounded-xl border border-[var(--panel-border)] bg-[var(--surface-soft)]/50 px-3 py-2.5 cursor-pointer select-none"
          >
            <span className="flex flex-col">
              <span className="text-xs font-bold text-[var(--ink-secondary)]">
                Allow Mature / NSFW Themes
              </span>
              <span className="text-[11px] text-[var(--ink-muted)]">
                Synced with Game Settings; guides your local model&apos;s narrative tone
              </span>
            </span>
            <input
              id={`${idPrefix}-ai-nsfw-toggle`}
              type="checkbox"
              checked={settings.nsfwEnabled}
              onChange={(e) => onChange({ nsfwEnabled: e.target.checked })}
              className="h-4 w-4 shrink-0 cursor-pointer accent-[var(--accent-primary)]"
            />
          </label>

          {/* Collapsible Player Setup Guide */}
          <div className="overflow-hidden rounded-xl border border-[var(--panel-border)] bg-[var(--surface-soft)]/45">
            <button
              type="button"
              onClick={() => setGuideOpen((prev) => !prev)}
              aria-expanded={guideOpen}
              className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-xs font-bold text-[var(--ink-primary)] transition-colors hover:bg-[var(--surface-soft)]/80 cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>Player Setup Guide: Connect Your Own Local Server</span>
              </span>
              {guideOpen ? (
                <ChevronUp className="h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />
              )}
            </button>

            {guideOpen && (
              <div className="border-t border-[var(--panel-border)] px-3 py-3 text-xs leading-relaxed text-[var(--ink-secondary)]">
                <div className="mb-2.5 flex gap-1.5" role="tablist" aria-label="Server guides">
                  {(
                    [
                      { id: 'lm-studio', label: 'LM Studio' },
                      { id: 'ollama', label: 'Ollama' },
                      { id: 'other', label: 'KoboldCpp / Other' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={guideTab === tab.id}
                      onClick={() => setGuideTab(tab.id)}
                      className={`rounded-md px-2 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                        guideTab === tab.id
                          ? 'bg-[var(--accent-primary)] text-white'
                          : 'bg-[var(--surface-soft)] text-[var(--ink-secondary)] hover:opacity-100 opacity-80'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {guideTab === 'lm-studio' && (
                  <ol className="list-decimal space-y-1.5 pl-4">
                    <li>
                      Open <strong>LM Studio</strong> and load an instruction-tuned chat model (7B–14B+ recommended for reliable JSON and story voice).
                    </li>
                    <li>
                      Go to the <strong>Developer</strong> tab (Local Server) on the left sidebar.
                    </li>
                    <li>
                      Open <strong>Server Settings</strong> and switch <strong>Enable CORS</strong> to <strong>ON</strong>.
                    </li>
                    <li>
                      Click <strong>Start Server</strong> (default port <code className="rounded bg-black/10 px-1 py-0.5 font-mono text-[11px] dark:bg-white/10">1234</code>).
                    </li>
                    <li>
                      Click <strong>LM Studio</strong> above, then press <strong>Test &amp; Detect</strong> to verify the connection.
                    </li>
                  </ol>
                )}

                {guideTab === 'ollama' && (
                  <ol className="list-decimal space-y-1.5 pl-4">
                    <li>
                      Install <strong>Ollama</strong> and pull a model (for example:{' '}
                      <code className="rounded bg-black/10 px-1 py-0.5 font-mono text-[11px] dark:bg-white/10">
                        ollama pull qwen2.5:7b
                      </code>
                      ).
                    </li>
                    <li>
                      Enable browser access by starting Ollama with{' '}
                      <code className="rounded bg-black/10 px-1 py-0.5 font-mono text-[11px] dark:bg-white/10">
                        OLLAMA_ORIGINS=*
                      </code>{' '}
                      in your environment variables.
                    </li>
                    <li>
                      Click the <strong>Ollama</strong> preset above (
                      <code className="rounded bg-black/10 px-1 py-0.5 font-mono text-[11px] dark:bg-white/10">
                        http://localhost:11434/v1
                      </code>
                      ) and press <strong>Test &amp; Detect</strong>.
                    </li>
                  </ol>
                )}

                {guideTab === 'other' && (
                  <ol className="list-decimal space-y-1.5 pl-4">
                    <li>
                      Any server implementing OpenAI&apos;s{' '}
                      <code className="rounded bg-black/10 px-1 py-0.5 font-mono text-[11px] dark:bg-white/10">
                        /v1/chat/completions
                      </code>{' '}
                      and{' '}
                      <code className="rounded bg-black/10 px-1 py-0.5 font-mono text-[11px] dark:bg-white/10">
                        /v1/models
                      </code>{' '}
                      endpoints will work (KoboldCpp, llama.cpp server, vLLM, or oobabooga with the OpenAI extension).
                    </li>
                    <li>
                      Make sure CORS headers are enabled on your server and enter its base URL ending in{' '}
                      <code className="rounded bg-black/10 px-1 py-0.5 font-mono text-[11px] dark:bg-white/10">
                        /v1
                      </code>
                      .
                    </li>
                    <li>
                      Press <strong>Test &amp; Detect</strong> or type your exact model identifier into <strong>Local Model ID</strong>.
                    </li>
                  </ol>
                )}

                <p className="mt-2.5 border-t border-[var(--panel-border)] pt-2 text-[11px] text-[var(--ink-muted)]">
                  <strong>Browser Tip (GitHub Pages / HTTPS):</strong> Chrome and Edge allow HTTPS sites to connect to{' '}
                  <code className="font-mono">http://localhost</code>—click <strong>Allow</strong> if prompted for local network access. If another browser blocks localhost from HTTPS, run the game locally or use Chrome/Edge.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* GEMINI SERVER SETTINGS */}
      {settings.aiProvider === 'gemini' && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={`${idPrefix}-ai-model-select`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--ink-secondary)]"
            >
              <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Dialogue &amp; Choice Model</span>
            </label>
            <select
              id={`${idPrefix}-ai-model-select`}
              value={settings.aiModel}
              onChange={(e) =>
                onChange({ aiModel: e.target.value as AiModelId })
              }
              className="gel-control w-full cursor-pointer rounded-lg px-3 py-2 text-sm outline-none"
            >
              {AI_MODEL_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
              {selectedGeminiMeta.summary}
            </p>
          </div>

          <p className="rounded-xl border border-[var(--panel-border)] bg-[var(--surface-soft)]/45 px-3 py-2.5 text-[11px] leading-relaxed text-[var(--ink-muted)]">
            Uses the hosted Node server&apos;s Gemini connection. Playing on GitHub Pages or want full local privacy? Switch to <strong>Local Server</strong> above to connect LM Studio, Ollama, or KoboldCpp.
          </p>
        </div>
      )}
    </div>
  );
}
