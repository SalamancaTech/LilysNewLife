import type {
  FinanceState,
  NpcGroupId,
  NpcProfile,
  RelationalScoreKey,
  RelationalScores,
} from '../types/game';
import { assetUrl } from '../utils/assetUrl';

export const NPC_GROUPS: ReadonlyArray<{ id: NpcGroupId; label: string }> = [
  { id: 'anchors', label: 'Anchors / Core' },
  { id: 'job-academia', label: 'Job / Academia' },
  { id: 'retail-services', label: 'Retail / Services' },
  { id: 'high-risk-transit', label: 'High-Risk / Transit' },
  { id: 'nightlife', label: 'Nightlife' },
];

export const RELATIONAL_SCORE_META: ReadonlyArray<{
  key: RelationalScoreKey;
  label: string;
  focus: string;
  gradient: string;
}> = [
  {
    key: 'familiarity',
    label: 'Familiarity',
    focus: 'Baseline relationship & introductory tiers',
    gradient:
      'from-sky-400 via-cyan-400 to-teal-300 dark:from-cyan-500 dark:via-sky-400 dark:to-teal-300',
  },
  {
    key: 'trust',
    label: 'Trust',
    focus: 'Friendship, loyalty & personal secrets',
    gradient:
      'from-emerald-400 via-teal-400 to-cyan-400 dark:from-emerald-500 dark:via-teal-400 dark:to-emerald-300',
  },
  {
    key: 'attraction',
    label: 'Attraction',
    focus: 'Romantic & physical interest (Presentation, Will, Social Class)',
    gradient:
      'from-pink-400 via-fuchsia-500 to-purple-400 dark:from-fuchsia-500 dark:via-pink-400 dark:to-rose-300',
  },
  {
    key: 'desire',
    label: 'Desire',
    focus: 'Active physical intent & initiation threshold',
    gradient:
      'from-rose-500 via-red-500 to-amber-400 dark:from-rose-500 dark:via-red-400 dark:to-orange-300',
  },
];

const ZERO_SCORES: RelationalScores = {
  familiarity: 0,
  trust: 0,
  attraction: 0,
  desire: 0,
};

function makeScores(partial?: Partial<RelationalScores>): RelationalScores {
  return { ...ZERO_SCORES, ...(partial ?? {}) };
}

