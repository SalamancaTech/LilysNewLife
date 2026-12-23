import type {
  IntentDefinition,
  IntentId,
  RelationalScoreKey,
  StanceDefinition,
  StanceId,
  StanceMatrixChoice,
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

export interface StanceChoiceEffects {
  statDeltas: Partial<Record<number, number>>;
  npcDeltas: Partial<Record<RelationalScoreKey, number>>;
  effectSummary: string;
  tone: 'positive' | 'mixed' | 'negative';
}

const STAT_LABELS: Readonly<Record<number, string>> = {
  2: 'Confidence',
  3: 'Wit',
  4: 'Grace',
  5: 'Intimidation',
  6: 'Vitality',
  7: 'NBA',
  8: 'Will',
};

const NPC_STAT_LABELS: Readonly<Record<RelationalScoreKey, string>> = {
  familiarity: 'Familiarity',
  trust: 'Trust',
  attraction: 'Attraction',
  desire: 'Desire',
};

const STAT_DISPLAY_ORDER = [2, 3, 4, 5, 6, 7, 8] as const;
const NPC_STAT_ORDER: ReadonlyArray<RelationalScoreKey> = [
  'familiarity',
  'trust',
  'attraction',
  'desire',
];

function addDelta<K extends string | number>(
  target: Partial<Record<K, number>>,
  key: K,
  amount: number
): void {
  if (!amount) return;
  target[key] = (target[key] ?? 0) + amount;
}

function formatSigned(value: number): string {
  return value > 0 ? `+${value}` : `${value}`;
}

/**
 * Computes Lily's core stat changes (Cells 2-8) and target NPC relationship
 * changes from any Stance Matrix option across both Day 1 and Free Roam.
 */
export function computeStanceChoiceEffects(
  stanceId: StanceId | null,
  intentId: IntentId | null,
  option: StanceMatrixChoice,
  targetNpcName?: string | null
): StanceChoiceEffects {
  const statDeltas: Partial<Record<number, number>> = {};
  const npcDeltas: Partial<Record<RelationalScoreKey, number>> = {};

  const alignment = option.alignment;
  const focus = (option.statFocus ?? '').trim().toUpperCase();
  const hasNpc = Boolean(targetNpcName);

  // 1. Primary stat effect from option.statFocus + alignment
  const coreDelta = alignment === 'bonus' ? 1 : alignment === 'penalty' ? -1 : 0;
  let matchedFocus = false;

  if (focus.includes('CONFIDENCE')) {
    addDelta(statDeltas, 2, coreDelta);
    matchedFocus = true;
  } else if (focus.includes('WIT')) {
    addDelta(statDeltas, 3, coreDelta);
    matchedFocus = true;
  } else if (focus.includes('GRACE')) {
    addDelta(statDeltas, 4, coreDelta);
    matchedFocus = true;
  } else if (focus.includes('INTIMIDATION')) {
    addDelta(statDeltas, 5, coreDelta);
    matchedFocus = true;
  } else if (focus.includes('VITALITY')) {
    addDelta(statDeltas, 6, alignment === 'bonus' ? 4 : alignment === 'penalty' ? -4 : -1);
    matchedFocus = true;
  } else if (focus.includes('NBA') || focus.includes('AURA') || focus.includes('GAZE')) {
    addDelta(statDeltas, 7, alignment === 'bonus' ? 4 : alignment === 'penalty' ? -3 : 1);
    matchedFocus = true;
  } else if (focus.includes('WILL')) {
    addDelta(statDeltas, 8, alignment === 'bonus' ? 5 : alignment === 'penalty' ? -5 : 1);
    matchedFocus = true;
  } else if (focus.includes('TRUST')) {
    addDelta(statDeltas, 4, coreDelta);
    if (hasNpc) {
      addDelta(npcDeltas, 'trust', alignment === 'bonus' ? 3 : alignment === 'penalty' ? -3 : 1);
    }
    matchedFocus = true;
  } else if (focus.includes('ATTRACTION') || focus.includes('ALLURE')) {
    addDelta(statDeltas, 7, alignment === 'bonus' ? 3 : alignment === 'penalty' ? -3 : 1);
    if (hasNpc) {
      addDelta(
        npcDeltas,
        'attraction',
        alignment === 'bonus' ? 4 : alignment === 'penalty' ? -2 : 1
      );
    }
    matchedFocus = true;
  } else if (focus.includes('DESIRE')) {
    addDelta(statDeltas, 7, alignment === 'bonus' ? 3 : alignment === 'penalty' ? -2 : 1);
    if (hasNpc) {
      addDelta(npcDeltas, 'desire', alignment === 'bonus' ? 4 : alignment === 'penalty' ? -2 : 1);
    }
    matchedFocus = true;
  } else if (focus.includes('FAMILIARITY')) {
    addDelta(statDeltas, 4, coreDelta);
    if (hasNpc) {
      addDelta(npcDeltas, 'familiarity', alignment === 'bonus' ? 3 : alignment === 'penalty' ? 0 : 1);
    }
    matchedFocus = true;
  }

  // Fallback if an AI model returns a custom statFocus label
  if (!matchedFocus) {
    if (stanceId === 'analytical') {
      addDelta(statDeltas, 3, coreDelta);
    } else if (stanceId === 'sincere') {
      addDelta(statDeltas, 4, coreDelta);
    } else if (stanceId === 'assertive') {
      addDelta(statDeltas, 8, alignment === 'bonus' ? 4 : alignment === 'penalty' ? -4 : 1);
    } else if (stanceId === 'alluring' || stanceId === 'demure') {
      addDelta(statDeltas, 7, alignment === 'bonus' ? 3 : alignment === 'penalty' ? -2 : 1);
    } else {
      addDelta(statDeltas, 2, coreDelta);
    }
  }

  // 2. V6 Stance identity flavor
  switch (stanceId) {
    case 'stoic':
      if (alignment === 'bonus') {
        addDelta(statDeltas, 8, 2);
      } else if (alignment === 'neutral') {
        addDelta(statDeltas, 8, 1);
      }
      break;
    case 'demure':
      addDelta(statDeltas, 8, -3);
      if (alignment === 'bonus') {
        addDelta(statDeltas, 7, 2);
      } else if (alignment === 'penalty') {
        addDelta(statDeltas, 6, -2);
      }
      break;
    case 'assertive':
      if (alignment === 'bonus') {
        addDelta(statDeltas, 8, 4);
      } else if (alignment === 'penalty') {
        addDelta(statDeltas, 8, -4);
        if ((statDeltas[2] ?? 0) >= 0) {
          addDelta(statDeltas, 2, -1);
        }
      } else {
        addDelta(statDeltas, 8, 1);
      }
      break;
    case 'analytical':
      if (alignment === 'bonus' && (statDeltas[3] ?? 0) === 0) {
        addDelta(statDeltas, 3, 1);
      } else if (alignment === 'neutral') {
        addDelta(statDeltas, 8, 1);
      }
      break;
    case 'sincere':
      if (alignment === 'bonus') {
        addDelta(statDeltas, 7, 2);
      } else if (alignment === 'penalty') {
        addDelta(statDeltas, 6, -2);
      }
      break;
    case 'playful':
      if (alignment === 'bonus') {
        addDelta(statDeltas, 6, 3);
      } else if (alignment === 'penalty') {
        addDelta(statDeltas, 6, -3);
      } else {
        addDelta(statDeltas, 6, 1);
      }
      break;
    case 'alluring':
      if (alignment === 'bonus') {
        addDelta(statDeltas, 7, 3);
        if (hasNpc) {
          addDelta(npcDeltas, 'attraction', 3);
          if (intentId === 'engage') {
            addDelta(npcDeltas, 'desire', 2);
          }
        }
      } else if (alignment === 'penalty') {
        addDelta(statDeltas, 7, -3);
        if (hasNpc) {
          addDelta(npcDeltas, 'trust', -2);
        }
      } else {
        addDelta(statDeltas, 7, 1);
      }
      break;
    default:
      break;
  }

  // 3. Light Intent flavor
  if ((intentId === 'demand' || intentId === 'mock') && alignment !== 'penalty') {
    addDelta(statDeltas, 8, 2);
  } else if (intentId === 'conceal') {
    addDelta(statDeltas, 6, -2);
  } else if (intentId === 'reveal' && alignment === 'bonus') {
    addDelta(statDeltas, 7, 2);
  } else if (intentId === 'engage') {
    addDelta(statDeltas, 6, -2);
    if (hasNpc && alignment === 'bonus') {
      addDelta(npcDeltas, 'attraction', 2);
    }
  }

  // Stoic "Grey Rock" protection: prevents Confidence from dropping on penalty
  if (stanceId === 'stoic' && (statDeltas[2] ?? 0) < 0) {
    statDeltas[2] = 0;
  }

  // 4. Base NPC relationship deltas whenever speaking with an NPC
  if (hasNpc) {
    addDelta(
      npcDeltas,
      'familiarity',
      alignment === 'bonus' ? 4 : alignment === 'penalty' ? 1 : 2
    );
    addDelta(
      npcDeltas,
      'trust',
      alignment === 'bonus' ? 4 : alignment === 'penalty' ? -3 : 1
    );
  }

  // Prune zeroes and build clean unboxed summary string
  const statParts: string[] = [];
  let positiveCount = 0;
  let negativeCount = 0;

  for (const cellId of STAT_DISPLAY_ORDER) {
    const delta = statDeltas[cellId] ?? 0;
    if (delta === 0) {
      delete statDeltas[cellId];
      continue;
    }
    if (delta > 0) positiveCount += 1;
    else negativeCount += 1;
    statParts.push(`${formatSigned(delta)} ${STAT_LABELS[cellId]}`);
  }

  const npcParts: string[] = [];
  for (const key of NPC_STAT_ORDER) {
    const delta = npcDeltas[key] ?? 0;
    if (delta === 0) {
      delete npcDeltas[key];
      continue;
    }
    if (delta > 0) positiveCount += 1;
    else negativeCount += 1;
    npcParts.push(`${formatSigned(delta)} ${NPC_STAT_LABELS[key]}`);
  }

  const summarySegments: string[] = [...statParts];
  if (targetNpcName && npcParts.length > 0) {
    summarySegments.push(`${targetNpcName}: ${npcParts.join(', ')}`);
  }

  const tone: StanceChoiceEffects['tone'] =
    negativeCount === 0 && positiveCount > 0
      ? 'positive'
      : positiveCount === 0 && negativeCount > 0
        ? 'negative'
        : 'mixed';

  return {
    statDeltas,
    npcDeltas,
    effectSummary: summarySegments.join(' · '),
    tone,
  };
}
