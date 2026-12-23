import { GoogleGenAI } from '@google/genai';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const STANCE_META: Record<
  string,
  {
    label: string;
    vibe: string;
    statSynergy: string;
    bestTargets: string[];
    riskProfile: string;
  }
> = {
  stoic: {
    label: 'STOIC',
    vibe: 'Guarded, Neutral, Professional.',
    statSynergy: 'Protects CONFIDENCE',
    bestTargets: ['Veronica', 'Dr. Ayan', 'The Agent'],
    riskProfile: 'Low — Grey Rock method; gain no points, lose no ground.',
  },
  demure: {
    label: 'DEMURE',
    vibe: 'Shy, Yielding, Soft.',
    statSynergy: 'Buffs MALE_GAZE / VULN',
    bestTargets: ['Duke', 'Kyler', 'Mitch', 'Damian'],
    riskProfile: 'High — Surrenders power to survive; validates predator archetypes.',
  },
  assertive: {
    label: 'ASSERTIVE',
    vibe: 'Bold, Direct, Challenging.',
    statSynergy: 'Uses WILL',
    bestTargets: ['Jace', 'Aric', 'Sally', 'Madeline'],
    riskProfile: 'High — High reward if WILL passes; humiliation if it fails.',
  },
  analytical: {
    label: 'ANALYTICAL',
    vibe: 'Curious, Detached, Observational.',
    statSynergy: 'Uses WIT',
    bestTargets: ['Ashley', 'Ramone', 'Simone'],
    riskProfile: 'Medium — Excellent for lore gathering; poor for emotional bonding.',
  },
  sincere: {
    label: 'SINCERE',
    vibe: 'Earnest, Vulnerable, Honest.',
    statSynergy: 'Uses GRACE / TRUST',
    bestTargets: ['Ravi', 'Finn', 'Daliah', 'Jax'],
    riskProfile: 'Medium — Lowers shields; great for allies, dangerous with rivals.',
  },
  playful: {
    label: 'PLAYFUL',
    vibe: 'Sarcastic, Teasing, Chaotic.',
    statSynergy: 'Uses CONFIDENCE',
    bestTargets: ['Roxy', 'Jax', 'Elana'],
    riskProfile: 'Variable — Social gambling; can diffuse tension or escalate it.',
  },
  alluring: {
    label: 'ALLURING',
    vibe: 'Flirty, Suggestive, Magnetic.',
    statSynergy: 'Uses ATTRACTION',
    bestTargets: ['The Agent', 'Nova', 'Jax'],
    riskProfile: 'High — Weaponizes the Male Gaze; high risk, high reward.',
  },
};

const INTENT_META: Record<string, { label: string; verbs: string }> = {
  query: { label: 'QUERY', verbs: 'Ask / Investigate / Interview' },
  demand: { label: 'DEMAND', verbs: 'Order / Request / Command' },
  reveal: { label: 'REVEAL', verbs: 'Confess / Show Item / Admit' },
  conceal: { label: 'CONCEAL', verbs: 'Lie / Hide / Deflect / Mask' },
  praise: { label: 'PRAISE', verbs: 'Compliment / Flatter / Validate' },
  mock: { label: 'MOCK', verbs: 'Insult / Challenge / Belittle' },
  engage: { label: 'ENGAGE', verbs: 'Physical Action / Touch / Do' },
};

const ALLOWED_AI_MODELS = new Set(['gemini-helium', 'gemini-3.5-flash-lite']);

const CHOICE_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    npcPreferenceNote: {
      type: 'string',
      description:
        'A concise one-line assessment (under 90 characters) identifying the target NPC preference (or scene dynamic if solo) for this Stance + Intent pair.',
    },
    options: {
      type: 'array',
      minItems: 5,
      maxItems: 5,
      items: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            description: 'Short identifier such as opt-1 through opt-5.',
          },
          text: {
            type: 'string',
            description:
              'A vivid, playable, concise first-person or action CYOA choice line for Lily (under 110 characters).',
          },
          subtext: {
            type: 'string',
            description:
              'Brief tactical cue (under 55 characters), e.g., hits preference, risky escalation, or safe deflection.',
          },
          alignment: {
            type: 'string',
            enum: ['bonus', 'neutral', 'penalty'],
            description:
              'Whether this angle hits the target preference (bonus), stays neutral (neutral), or risks friction/dislike (penalty).',
          },
          statFocus: {
            type: 'string',
            description:
              'Primary stat or dynamic tested: CONFIDENCE, WIT, GRACE, INTIMIDATION, WILL, NBA, TRUST, or ATTRACTION.',
          },
        },
        required: ['id', 'text', 'subtext', 'alignment', 'statFocus'],
      },
    },
  },
  required: ['npcPreferenceNote', 'options'],
};