export const INITIAL_NPCS: ReadonlyArray<NpcProfile> = [
  // I. ANCHORS / CORE
  {
    id: 'mitch',
    name: 'Mitch',
    role: 'Roommate / Anchor',
    group: 'anchors',
    subgroup: 'Home & Physical Anchors',
    primaryZones: 'The Pink House (Living Room, Bathroom)',
    homeLocationId: 1,
    homeSubLocationId: '1.5',
    locationIds: [1, 2],
    scores: makeScores({ familiarity: 60, trust: 50 }),
  },
  {
    id: 'repairman',
    name: 'Repairman',
    role: 'Apartment',
    group: 'anchors',
    subgroup: 'Home & Physical Anchors',
    primaryZones: 'The Pink House (Bathroom, Closet)',
    homeLocationId: 1,
    homeSubLocationId: '1.3',
    locationIds: [1, 9],
    scores: makeScores({ familiarity: 10 }),
  },

  // II. JOB / ACADEMIA — University
  {
    id: 'alex',
    name: 'Alex',
    role: 'Rival / Anchor',
    group: 'job-academia',
    subgroup: 'University',
    primaryZones: 'Business Class, University Bathroom',
    homeLocationId: 15,
    homeSubLocationId: '15.3',
    locationIds: [15],
    scores: makeScores({ familiarity: 35, trust: 10 }),
  },
  {
    id: 'prof-david-wells',
    name: 'Prof. David Wells',
    role: 'Business Professor',
    group: 'job-academia',
    subgroup: 'University',
    primaryZones: 'Business Class, Library Stacks',
    homeLocationId: 15,
    homeSubLocationId: '15.3',
    locationIds: [15],
    scores: makeScores({ familiarity: 20, trust: 15 }),
  },
  {
    id: 'prof-aisha-khan',
    name: 'Prof. Aisha Khan',
    role: 'Arts Professor',
    group: 'job-academia',
    subgroup: 'University',
    primaryZones: 'Arts Theory Class',
    homeLocationId: 15,
    homeSubLocationId: '15.1',
    locationIds: [15],
    scores: makeScores({ familiarity: 25, trust: 20 }),
  },
  {
    id: 'sonia-kaur',
    name: 'Sonia Kaur',
    role: 'Classmate',
    group: 'job-academia',
    subgroup: 'University',
    primaryZones: 'Business Class, Library Stacks',
    homeLocationId: 15,
    homeSubLocationId: '15.3',
    locationIds: [15],
    scores: makeScores({ familiarity: 15, trust: 10 }),
  },
  {
    id: 'maria-reyes',
    name: 'Maria Reyes',
    role: 'Classmate',
    group: 'job-academia',
    subgroup: 'University',
    primaryZones: 'Arts Theory Class, University Bathroom',
    homeLocationId: 15,
    homeSubLocationId: '15.1',
    locationIds: [15],
    scores: makeScores({ familiarity: 20, trust: 15 }),
  },
  {
    id: 'brandon-chen',
    name: 'Brandon Chen',
    role: 'Classmate',
    group: 'job-academia',
    subgroup: 'University',
    primaryZones: 'Business Class',
    homeLocationId: 15,
    homeSubLocationId: '15.3',
    locationIds: [15],
    scores: makeScores({ familiarity: 15, trust: 10 }),
  },

  // II. JOB / ACADEMIA — Wrestling Team (University)
  {
    id: 'coach',
    name: 'Coach',
    role: 'Head Coach / Mentor',
    group: 'job-academia',
    subgroup: 'Wrestling Team',
    primaryZones: "The Mat, Men's Locker Room",
    homeLocationId: 16,
    homeSubLocationId: '16.3',
    locationIds: [16],
    scores: makeScores({ familiarity: 25, trust: 15 }),
  },
  {
    id: 'jake',
    name: 'Jake',
    role: 'Teammate / Anchor',
    group: 'job-academia',
    subgroup: 'Wrestling Team',
    primaryZones: "The Mat, Men's Locker Room",
    homeLocationId: 16,
    homeSubLocationId: '16.3',
    locationIds: [16],
    scores: makeScores({ familiarity: 45, trust: 40 }),
  },
  {
    id: 'assistant-coach-reynolds',
    name: 'Assistant Coach Reynolds',
    role: 'Assistant Coach',
    group: 'job-academia',
    subgroup: 'Wrestling Team',
    primaryZones: 'The Mat',
    homeLocationId: 16,
    homeSubLocationId: '16.3',
    locationIds: [16],
    scores: makeScores({ familiarity: 20, trust: 20 }),
  },
  {
    id: 'marco',
    name: 'Marco',
    role: 'Teammate',
    group: 'job-academia',
    subgroup: 'Wrestling Team',
    primaryZones: 'The Mat',
    homeLocationId: 16,
    homeSubLocationId: '16.3',
    locationIds: [16],
    scores: makeScores({ familiarity: 20, trust: 10 }),
  },
  {
    id: 'chris',
    name: 'Chris',
    role: 'Teammate',
    group: 'job-academia',
    subgroup: 'Wrestling Team',
    primaryZones: 'The Mat',
    homeLocationId: 16,
    homeSubLocationId: '16.3',
    locationIds: [16],
    scores: makeScores({ familiarity: 15, trust: 15 }),
  },
  {
    id: 'liam',
    name: 'Liam',
    role: 'Teammate',
    group: 'job-academia',
    subgroup: 'Wrestling Team',
    primaryZones: "The Mat, Men's Locker Room",
    homeLocationId: 16,
    homeSubLocationId: '16.3',
    locationIds: [16],
    scores: makeScores({ familiarity: 20, trust: 15 }),
  },

  // II. JOB / ACADEMIA — The Factory
  {
    id: 'foreman',
    name: 'Foreman (Unnamed)',
    role: 'Foreman',
    group: 'job-academia',
    subgroup: 'The Factory',
    primaryZones: 'Main Floor, Lockers',
    homeLocationId: 21,
    homeSubLocationId: '21.4',
    locationIds: [21],
    scores: makeScores({ familiarity: 10 }),
  },

  // III. RETAIL / SERVICES — Doctor's Office
  {
    id: 'dr-anya-sharma',
    name: 'Dr. Anya Sharma',
    role: 'Doctor',
    group: 'retail-services',
    subgroup: "Doctor's Office",
    primaryZones: 'The Exam Room',
    homeLocationId: null,
    homeSubLocationId: null,
    locationIds: [],
    scores: makeScores({ familiarity: 10, trust: 15 }),
  },
  {
    id: 'nurse-lisa-ramirez',
    name: 'Nurse Lisa Ramirez',
    role: 'Nurse',
    group: 'retail-services',
    subgroup: "Doctor's Office",
    primaryZones: 'The Exam Room, Waiting Room',
    homeLocationId: null,
    homeSubLocationId: null,
    locationIds: [],
    scores: makeScores({ familiarity: 15, trust: 20 }),
  },
  {
    id: 'kenji-tanaka',
    name: 'Kenji Tanaka',
    role: 'Receptionist',
    group: 'retail-services',
    subgroup: "Doctor's Office",
    primaryZones: 'The Waiting Room',
    homeLocationId: null,
    homeSubLocationId: null,
    locationIds: [],
    scores: makeScores({ familiarity: 10 }),
  },

  // III. RETAIL / SERVICES — Supermarket
  {
    id: 'manager-denise',
    name: 'Manager Denise',
    role: 'Manager',
    group: 'retail-services',
    subgroup: 'Supermarket',
    primaryZones: 'Back Office, Checkout Line',
    homeLocationId: 18,
    homeSubLocationId: '18.2',
    locationIds: [18],
    scores: makeScores({ familiarity: 15 }),
  },
  {
    id: 'butcher-finn',
    name: 'Butcher Finn',
    role: 'Butcher',
    group: 'retail-services',
    subgroup: 'Supermarket',
    primaryZones: 'Loading Bay, Meat Counter',
    homeLocationId: 18,
    homeSubLocationId: '18.5',
    locationIds: [18],
    scores: makeScores({ familiarity: 10 }),
  },
  {
    id: 'stocker-chloe',
    name: 'Stocker Chloe',
    role: 'Stocker',
    group: 'retail-services',
    subgroup: 'Supermarket',
    primaryZones: 'Main Aisles, Checkout Line',
    homeLocationId: 18,
    homeSubLocationId: '18.4',
    locationIds: [18],
    scores: makeScores({ familiarity: 15, trust: 10 }),
  },
  {
    id: 'cashier-elena',
    name: 'Cashier Elena',
    role: 'Cashier',
    group: 'retail-services',
    subgroup: 'Supermarket',
    primaryZones: 'Checkout Line',
    homeLocationId: 18,
    homeSubLocationId: '18.3',
    locationIds: [18],
    scores: makeScores({ familiarity: 20, trust: 15 }),
  },

  // III. RETAIL / SERVICES — Pawn Shop
  {
    id: 'sally',
    name: 'Sally',
    role: 'Owner',
    group: 'retail-services',
    subgroup: "Pawn Shop (Sally's Sleazy Cash & Gold)",
    primaryZones: 'The Counter, Pawn Office',
    homeLocationId: 13,
    homeSubLocationId: '13.1',
    locationIds: [13],
    scores: makeScores({ familiarity: 15 }),
  },
  {
    id: 'dorian',
    name: 'Dorian',
    role: 'Enforcer',
    group: 'retail-services',
    subgroup: "Pawn Shop (Sally's Sleazy Cash & Gold)",
    primaryZones: 'The Counter, Pawn Dumpster',
    homeLocationId: 13,
    homeSubLocationId: '13.1',
    locationIds: [13],
    scores: makeScores({ familiarity: 5 }),
  },

  // III. RETAIL / SERVICES — Boutique
  {
    id: 'tiffany',
    name: 'Tiffany',
    role: 'Sales Agent',
    group: 'retail-services',
    subgroup: 'Boutique (A Whole New U)',
    primaryZones: 'Fitting Rooms, The Cash Register',
    homeLocationId: 5,
    homeSubLocationId: '5.3',
    locationIds: [5],
    scores: makeScores({ familiarity: 20, trust: 10 }),
  },
  {
    id: 'marcus',
    name: 'Marcus',
    role: 'Tailor',
    group: 'retail-services',
    subgroup: 'Boutique (A Whole New U)',
    primaryZones: 'Fitting Rooms',
    homeLocationId: 5,
    homeSubLocationId: '5.3',
    locationIds: [5],
    scores: makeScores({ familiarity: 15, trust: 15 }),
  },

  // III. RETAIL / SERVICES — Coffee Shop
  {
    id: 'veronica',
    name: 'Veronica',
    role: 'Roaster',
    group: 'retail-services',
    subgroup: 'Coffee Shop (Sleepy Sandras)',
    primaryZones: 'The Counter, The Basement',
    homeLocationId: 4,
    homeSubLocationId: '4.1',
    locationIds: [4],
    scores: makeScores({ familiarity: 20, trust: 15 }),
  },
  {
    id: 'jax',
    name: 'Jax',
    role: 'Barista',
    group: 'retail-services',
    subgroup: 'Coffee Shop (Sleepy Sandras)',
    primaryZones: 'The Counter, The Tables',
    homeLocationId: 4,
    homeSubLocationId: '4.3',
    locationIds: [4],
    scores: makeScores({ familiarity: 25, trust: 20 }),
  },

  // III. RETAIL / SERVICES — Diner
  {
    id: 'esther',
    name: 'Esther',
    role: 'Waitress',
    group: 'retail-services',
    subgroup: "Diner (Lena's)",
    primaryZones: 'The Counter, The Booths',
    homeLocationId: 8,
    homeSubLocationId: '8.1',
    locationIds: [8],
    scores: makeScores({ familiarity: 25, trust: 20 }),
  },
  {
    id: 'benji',
    name: 'Benji',
    role: 'Cook',
    group: 'retail-services',
    subgroup: "Diner (Lena's)",
    primaryZones: 'The Kitchen, The Counter',
    homeLocationId: 8,
    homeSubLocationId: '8.2',
    locationIds: [8],
    scores: makeScores({ familiarity: 20, trust: 20 }),
  },

  // IV. HIGH-RISK / TRANSIT — Gym & Pool
  {
    id: 'tristan',
    name: 'Tristan',
    role: 'Trainer',
    group: 'high-risk-transit',
    subgroup: 'Gym (Pump It!) & Pool',
    primaryZones: 'The Mat (old location), Sauna, Pool',
    homeLocationId: 11,
    homeSubLocationId: '11.6',
    locationIds: [11, 12],
    scores: makeScores({ familiarity: 15 }),
  },
  {
    id: 'simone',
    name: 'Simone',
    role: 'Analyst',
    group: 'high-risk-transit',
    subgroup: 'Gym (Pump It!) & Pool',
    primaryZones: "Sauna, Women's Locker Rooms",
    homeLocationId: 11,
    homeSubLocationId: '11.6',
    locationIds: [11, 12],
    scores: makeScores({ familiarity: 15, trust: 10 }),
  },
  {
    id: 'coach-elara',
    name: 'Coach Elara',
    role: 'Authority Figure - Pool',
    group: 'high-risk-transit',
    subgroup: 'Gym (Pump It!) & Pool',
    primaryZones: 'Pool',
    homeLocationId: 12,
    homeSubLocationId: '12.2',
    locationIds: [12],
    scores: makeScores({ familiarity: 10 }),
  },
  {
    id: 'zachary',
    name: 'Zachary',
    role: 'Lifeguard - Pool',
    group: 'high-risk-transit',
    subgroup: 'Gym (Pump It!) & Pool',
    primaryZones: "Pool, Women's Locker Rooms (Exterior Scrutiny)",
    homeLocationId: 12,
    homeSubLocationId: '12.4',
    locationIds: [12],
    scores: makeScores({ familiarity: 15 }),
  },

  // IV. HIGH-RISK / TRANSIT — The Park & Trail
  {
    id: 'the-roughneck',
    name: 'The Roughneck',
    role: 'Antagonist',
    group: 'high-risk-transit',
    subgroup: 'The Park & Trail',
    primaryZones: 'Muddy Trail, Off-Trail',
    homeLocationId: 19,
    homeSubLocationId: '19.5',
    locationIds: [19],
    scores: makeScores(),
  },
  {
    id: 'fern',
    name: 'Fern',
    role: 'Horticulturist',
    group: 'high-risk-transit',
    subgroup: 'The Park & Trail',
    primaryZones: 'Off-Trail, Viewpoint',
    homeLocationId: 19,
    homeSubLocationId: '19.8',
    locationIds: [19],
    scores: makeScores({ familiarity: 15, trust: 15 }),
  },
  {
    id: 'jasper',
    name: 'Jasper',
    role: 'Skater',
    group: 'high-risk-transit',
    subgroup: 'The Park & Trail',
    primaryZones: 'Viewpoint, Muddy Trail (high-speed transit)',
    homeLocationId: 19,
    homeSubLocationId: '19.4',
    locationIds: [19],
    scores: makeScores({ familiarity: 15 }),
  },

  // IV. HIGH-RISK / TRANSIT — Transit Hub
  {
    id: 'helena',
    name: 'Helena',
    role: 'Kiosk Agent',
    group: 'high-risk-transit',
    subgroup: 'Transit Hub',
    primaryZones: "Security Office, Janitor's Closet",
    homeLocationId: null,
    homeSubLocationId: null,
    locationIds: [],
    scores: makeScores({ familiarity: 10 }),
  },
  {
    id: 'ramone',
    name: 'Ramone',
    role: 'Vagrant',
    group: 'high-risk-transit',
    subgroup: 'Transit Hub',
    primaryZones: 'Underground Tunnels, Main Platform',
    homeLocationId: null,
    homeSubLocationId: null,
    locationIds: [],
    scores: makeScores({ familiarity: 10 }),
  },

  // V. NIGHTLIFE — Movie Theatre
  {
    id: 'rhiannon',
    name: 'Rhiannon',
    role: 'Projectionist',
    group: 'nightlife',
    subgroup: "Movie Theatre (Flick's Flixx)",
    primaryZones: 'Projector Room',
    homeLocationId: 14,
    homeSubLocationId: '14.3',
    locationIds: [14],
    scores: makeScores({ familiarity: 15, trust: 10 }),
  },
  {
    id: 'oscar',
    name: 'Oscar',
    role: 'Concession Mgr',
    group: 'nightlife',
    subgroup: "Movie Theatre (Flick's Flixx)",
    primaryZones: 'Concessions',
    homeLocationId: 14,
    homeSubLocationId: '14.1',
    locationIds: [14],
    scores: makeScores({ familiarity: 15, trust: 10 }),
  },

  // V. NIGHTLIFE — Nightclub
  {
    id: 'silas',
    name: 'Silas',
    role: 'Owner',
    group: 'nightlife',
    subgroup: 'Nightclub (Shut Up & Dance)',
    primaryZones: 'The Bar',
    homeLocationId: 7,
    homeSubLocationId: '7.2',
    locationIds: [7],
    scores: makeScores({ familiarity: 10 }),
  },
  {
    id: 'cora',
    name: 'Cora',
    role: 'DJ',
    group: 'nightlife',
    subgroup: 'Nightclub (Shut Up & Dance)',
    primaryZones: 'The Dance Floor, The Bar (Observation)',
    homeLocationId: 7,
    homeSubLocationId: '7.4',
    locationIds: [7],
    scores: makeScores({ familiarity: 20, trust: 15 }),
  },
  {
    id: 'alistair',
    name: 'Alistair',
    role: 'Bouncer',
    group: 'nightlife',
    subgroup: 'Nightclub (Shut Up & Dance)',
    primaryZones: 'The Front Entrance, VIP Lounge',
    homeLocationId: 7,
    homeSubLocationId: '7.1',
    locationIds: [7],
    scores: makeScores({ familiarity: 5 }),
  },
  {
    id: 'roxy',
    name: 'Roxy',
    role: 'Dance Muse',
    group: 'nightlife',
    subgroup: 'Nightclub (Shut Up & Dance)',
    primaryZones: 'The Dance Floor',
    homeLocationId: 7,
    homeSubLocationId: '7.3',
    locationIds: [7],
    scores: makeScores({ familiarity: 20, trust: 15 }),
  },
];

export function createInitialNpcScores(): Record<string, RelationalScores> {
  const map: Record<string, RelationalScores> = {};
  for (const npc of INITIAL_NPCS) {
    map[npc.id] = { ...npc.scores };
  }
  return map;
}

export function getRelationshipTier(score: number): string {
  if (score >= 80) return 'Devoted';
  if (score >= 60) return 'Close';
  if (score >= 40) return 'Warm';
  if (score >= 20) return 'Acquainted';
  return 'Distant';
}

export function getGroupLabel(groupId: NpcGroupId): string {
  return NPC_GROUPS.find((g) => g.id === groupId)?.label ?? groupId;
}

export function getNpcAssetPaths(npcId: string) {
  const base = assetUrl(`assets/characters/${npcId}`);
  return {
    baseDir: base,
    profileDir: `${base}/profile`,
    profileImage: `${base}/profile/profile.png`,
    neutralDir: `${base}/neutral`,
    emotionalDir: `${base}/emotional`,
  };
}

export const INITIAL_FINANCES: FinanceState = {
  balance: 250,
  transactions: [
    {
      id: 'init-1',
      label: 'Starting Wallet Balance',
      amount: 250,
      day: 1,
      stageName: 'Dawn-1',
    },
  ],
};
