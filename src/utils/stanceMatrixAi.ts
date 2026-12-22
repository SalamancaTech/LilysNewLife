import type {
  IntentDefinition,
  IntentId,
  RelationalScores,
  StanceAlignment,
  StanceDefinition,
  StanceId,
  StanceMatrixChoice,
  StanceMatrixResult,
} from '../types/game';

export interface StanceMatrixNpcContext {
  name: string;
  role: string;
  group: string;
  subgroup: string;
  scores: RelationalScores;
}

export interface StanceMatrixSceneContext {
  day: number;
  stageName: string;
  locationName: string;
  subLocationName: string;
  weatherName: string;
  ambientTemp: number;
  outfitSummary: string;
  statsSummary: string;
  nsfwEnabled: boolean;
  archetypeLabel?: string;
  storyDirective?: string;
  npc: StanceMatrixNpcContext | null;
}

export interface LocalModelProbeResult {
  endpoint: string;
  models: string[];
}

/**
 * Validates and normalizes an OpenAI-compatible local server URL so it safely
 * points to a `/v1` base (e.g. `http://localhost:1234/v1`).
 */
export function normalizeLocalEndpoint(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    throw new Error('Enter a local server URL (for example, http://localhost:1234/v1).');
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error(
      'Invalid server URL. Include http:// or https:// (for example, http://localhost:1234/v1).'
    );
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http:// and https:// local server URLs are supported.');
  }

  let pathname = parsed.pathname.replace(/\/+$/, '');
  pathname = pathname.replace(/\/chat\/completions$/i, '');
  pathname = pathname.replace(/\/models$/i, '');
  if (!pathname || pathname === '/') {
    pathname = '/v1';
  }

  return `${parsed.origin}${pathname}`;
}

export function buildLocalSystemInstruction(nsfwEnabled: boolean): string {
  const toneRule = nsfwEnabled
    ? '- Mature/NSFW mode is ENABLED: bold, flirtatious, sensual, or mature themes are permitted when they fit the Stance, Intent, and scene, while staying grounded in character voice.'
    : '- Keep tone PG-13 and character-driven; stay grounded in the scene and character voice.';

  return `You are the choice engine for "Lily's Life", a character-driven body-swap CYOA RPG using the V6 Dynamic Stance Matrix.

Your job is to generate EXACTLY 5 distinct, vivid, playable dialogue or action options for Lily based strictly on:
1) Her selected STANCE (the psychological "How")
2) Her selected INTENT (the action verb "What")
3) The current scene context (location, time of day, weather, outfit summary, Lily's stats, and the Target NPC if one is present).

V6 IMPLEMENTATION RULE:
- Identify the Target NPC's psychological preference (or the room's social dynamic when Lily is alone).
- Across the 5 options, EVERY option must honor the chosen STANCE + INTENT pairing, while varying tactical angles:
  * Include at least one option marked alignment="bonus" that leans into the target's preference or strong stat synergy.
  * Include at least one option marked alignment="penalty" that pushes a risky angle or hits the target's dislike/friction.
  * Fill the remaining options with balanced/nuanced tactical variations ("neutral", "bonus", or "penalty").
- Keep each option's "text" punchy, natural, and playable in a compact CYOA button (8–18 words max).
${toneRule}
- Respond ONLY with a single raw JSON object (no markdown fences, no commentary, no extra text) matching this exact structure:
{
  "npcPreferenceNote": "One concise line under 90 characters describing the target's preference or scene dynamic.",
  "options": [
    {
      "id": "opt-1",
      "text": "Playable dialogue or action line for Lily (under 110 characters)",
      "subtext": "Brief tactical cue under 55 characters",
      "alignment": "bonus",
      "statFocus": "CONFIDENCE"
    }
  ]
}
- The "options" array MUST contain exactly 5 items.
- "alignment" MUST be one of: "bonus", "neutral", or "penalty".
- "statFocus" MUST be one of: "CONFIDENCE", "WIT", "GRACE", "INTIMIDATION", "WILL", "NBA", "TRUST", or "ATTRACTION".`;
}