const SYSTEM_INSTRUCTION = `You are the choice engine for "Lily's Life", a character-driven body-swap CYOA RPG using the V6 Dynamic Stance Matrix.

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
- Keep tone PG-13 unless context explicitly indicates mature themes; stay grounded in the scene and character voice.
- Return ONLY valid JSON matching the schema.`;

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.use(express.json({ limit: '64kb' }));

  app.post('/api/stance-matrix/choices', async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const stanceId = typeof body?.stanceId === 'string' ? body.stanceId.toLowerCase() : '';
      const intentId = typeof body?.intentId === 'string' ? body.intentId.toLowerCase() : '';

      const stance = STANCE_META[stanceId];
      const intent = INTENT_META[intentId];

      if (!stance || !intent) {
        res.status(400).json({
          error: 'Select both a valid Stance (Cell 15) and Intent (Cell 17) before submitting.',
        });
        return;
      }

      const ai = createGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'GEMINI_API_KEY is not configured. Add your Gemini API key in Settings > Secrets to generate AI choices.',
        });
        return;
      }

      const context =
        body?.context && typeof body.context === 'object'
          ? (body.context as Record<string, unknown>)
          : {};

      const promptLines = [
        `SELECTED STANCE: ${stance.label} — ${stance.vibe} (${stance.statSynergy}; Risk: ${stance.riskProfile}; Best Targets: ${stance.bestTargets.join(', ')})`,
        `SELECTED INTENT: ${intent.label} — ${intent.verbs}`,
        `LOCATION: ${String(context.locationName ?? "Lily's Residence")} — ${String(context.subLocationName ?? 'Room')}`,
        `TIME: Day ${String(context.day ?? 1)}, ${String(context.stageName ?? 'Dawn-1')} | WEATHER: ${String(context.weatherName ?? 'Clear')} (${String(context.ambientTemp ?? 70)}°F)`,
      ];

      if (context.npc && typeof context.npc === 'object') {
        const npc = context.npc as Record<string, unknown>;
        promptLines.push(
          `TARGET NPC: ${String(npc.name ?? 'Unknown')} (${String(npc.role ?? 'Local')}, Group: ${String(npc.subgroup ?? npc.group ?? 'General')})`
        );
        if (npc.scores && typeof npc.scores === 'object') {
          const s = npc.scores as Record<string, unknown>;
          promptLines.push(
            `NPC SCORES: Familiarity ${String(s.familiarity ?? 0)}, Trust ${String(s.trust ?? 0)}, Attraction ${String(s.attraction ?? 0)}, Desire ${String(s.desire ?? 0)}`
          );
        }
      } else {
        promptLines.push(
          'TARGET NPC: None (Lily is acting solo in the scene; tailor choices to her surroundings, reflection, or nearby bystanders).'
        );
      }

      if (typeof context.archetypeLabel === 'string' && context.archetypeLabel.trim()) {
        promptLines.push(`LILY'S ARCHETYPE: ${context.archetypeLabel.slice(0, 80)}`);
      }
      if (typeof context.storyDirective === 'string' && context.storyDirective.trim()) {
        promptLines.push(`ACTIVE SCENE DIRECTIVE: ${context.storyDirective.slice(0, 600)}`);
      }
      if (typeof context.outfitSummary === 'string' && context.outfitSummary.trim()) {
        promptLines.push(`LILY'S OUTFIT & STATE: ${context.outfitSummary.slice(0, 400)}`);
      }
      if (typeof context.statsSummary === 'string' && context.statsSummary.trim()) {
        promptLines.push(`LILY'S STATS: ${context.statsSummary.slice(0, 300)}`);
      }

      promptLines.push(
        'Generate exactly 5 distinct CYOA options for Lily combining this Stance and Intent.'
      );

      const requestedModel =
        typeof body?.model === 'string' ? body.model.trim() : '';
      const selectedModel = ALLOWED_AI_MODELS.has(requestedModel)
        ? requestedModel
        : 'gemini-helium';

      const interaction = await ai.interactions.create({
        model: selectedModel,
        system_instruction: SYSTEM_INSTRUCTION,
        input: promptLines.join('\n'),
        generation_config: {
          thinking_level:
            selectedModel === 'gemini-3.5-flash-lite' ? 'minimal' : 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: CHOICE_RESPONSE_SCHEMA,
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({
          error: 'The AI returned an empty response. Please try submitting again.',
        });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        npcPreferenceNote?: string;
        options?: Array<{
          id?: string;
          text?: string;
          subtext?: string;
          alignment?: string;
          statFocus?: string;
        }>;
      };

      const rawOptions = Array.isArray(parsed.options) ? parsed.options : [];
      if (rawOptions.length === 0) {
        res.status(502).json({
          error: 'The AI did not return any options. Please try again.',
        });
        return;
      }

      const normalizedOptions = rawOptions.slice(0, 5).map((opt, idx) => ({
        id: opt.id?.trim() || `opt-${idx + 1}`,
        text: opt.text?.trim() || 'Take a measured breath and act on your instinct.',
        subtext: opt.subtext?.trim() || `${stance.label} · ${intent.label}`,
        alignment:
          opt.alignment === 'bonus' || opt.alignment === 'penalty'
            ? opt.alignment
            : 'neutral',
        statFocus: opt.statFocus?.trim().toUpperCase() || 'CONFIDENCE',
      }));

      res.json({
        stanceId,
        intentId,
        npcPreferenceNote:
          parsed.npcPreferenceNote?.trim() ||
          `${stance.label} × ${intent.label} tactical spread`,
        options: normalizedOptions,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to generate AI options.';

      const status =
        /payment_required|prepayment credits|billing|402/i.test(message)
          ? 402
          : /API_KEY_INVALID|400/i.test(message)
            ? 400
            : /PERMISSION_DENIED|403/i.test(message)
              ? 403
              : /RESOURCE_EXHAUSTED|429/i.test(message)
                ? 429
                : 500;

      if (status === 500) {
        console.error('[stance-matrix/choices] Gemini error:', err);
      } else {
        console.warn(`[stance-matrix/choices] Gemini upstream status ${status}: ${message}`);
      }

      res.status(status).json({
        error:
          status === 402
            ? 'Gemini API credits are depleted (402). Add credits in AI Studio Billing, switch to your Local LLM Server in AI Settings, or use Scripted Choices below.'
            : status === 400 || status === 403
              ? 'Gemini API key error — check your key in Settings > Secrets, or switch to Local LLM / Scripted Choices.'
              : status === 429
                ? 'Gemini rate limit reached. Wait a moment and retry, or use Scripted Choices.'
                : `Could not generate AI options: ${message}`,
      });
    }
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Lily's Life server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
