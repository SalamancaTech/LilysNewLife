import type {
  IntentDefinition,
  IntentId,
  StanceDefinition,
  StanceId,
} from '../types/game';

/**
 * V6 Dynamic Stance Matrix — Part I: The 7 Stances (The "How")
 * Rendered in Cell 15 as a 7-slice interactive pie wheel.
 */
export const STANCE_OPTIONS: ReadonlyArray<StanceDefinition> = [
  {
    id: 'stoic',
    label: 'STOIC',
    vibe: 'Guarded, Neutral, Professional.',
    statSynergy: 'Protects CONFIDENCE',
    bestTargets: ['Veronica', 'Dr. Ayan', 'The Agent'],
    riskProfile: 'Low — The "Grey Rock" method. Gain no points, lose no ground.',
  },
  {
    id: 'demure',
    label: 'DEMURE',
    vibe: 'Shy, Yielding, Soft.',
    statSynergy: 'Buffs MALE_GAZE / VULN',
    bestTargets: ['Duke', 'Kyler', 'Mitch', 'Damian'],
    riskProfile: 'High — Surrenders power to survive; validates predator archetypes.',
  },
  {
    id: 'assertive',
    label: 'ASSERTIVE',
    vibe: 'Bold, Direct, Challenging.',
    statSynergy: 'Uses WILL',
    bestTargets: ['Jace', 'Aric', 'Sally', 'Madeline'],
    riskProfile: 'High — High reward if WILL passes; humiliation if it fails.',
  },
  {
    id: 'analytical',
    label: 'ANALYTICAL',
    vibe: 'Curious, Detached, Observational.',
    statSynergy: 'Uses WIT',
    bestTargets: ['Ashley', 'Ramone', 'Simone'],
    riskProfile: 'Medium — Great for lore gathering; poor for emotional bonding.',
  },
  {
    id: 'sincere',
    label: 'SINCERE',
    vibe: 'Earnest, Vulnerable, Honest.',
    statSynergy: 'Uses GRACE / TRUST',
    bestTargets: ['Ravi', 'Finn', 'Daliah', 'Jax'],
    riskProfile: 'Medium — Lowers shields. Great for allies, dangerous with rivals.',
  },
  {
    id: 'playful',
    label: 'PLAYFUL',
    vibe: 'Sarcastic, Teasing, Chaotic.',
    statSynergy: 'Uses CONFIDENCE',
    bestTargets: ['Roxy', 'Jax', 'Elana'],
    riskProfile: 'Variable — Social gambling. Can diffuse tension or escalate it.',
  },
  {
    id: 'alluring',
    label: 'ALLURING',
    vibe: 'Flirty, Suggestive, Magnetic.',
    statSynergy: 'Uses ATTRACTION',
    bestTargets: ['The Agent', 'Nova', 'Jax'],
    riskProfile: 'High — Weaponizes the Male Gaze. High risk, high reward.',
  },
];

/**
 * V6 Dynamic Stance Matrix — Part II: The 7 Intents (The "What")
 * Rendered in Cell 17 as a 7-slice interactive pie wheel.
 */
export const INTENT_OPTIONS: ReadonlyArray<IntentDefinition> = [
  {
    id: 'query',
    label: 'QUERY',
    verbs: 'Ask / Investigate / Interview',
  },
  {
    id: 'demand',
    label: 'DEMAND',
    verbs: 'Order / Request / Command',
  },
  {
    id: 'reveal',
    label: 'REVEAL',
    verbs: 'Confess / Show Item / Admit',
  },
  {
    id: 'conceal',
    label: 'CONCEAL',
    verbs: 'Lie / Hide / Deflect / Mask',
  },
  {
    id: 'praise',
    label: 'PRAISE',
    verbs: 'Compliment / Flatter / Validate',
  },
  {
    id: 'mock',
    label: 'MOCK',
    verbs: 'Insult / Challenge / Belittle',
  },
  {
    id: 'engage',
    label: 'ENGAGE',
    verbs: 'Physical Action / Touch / Do',
  },
];

const STANCE_BY_ID: Readonly<Record<StanceId, StanceDefinition>> =
  Object.fromEntries(STANCE_OPTIONS.map((s) => [s.id, s])) as Record<
    StanceId,
    StanceDefinition
  >;

const INTENT_BY_ID: Readonly<Record<IntentId, IntentDefinition>> =
  Object.fromEntries(INTENT_OPTIONS.map((i) => [i.id, i])) as Record<
    IntentId,
    IntentDefinition
  >;

export function getStanceById(id: StanceId | null): StanceDefinition | null {
  return id ? STANCE_BY_ID[id] ?? null : null;
}

export function getIntentById(id: IntentId | null): IntentDefinition | null {
  return id ? INTENT_BY_ID[id] ?? null : null;
}