export function buildLocalUserPrompt(
  stance: StanceDefinition,
  intent: IntentDefinition,
  context: StanceMatrixSceneContext
): string {
  const lines = [
    `SELECTED STANCE: ${stance.label} — ${stance.vibe} (${stance.statSynergy}; Risk: ${stance.riskProfile}; Best Targets: ${stance.bestTargets.join(', ')})`,
    `SELECTED INTENT: ${intent.label} — ${intent.verbs}`,
    `LOCATION: ${context.locationName} — ${context.subLocationName}`,
    `TIME: Day ${context.day}, ${context.stageName} | WEATHER: ${context.weatherName} (${context.ambientTemp}°F)`,
  ];

  if (context.npc) {
    lines.push(
      `TARGET NPC: ${context.npc.name} (${context.npc.role}, Group: ${context.npc.subgroup || context.npc.group})`
    );
    lines.push(
      `NPC SCORES: Familiarity ${context.npc.scores.familiarity}, Trust ${context.npc.scores.trust}, Attraction ${context.npc.scores.attraction}, Desire ${context.npc.scores.desire}`
    );
  } else {
    lines.push(
      'TARGET NPC: None (Lily is acting solo in the scene; tailor choices to her surroundings, reflection, or nearby bystanders).'
    );
  }

  if (context.archetypeLabel?.trim()) {
    lines.push(`LILY'S ARCHETYPE: ${context.archetypeLabel.trim()}`);
  }
  if (context.storyDirective?.trim()) {
    lines.push(`ACTIVE SCENE DIRECTIVE: ${context.storyDirective.slice(0, 600)}`);
  }
  if (context.outfitSummary.trim()) {
    lines.push(`LILY'S OUTFIT & STATE: ${context.outfitSummary.slice(0, 400)}`);
  }
  if (context.statsSummary.trim()) {
    lines.push(`LILY'S STATS: ${context.statsSummary.slice(0, 300)}`);
  }

  lines.push(
    'Return ONLY valid JSON with "npcPreferenceNote" and an "options" array of exactly 5 distinct CYOA options for Lily.'
  );

  return lines.join('\n');
}

/**
 * Queries an OpenAI-compatible local server (`GET /v1/models`) to verify connectivity
 * and discover currently loaded or available models.
 */
export async function probeLocalLlmServer(rawEndpoint: string): Promise<LocalModelProbeResult> {
  const endpoint = normalizeLocalEndpoint(rawEndpoint);
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 7000);

  try {
    const response = await fetch(`${endpoint}/models`, {
      method: 'GET',
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Local server responded with HTTP ${response.status}.`);
    }

    const payload = (await response.json()) as {
      data?: Array<{ id?: string }>;
      models?: Array<{ id?: string; name?: string }>;
    };

    const rawList = Array.isArray(payload.data)
      ? payload.data.map((m) => m.id)
      : Array.isArray(payload.models)
        ? payload.models.map((m) => m.id ?? m.name)
        : [];

    const models = rawList
      .filter((id): id is string => typeof id === 'string' && id.trim().length > 0)
      .map((id) => id.trim());

    return { endpoint, models };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error(
        'Connection timed out. Make sure your local server is running on this machine.'
      );
    }
    if (err instanceof TypeError) {
      throw new Error(
        'Could not connect to the local server. Confirm the server is started, CORS is enabled (LM Studio Developer tab -> Enable CORS), and your browser allowed local network access.'
      );
    }
    throw err;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

/**
 * Extracts a JSON object from a local model response, tolerating `<think>...</think>`
 * reasoning blocks, markdown code fences, and conversational preambles.
 */
function extractJsonPayload(rawContent: string): Record<string, unknown> {
  let cleaned = rawContent
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/<thought>[\s\S]*?<\/thought>/gi, '')
    .trim();

  const fencedMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fencedMatch && fencedMatch[1]) {
    cleaned = fencedMatch[1].trim();
  }

  try {
    const direct = JSON.parse(cleaned) as unknown;
    if (direct && typeof direct === 'object' && !Array.isArray(direct)) {
      return direct as Record<string, unknown>;
    }
    if (Array.isArray(direct)) {
      return { options: direct };
    }
  } catch {
    // Fall through to balanced-brace extraction
  }

  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    const candidate = cleaned.slice(firstBrace, lastBrace + 1);
    const parsed = JSON.parse(candidate) as unknown;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  }

  throw new Error(
    'The local model did not return valid JSON. Try submitting again or switch to an instruction-tuned model.'
  );
}

function normalizeAlignment(value: unknown): StanceAlignment {
  if (typeof value !== 'string') return 'neutral';
  const lowered = value.trim().toLowerCase();
  if (lowered === 'bonus' || lowered === 'positive' || lowered === 'preferred') {
    return 'bonus';
  }
  if (lowered === 'penalty' || lowered === 'risky' || lowered === 'negative') {
    return 'penalty';
  }
  return 'neutral';
}

export async function generateStanceChoicesLocal(params: {
  endpoint: string;
  model: string;
  stance: StanceDefinition;
  intent: IntentDefinition;
  context: StanceMatrixSceneContext;
}): Promise<StanceMatrixResult> {
  const endpoint = normalizeLocalEndpoint(params.endpoint);
  let targetModel = params.model.trim();

  // Auto-detect currently loaded model if player left model field blank
  if (!targetModel) {
    try {
      const probe = await probeLocalLlmServer(endpoint);
      targetModel = probe.models[0] ?? 'local-model';
    } catch {
      targetModel = 'local-model';
    }
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 90_000);

  try {
    const response = await fetch(`${endpoint}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        model: targetModel,
        messages: [
          {
            role: 'system',
            content: buildLocalSystemInstruction(params.context.nsfwEnabled),
          },
          {
            role: 'user',
            content: buildLocalUserPrompt(params.stance, params.intent, params.context),
          },
        ],
        temperature: 0.75,
        max_tokens: 1024,
        stream: false,
      }),
    });

    if (!response.ok) {
      let detail = `HTTP ${response.status}`;
      try {
        const errJson = (await response.json()) as {
          error?: { message?: string } | string;
        };
        if (typeof errJson.error === 'string' && errJson.error.trim()) {
          detail = errJson.error.trim();
        } else if (
          errJson.error &&
          typeof errJson.error === 'object' &&
          typeof errJson.error.message === 'string'
        ) {
          detail = errJson.error.message.trim();
        }
      } catch {
        // Keep HTTP status detail
      }
      throw new Error(`Local server error: ${detail}`);
    }

    const payload = (await response.json()) as {
      choices?: Array<{
        message?: { content?: string | null };
        text?: string;
      }>;
    };

    const rawContent =
      payload.choices?.[0]?.message?.content ?? payload.choices?.[0]?.text ?? '';

    if (!rawContent || !rawContent.trim()) {
      throw new Error('The local model returned an empty response. Try submitting again.');
    }

    const parsed = extractJsonPayload(rawContent);
    const candidateOptions = Array.isArray(parsed.options)
      ? parsed.options
      : Array.isArray(parsed.choices)
        ? parsed.choices
        : [];

    if (candidateOptions.length === 0) {
      throw new Error(
        'The local model response was missing an "options" list. Try submitting again.'
      );
    }

    const normalizedOptions: StanceMatrixChoice[] = candidateOptions
      .slice(0, 5)
      .map((item, idx) => {
        const rec =
          item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
        const textVal =
          typeof rec.text === 'string'
            ? rec.text.trim()
            : typeof rec.label === 'string'
              ? rec.label.trim()
              : typeof rec.choice === 'string'
                ? rec.choice.trim()
                : '';
        const subtextVal =
          typeof rec.subtext === 'string'
            ? rec.subtext.trim()
            : typeof rec.cue === 'string'
              ? rec.cue.trim()
              : '';
        const statFocusVal =
          typeof rec.statFocus === 'string'
            ? rec.statFocus.trim().toUpperCase()
            : typeof rec.stat === 'string'
              ? rec.stat.trim().toUpperCase()
              : 'CONFIDENCE';

        return {
          id:
            typeof rec.id === 'string' && rec.id.trim()
              ? rec.id.trim()
              : `opt-${idx + 1}`,
          text: textVal || 'Take a measured breath and act on your instinct.',
          subtext: subtextVal || `${params.stance.label} · ${params.intent.label}`,
          alignment: normalizeAlignment(rec.alignment),
          statFocus: statFocusVal || 'CONFIDENCE',
        };
      });

    const noteVal =
      typeof parsed.npcPreferenceNote === 'string' && parsed.npcPreferenceNote.trim()
        ? parsed.npcPreferenceNote.trim()
        : `${params.stance.label} × ${params.intent.label} tactical spread`;

    return {
      stanceId: params.stance.id as StanceId,
      intentId: params.intent.id as IntentId,
      npcPreferenceNote: noteVal,
      options: normalizedOptions,
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error(
        'Local model took too long to respond (90s timeout). Check LM Studio or try a smaller/faster model.'
      );
    }
    if (err instanceof TypeError) {
      throw new Error(
        'Could not reach your local LLM server. Check that LM Studio is running with Enable CORS turned ON (see AI Settings for setup help).'
      );
    }
    throw err;
  } finally {
    window.clearTimeout(timeoutId);
  }
}
