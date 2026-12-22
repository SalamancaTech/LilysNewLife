import type {
  ActiveLocationState,
  ContextualActionOption,
  Day1EveningVenue,
  Day1Segment,
  Day1SlotNumber,
  Day1StoryLogEntry,
  Day1StoryState,
  IntentId,
  NavigationGuide,
  PlayerArchetype,
  StanceAlignment,
  StanceId,
  StanceMatrixChoice,
  StanceMatrixResult,
  StatusBarState,
  WardrobeState,
} from '../types/game';
import { getIntentById, getStanceById } from './stanceMatrix';
import { getClothingItemById } from './wardrobe';

export const COFFEE_UNIFORM_ITEM_ID = 'item_uniform_coffee_apron';

export interface ArchetypeDefinition {
  id: PlayerArchetype;
  label: string;
  mirrorReaction: string;
  summary: string;
  statDeltas: Partial<Record<number, number>>;
  ashleyGiftItemId: string;
  ashleyGiftPitch: string;
  mitchStyleComment: string;
}

export const ARCHETYPE_DEFINITIONS: ReadonlyArray<ArchetypeDefinition> = [
  {
    id: 'shy',
    label: 'Shy',
    mirrorReaction:
      'Step back from the mirror, cheeks burning—this reflection feels impossibly exposed and surreal.',
    summary: '+2 Grace · +1 Wit · -1 Intimidation',
    statDeltas: { 4: 2, 3: 1, 5: -1 },
    ashleyGiftItemId: 'item_top_offshoulder',
    ashleyGiftPitch:
      'Soft, effortless, and cute without screaming for attention—trust me, this off-shoulder knit was made for you.',
    mitchStyleComment:
      'You look comfortable and approachable—just keep your guard up so people do not mistake quietness for an easy target.',
  },
  {
    id: 'confident',
    label: 'Confident',
    mirrorReaction:
      'Square your shoulders and study every angle—if this is your life now, you refuse to shrink inside it.',
    summary: '+3 Confidence · +10 Will',
    statDeltas: { 2: 3, 8: 10 },
    ashleyGiftItemId: 'item_body_blazerdress',
    ashleyGiftPitch:
      'If you are going to walk in like you own the room, you need structure—this blazer dress commands instant respect.',
    mitchStyleComment:
      'You carry yourself like you mean business. That helps—just pick your battles before someone tries to test your nerve.',
  },
  {
    id: 'prudish',
    label: 'Prudish',
    mirrorReaction:
      'Tug the hem down and avert your eyes—whatever happened, your modesty and boundaries are non-negotiable.',
    summary: '+8 Will · +8 NBA · +1 Grace',
    statDeltas: { 8: 8, 7: 8, 4: 1 },
    ashleyGiftItemId: 'item_top_turtleneck',
    ashleyGiftPitch:
      'Covered up does not have to mean invisible—a fitted black turtleneck looks sharp, chic, and completely armored.',
    mitchStyleComment:
      'Smart, practical, zero fuss. Keeping clear boundaries early saves you a lot of headaches around this neighborhood.',
  },
  {
    id: 'sensual',
    label: 'Sensual',
    mirrorReaction:
      'Tilt your chin and trace the curve of your collarbone—there is an undeniable magnetism staring back.',
    summary: '+3 Grace · +1 Confidence · +10 NBA',
    statDeltas: { 4: 3, 2: 1, 7: 10 },
    ashleyGiftItemId: 'item_body_velvet',
    ashleyGiftPitch:
      'Oh, you already know how to work a silhouette—this velvet wrap dress turns heads without even trying.',
    mitchStyleComment:
      'People are definitely going to notice you in that. Stay sharp about who gets close and keep an exit plan in mind.',
  },
  {
    id: 'timid',
    label: 'Timid',
    mirrorReaction:
      'Grip the sink edge while your heart hammers—you just want to stay quiet, blend in, and survive today.',
    summary: '+3 Wit · +5 Vitality · -8 Will',
    statDeltas: { 3: 3, 6: 5, 8: -8 },
    ashleyGiftItemId: 'item_body_romper',
    ashleyGiftPitch:
      'Zero wardrobe malfunctions, super comfy, and easy to move in—this jersey romper lets you breathe while still looking put-together.',
    mitchStyleComment:
      'Low-key and easy to move in—good call. Remember you are allowed to say no cleanly and walk away whenever a room feels off.',
  },
  {
    id: 'tough',
    label: 'Tough',
    mirrorReaction:
      'Narrow your eyes and roll your shoulders—new body or not, nobody in this city is pushing you around.',
    summary: '+3 Intimidation · +10 Will · +5 Vitality',
    statDeltas: { 5: 3, 8: 10, 6: 5 },
    ashleyGiftItemId: 'item_top_flannel',
    ashleyGiftPitch:
      'Rugged, sharp, and unapologetic—throw this flannel into the rotation and nobody is going to mess with your vibe.',
    mitchStyleComment:
      'You look ready to stare down a freight train. Just remember a calm boundary often works faster than a standoff.',
  },
];

export function getArchetypeById(
  id: PlayerArchetype | null
): ArchetypeDefinition | null {
  if (!id) return null;
  return ARCHETYPE_DEFINITIONS.find((a) => a.id === id) ?? null;
}

export interface KitchenBuffOption {
  id: string;
  label: string;
  subtext: string;
  buffLabel: string;
  statDeltas: Partial<Record<number, number>>;
  narration: string;
}

export const KITCHEN_BUFF_OPTIONS: ReadonlyArray<KitchenBuffOption> = [
  {
    id: 'hearty-black',
    label: 'Hearty Eggs & Black Coffee',
    subtext: '+12 Vitality · +6 Will · -1 Grace (Steady stamina, slightly wired)',
    buffLabel: 'Hearty Fuel (+Vitality, +Will)',
    statDeltas: { 6: 12, 8: 6, 4: -1 },
    narration:
      'You cook a proper plate and down a mug of strong black coffee. Your energy surges and your spine straightens—you feel ready for a real shift, even if your hands buzz faintly.',
  },
  {
    id: 'pastry-latte',
    label: 'Warm Pastry & Sweet Latte',
    subtext: '+2 Confidence · +2 Grace · +4 Vitality (Poised social warmth)',
    buffLabel: 'Sweet Poise (+Confidence, +Grace)',
    statDeltas: { 2: 2, 4: 2, 6: 4 },
    narration:
      'The vanilla aroma steadies your nerves. Every movement feels smoother, lighter, and more deliberate—less raw stamina, more social polish.',
  },
  {
    id: 'toast-espresso',
    label: 'Dry Toast & Double Espresso',
    subtext: '+3 Wit · +1 Intimidation · -4 Vitality (Sharp mind, light stomach)',
    buffLabel: 'Espresso Edge (+Wit, +Intimidation)',
    statDeltas: { 3: 3, 5: 1, 6: -4 },
    narration:
      'Two quick shots of espresso snap your mind into high-definition focus. You read every detail in the room faster, trading a little comfort for razor-sharp perception.',
  },
];

export interface CoffeeCustomerEvent {
  npcId: string;
  name: string;
  morningPrompt: string;
  rushPrompt: string;
  checkStat: number;
  checkStatLabel: string;
}

export const COFFEE_SHIFT_CUSTOMERS: ReadonlyArray<CoffeeCustomerEvent> = [
  {
    npcId: 'aric',
    name: 'Aric',
    morningPrompt:
      'Aric taps his laptop bag impatiently, ordering a triple oat cortado with three temperature tweaks while testing whether you can keep up.',
    rushPrompt:
      'Aric cuts near the front of the lunch line demanding his oat cortado before his seminar, loudly questioning how fast the new barista works.',
    checkStat: 3,
    checkStatLabel: 'Wit',
  },
  {
    npcId: 'finn-student',
    name: 'Finn',
    morningPrompt:
      'Finn holds a sketchbook under one arm and sheepishly asks if you can recreate a spiced honey latte he half-remembers from last month.',
    rushPrompt:
      'Finn accidentally knocks over a stack of cup sleeves mid-rush, flushing crimson while the line groans behind him.',
    checkStat: 4,
    checkStatLabel: 'Grace',
  },
  {
    npcId: 'sonia-kaur',
    name: 'Sonia Kaur',
    morningPrompt:
      'Sonia scrutinizes the pastry case and asks for an exact allergen breakdown plus a half-caf macchiato timed to the second.',
    rushPrompt:
      'Sonia spots a mix-up on her mobile pickup cup during peak rush and calmly asks you to fix it while four drinks steam behind you.',
    checkStat: 3,
    checkStatLabel: 'Wit',
  },
  {
    npcId: 'brandon-chen',
    name: 'Brandon Chen',
    morningPrompt:
      'Brandon leans across the counter with a grin, teasing you about being the new face at Sleepy Sandra’s while changing his order twice.',
    rushPrompt:
      'Brandon tries to joke his way into a free espresso upgrade while the queue stretches to the door.',
    checkStat: 2,
    checkStatLabel: 'Confidence',
  },
  {
    npcId: 'maria-reyes',
    name: 'Maria Reyes',
    morningPrompt:
      'Maria smiles warmly and asks for a recommendation—she wants something artistic and bold that fits today’s weather.',
    rushPrompt:
      'Maria is juggling two canvas totes and drops her change across the counter right as the espresso grinder screams.',
    checkStat: 4,
    checkStatLabel: 'Grace',
  },
  {
    npcId: 'ravi',
    name: 'Ravi',
    morningPrompt:
      'Ravi looks exhausted from studying and quietly asks for the strongest legal cup in the shop without burning his tongue.',
    rushPrompt:
      'Ravi freezes up trying to remember his group’s five-drink order while impatient customers sigh behind him.',
    checkStat: 2,
    checkStatLabel: 'Confidence',
  },
  {
    npcId: 'isabelle',
    name: 'Isabelle',
    morningPrompt:
      'Isabelle checks her watch and delivers a rapid-fire sugar-free syrup order, watching your posture with sharp evaluation.',
    rushPrompt:
      'Isabelle raises an eyebrow at the wait time and demands to know whether her matcha was whisked properly.',
    checkStat: 8,
    checkStatLabel: 'Will',
  },
  {
    npcId: 'cassian',
    name: 'Cassian',
    morningPrompt:
      'Cassian slides a crisp bill onto the counter with an appraising look, asking if you always look this composed before noon.',
    rushPrompt:
      'Cassian lingers at the pickup bar trying to hold your gaze while three other orders hit the pass.',
    checkStat: 5,
    checkStatLabel: 'Intimidation',
  },
  {
    npcId: 'maya',
    name: 'Maya',
    morningPrompt:
      'Maya compliments your apron and asks if you know which roast Veronica pulled this morning.',
    rushPrompt:
      'Maya asks for an urgent iced latte remake with oat milk right as the steam wand clogs.',
    checkStat: 4,
    checkStatLabel: 'Grace',
  },
  {
    npcId: 'leo',
    name: 'Leo',
    morningPrompt:
      'Leo sketches on a napkin while ordering a cold brew float, watching to see how you handle his deadpan humor.',
    rushPrompt:
      'Leo’s cold brew lid pops loose on the counter in the middle of the rush—quick reflexes needed.',
    checkStat: 2,
    checkStatLabel: 'Confidence',
  },
];

export interface BoutiqueCatalogEntry {
  itemId: string;
  price: number;
  pitch: string;
  statusNote: string;
}

export const BOUTIQUE_FEATURED_ITEMS: ReadonlyArray<BoutiqueCatalogEntry> = [
  {
    itemId: 'item_body_sundress',
    price: 45,
    pitch: 'Breezy floral silhouette—effortless daytime charm with high Grace synergy.',
    statusNote: 'Casual Chic',
  },
  {
    itemId: 'item_top_blouse',
    price: 60,
    pitch: 'Crisp silk button-down that upgrades every room you walk into.',
    statusNote: 'Polished Status',
  },
  {
    itemId: 'item_body_bodycon',
    price: 85,
    pitch: 'Nightlife showstopper—turns heads instantly at Shut Up & Dance.',
    statusNote: 'VIP Appeal',
  },
  {
    itemId: 'item_body_trench',
    price: 110,
    pitch: 'Tailored waterproof beige coat—elevated silhouette in any storm.',
    statusNote: 'Luxury Outer Shell',
  },
];

export const FRIDGE_MEAL_BY_INTENT: Readonly<
  Record<IntentId, { label: string; statCellId: number; bonus: number; note: string }>
> = {
  engage: {
    label: 'Protein Recovery Bowl (+15 Vitality)',
    statCellId: 6,
    bonus: 15,
    note: 'Packed for heavy physical stamina tomorrow.',
  },
  demand: {
    label: 'Spicy Power Stir-Fry (+12 Will)',
    statCellId: 8,
    bonus: 12,
    note: 'Bold heat to stiffen your backbone tomorrow.',
  },
  query: {
    label: 'Herb-Crusted Brain Food (+3 Wit)',
    statCellId: 3,
    bonus: 3,
    note: 'Sharpens clarity and observation tomorrow.',
  },
  conceal: {
    label: 'Quiet Comfort Bento (+2 Wit)',
    statCellId: 3,
    bonus: 2,
    note: 'Steady, understated prep for keeping a poker face.',
  },
  praise: {
    label: 'Warm Glazed Chicken Plate (+3 Confidence)',
    statCellId: 2,
    bonus: 3,
    note: 'Comforting boost that lifts your poise tomorrow.',
  },
  reveal: {
    label: 'Homemade Pasta & Greens (+3 Grace)',
    statCellId: 4,
    bonus: 3,
    note: 'Balanced nourishment for smooth, centered energy.',
  },
  mock: {
    label: 'Smoky Pepper Skillet (+3 Intimidation)',
    statCellId: 5,
    bonus: 3,
    note: 'Gives you an unmistakable fiery edge tomorrow.',
  },
};

export function createStoryLogEntry(
  segment: Day1Segment,
  slot: Day1SlotNumber,
  title: string,
  body: string,
  opts?: { speaker?: string; outcome?: string; tone?: 'neutral' | 'success' | 'warning' }
): Day1StoryLogEntry {
  return {
    id: `story-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    segment,
    slot,
    title,
    body,
    ...(opts?.speaker ? { speaker: opts.speaker } : {}),
    ...(opts?.outcome ? { outcome: opts.outcome } : {}),
    ...(opts?.tone ? { tone: opts.tone } : {}),
  };
}

export function createInitialDay1Story(): Day1StoryState {
  return {
    active: true,
    segment: 'intro',
    slot: 1,
    archetype: null,
    activeBuffLabel: null,
    fridgeMealStat: null,
    intro: {
      visitedMirror: false,
      openedCloset: false,
      dressedForDay: false,
      kitchenDone: false,
    },
    dawn: {
      firstAnchor: null,
      firstAnchorDone: false,
      secondAnchorDone: false,
      ashleyGiftItemId: null,
      hiredByVeronica: false,
      uniformEquipped: false,
    },
    dayShift: {
      customerIndex: 0,
      seenCustomerIds: [],
      activeCustomerId: null,
      activePrompt: null,
      activeCheckStat: null,
      morningPasses: 0,
      rushPasses: 0,
      jaxDone: false,
      paidOut: false,
    },
    evening: {
      venue: null,
      cameFromFailedClub: false,
      bouncerResolved: false,
      vipUnlocked: false,
      clubArea: null,
      barSpot: null,
      boutiqueItemId: null,
      boutiqueDiscount: 0,
      boutiqueBought: false,
      streamRole: null,
      streamScore: 0,
      streamFallout: false,
      slot1Done: false,
      slot2Done: false,
      slot3Done: false,
    },
    storyLog: [
      createStoryLogEntry(
        'intro',
        1,
        'Waking Up Changed',
        'Morning light slips across unfamiliar sheets. Your oversized vintage tee hangs loosely over shoulders that feel lighter, narrower, and undeniably different—a wave of vertigo hits as you sit up. You need a mirror immediately to confirm what you are feeling.',
        { speaker: 'Lily' }
      ),
    ],
  };
}

export function createCompletedDay1Story(): Day1StoryState {
  const base = createInitialDay1Story();
  return {
    ...base,
    active: false,
    segment: 'complete',
    slot: 3,
    storyLog: [],
  };
}

/**
 * Checks whether Lily has put on an actual daytime outfit (either a dress/full-body piece
 * or both a top and bottoms) rather than remaining in her wakeup sleep tee + boxers.
 */
export function isLilyDressedForDay(wardrobe: WardrobeState): boolean {
  const hasDress = Boolean(wardrobe.equipped.dresses);
  const hasTopAndBottom = Boolean(
    wardrobe.equipped.tops && wardrobe.equipped.bottoms
  );
  return hasDress || hasTopAndBottom;
}

export function isWearingCoffeeUniform(wardrobe: WardrobeState): boolean {
  return wardrobe.equipped.jackets === COFFEE_UNIFORM_ITEM_ID;
}

export function pickNextCoffeeCustomer(
  seenCustomerIds: string[]
): CoffeeCustomerEvent {
  const unseen = COFFEE_SHIFT_CUSTOMERS.filter(
    (c) => !seenCustomerIds.includes(c.npcId)
  );
  const pool = unseen.length > 0 ? unseen : COFFEE_SHIFT_CUSTOMERS;
  const idx = Math.floor(Math.random() * pool.length);
  return pool[idx] ?? COFFEE_SHIFT_CUSTOMERS[0];
}

export function getSegmentClockStageIndex(
  segment: Day1Segment,
  slot: Day1SlotNumber
): number {
  if (segment === 'intro') return 1; // Pre-clock prologue uses Dawn twilight visual
  if (segment === 'dawn') return slot; // Dawn-1 (1), Dawn-2 (2), Dawn-3 (3)
  if (segment === 'day') return 6 + slot; // Noon-1 (7), Noon-2 (8), Noon-3 (9)
  if (segment === 'evening') return 9 + slot; // Eve-1 (10), Eve-2 (11), Eve-3 (12)
  return 13; // Night-1 (13) when Day 1 concludes
}

export function getDay1ClockBadgeLabel(story: Day1StoryState): string | null {
  if (!story.active) return null;
  if (story.segment === 'intro') {
    return `Intro ${story.slot}/3`;
  }
  return null;
}

export function getDay1NavigationGuide(
  story: Day1StoryState,
  activeLocation: ActiveLocationState,
  devMode: boolean
): NavigationGuide {
  if (!story.active || story.segment === 'complete') {
    return {
      active: false,
      segmentLabel: 'Free Roam',
      objectiveSummary: 'Explore the city freely.',
      allowedLocationIds: null,
      allowedSubLocationIds: null,
      recommendedLocationIds: [],
      recommendedSubLocationIds: [],
      lockReason: '',
    };
  }

  const wrap = (
    segmentLabel: string,
    objectiveSummary: string,
    allowedLocationIds: number[] | null,
    allowedSubLocationIds: Record<number, string[]> | null,
    recommendedLocationIds: number[],
    recommendedSubLocationIds: string[],
    lockReason: string
  ): NavigationGuide => ({
    active: true,
    segmentLabel,
    objectiveSummary,
    allowedLocationIds: devMode ? null : allowedLocationIds,
    allowedSubLocationIds: devMode ? null : allowedSubLocationIds,
    recommendedLocationIds,
    recommendedSubLocationIds,
    lockReason,
  });

  // INTRO SEGMENT (Pre-Clock)
  if (story.segment === 'intro') {
    if (story.slot === 1) {
      if (!story.intro.visitedMirror) {
        return wrap(
          'Intro · Slot 1/3',
          'Go to Lily Bathroom (1.3) to check the mirror.',
          [1],
          { 1: ['1.1', '1.3'] },
          [1],
          ['1.3'],
          'Check the Bathroom mirror first before exploring elsewhere.'
        );
      }
      return wrap(
        'Intro · Slot 1/3',
        'Choose your reaction in the mirror to set your Archetype.',
        [1],
        { 1: ['1.3'] },
        [1],
        ['1.3'],
        'Select your reaction in Cell 16 before leaving the Bathroom.'
      );
    }
    if (story.slot === 2) {
      return wrap(
        'Intro · Slot 2/3',
        activeLocation.subLocationId === '1.2'
          ? 'Open Lily’s Closet and put on a daytime outfit.'
          : 'Go to Lily Closet (1.2) to inspect both sides and get dressed.',
        [1],
        { 1: ['1.2', '1.3'] },
        [1],
        ['1.2'],
        'Head to Lily’s Closet (1.2) and get dressed before leaving home.'
      );
    }
    return wrap(
      'Intro · Slot 3/3',
      activeLocation.subLocationId === '1.4'
        ? 'Choose your food & coffee buff in the Kitchen.'
        : 'Go to Lily Kitchen (1.4) for food and coffee buffs.',
      [1],
      { 1: ['1.2', '1.4'] },
      [1],
      ['1.4'],
      'Stop by Lily’s Kitchen (1.4) for breakfast and coffee first.'
    );
  }

  // DAWN SEGMENT
  if (story.segment === 'dawn') {
    if (story.slot === 1) {
      return wrap(
        'Dawn · Slot 1/3',
        story.dawn.firstAnchor
          ? `Finish talking with ${story.dawn.firstAnchor === 'mitch' ? 'Mitch' : 'Ashley'} via the Stance Matrix.`
          : 'Visit Mitch’s Residence (#2) or Ashley’s Residence (#3) first.',
        story.dawn.firstAnchor
          ? [story.dawn.firstAnchor === 'mitch' ? 2 : 3]
          : [2, 3],
        null,
        story.dawn.firstAnchor
          ? [story.dawn.firstAnchor === 'mitch' ? 2 : 3]
          : [2, 3],
        story.dawn.firstAnchor
          ? [story.dawn.firstAnchor === 'mitch' ? '2.2' : '3.1']
          : ['2.2', '3.1'],
        'Visit either Mitch (#2) or Ashley (#3) to start your morning.'
      );
    }
    if (story.slot === 2) {
      const secondAnchor = story.dawn.firstAnchor === 'mitch' ? 'ashley' : 'mitch';
      const targetLoc = secondAnchor === 'mitch' ? 2 : 3;
      const targetName = secondAnchor === 'mitch' ? 'Mitch’s Residence (#2)' : 'Ashley’s Residence (#3)';
      return wrap(
        'Dawn · Slot 2/3',
        activeLocation.locationId === targetLoc
          ? `Talk with ${secondAnchor === 'mitch' ? 'Mitch' : 'Ashley'} via the Stance Matrix.`
          : `Now visit ${targetName} for the other perspective.`,
        [targetLoc],
        null,
        [targetLoc],
        [targetLoc === 2 ? '2.2' : '3.1'],
        `Visit ${targetName} before heading to your job interview.`
      );
    }
    return wrap(
      'Dawn · Slot 3/3',
      activeLocation.locationId === 4
        ? story.dawn.hiredByVeronica
          ? 'Put on Sleepy Sandra’s Barista Apron to start your Day shift.'
          : 'Speak with Veronica in the Manager’s Office to get hired.'
        : 'Select Sleepy Sandra’s Coffee Shop (#4) on the Map to meet Veronica.',
      [4],
      { 4: ['4.2'] },
      [4],
      ['4.2'],
      'Head to Sleepy Sandra’s Coffee Shop (#4) to meet Veronica and get hired.'
    );
  }

  // DAY SEGMENT (Coffee Shop Shift)
  if (story.segment === 'day') {
    if (story.slot === 1) {
      return wrap(
        'Day · Slot 1/3',
        `Work the Counter (4.1) — Customer ${Math.min(story.dayShift.customerIndex + 1, 3)} of 3.`,
        [4],
        { 4: ['4.1'] },
        [4],
        ['4.1'],
        'Finish your morning counter shift (3 customers) before leaving.'
      );
    }
    if (story.slot === 2) {
      return wrap(
        'Day · Slot 2/3',
        activeLocation.subLocationId === '4.4'
          ? 'Work the Coffee Basement (4.4) with co-worker Jax.'
          : 'Head down to Coffee Basement (4.4) to work with Jax.',
        [4],
        { 4: ['4.1', '4.4'] },
        [4],
        ['4.4'],
        'Go to the Coffee Basement (4.4) to work alongside Jax.'
      );
    }
    return wrap(
      'Day · Slot 3/3',
      activeLocation.subLocationId === '4.1'
        ? `Afternoon Rush (4.1) — Customer ${Math.min(story.dayShift.customerIndex + 1, 3)} of 3.`
        : 'Return to Coffee Cashier (4.1) for the afternoon rush!',
      [4],
      { 4: ['4.1', '4.4'] },
      [4],
      ['4.1'],
      'Return to the counter (4.1) to survive the afternoon rush and collect your pay.'
    );
  }

  // EVENING SEGMENT (5 Branching Venues)
  const venueToLoc: Record<Day1EveningVenue, number> = {
    boutique: 5,
    nightclub: 7,
    bar: 6,
    mitch: 2,
    ashley: 3,
  };

  if (!story.evening.venue) {
    const allowed = story.evening.cameFromFailedClub
      ? [5, 6, 2, 3]
      : [5, 7, 6, 2, 3];
    return wrap(
      `Evening · Slot ${story.slot}/3`,
      story.evening.cameFromFailedClub
        ? 'Turned away at the Nightclub—pick another Evening spot (Boutique #5, Bar #6, Mitch #2, or Ashley #3).'
        : 'Choose your Evening destination: Boutique (#5), Nightclub (#7), Bar (#6), Mitch’s (#2), or Ashley’s (#3).',
      allowed,
      null,
      allowed,
      [],
      story.evening.cameFromFailedClub
        ? 'Pick Boutique (#5), Bar (#6), Mitch’s (#2), or Ashley’s (#3) for the rest of the evening.'
        : 'Select one of the 5 Evening destinations on the Map.'
    );
  }

  const locId = venueToLoc[story.evening.venue];
  if (story.evening.venue === 'boutique') {
    const msg =
      story.slot === 1
        ? 'Meet Tiffany at Whole New U and learn about social status.'
        : story.slot === 2
          ? 'Shop around the Boutique and pick a garment.'
          : 'Buy or haggle with Tiffany using your Stance & Intent.';
    return wrap(
      `Evening · Slot ${story.slot}/3`,
      msg,
      [5],
      null,
      [5],
      ['5.1', '5.2'],
      'Finish your Boutique visit with Tiffany before wrapping up Day 1.'
    );
  }

  if (story.evening.venue === 'nightclub') {
    const msg =
      story.slot === 1
        ? 'Pass Alistair’s bouncer check at the Nightclub Entrance (7.1).'
        : story.slot === 2
          ? 'Choose the Club Dancefloor (7.3) or Club Bar (7.2).'
          : story.evening.vipUnlocked
            ? 'Explore Dancefloor, Club Bar, VIP Lounge, or Walk Home.'
            : 'Explore Dancefloor, Club Bar, or Walk Home.';
    return wrap(
      `Evening · Slot ${story.slot}/3`,
      msg,
      story.slot === 3 ? [7, 1] : [7],
      story.slot === 3
        ? {
            7: story.evening.vipUnlocked
              ? ['7.2', '7.3', '7.6']
              : ['7.2', '7.3'],
            1: ['1.1'],
          }
        : { 7: story.slot === 1 ? ['7.1'] : ['7.2', '7.3'] },
      [7],
      story.slot === 1 ? ['7.1'] : ['7.3', '7.2'],
      'Finish your Nightclub evening beat first.'
    );
  }

  if (story.evening.venue === 'bar') {
    const msg =
      story.slot === 1 || (story.slot === 2 && story.evening.cameFromFailedClub)
        ? 'Talk to bartenders Daliah, Damian, or both at Sins of the Flesh.'
        : story.slot === 2
          ? 'Stay at the Bar, visit Helena (Bar Bathroom), or Ramone (Bar Alley).'
          : 'Continue your spot, visit another Bar contact, or Walk Home.';
    return wrap(
      `Evening · Slot ${story.slot}/3`,
      msg,
      story.slot === 3 ? [6, 1] : [6],
      story.slot === 3
        ? { 6: ['6.2', '6.4', '6.5'], 1: ['1.1'] }
        : { 6: ['6.2', '6.4', '6.5'] },
      [6],
      ['6.2'],
      'Finish your Bar evening beat before moving on.'
    );
  }

  if (story.evening.venue === 'mitch') {
    const msg =
      story.slot === 1
        ? 'Talk with Mitch in his Kitchen while he cooks dinner.'
        : story.slot === 2
          ? 'Eat dinner with Mitch and hear his perspective on your day.'
          : 'Pick your Intent for Mitch’s take-home fridge meal!';
    return wrap(
      `Evening · Slot ${story.slot}/3`,
      msg,
      [2],
      null,
      [2],
      ['2.1', '2.2'],
      'Finish your evening dinner with Mitch first.'
    );
  }

  // Ashley's House (Stream Event)
  const ashleyMsg =
    story.slot === 1
      ? 'Use your Intent with Ashley to either JOIN or WATCH her live stream.'
      : story.slot === 2
        ? story.evening.cameFromFailedClub || story.evening.streamRole === 'watch'
          ? 'Support (or stir up) Ashley’s stream from the sidelines!'
          : 'Co-star on Ashley’s live stream via the Stance Matrix!'
        : 'Debrief the stream with Ashley in Ashley’s Bedroom (3.2) and collect your split.';
  return wrap(
    `Evening · Slot ${story.slot}/3`,
    ashleyMsg,
    [locId],
    null,
    [locId],
    story.slot === 3 ? ['3.2'] : ['3.3'],
    'Finish Ashley’s stream evening before wrapping up Day 1.'
  );
}

export interface Day1ContextualPanelConfig {
  mode: 'scripted' | 'stance-matrix' | 'travel';
  headerTitle: string;
  helperText: string;
  actions: ContextualActionOption[];
  storyDirective?: string;
}

/**
 * Determines what Cell 16 should show during Day 1:
 * - 'scripted': explicit choice buttons (Archetypes, Closet prompt, Kitchen buffs, Uniform, Boutique browse, Venue choices)
 * - 'stance-matrix': Cells 15 & 17 wheels + Submit (with enriched AI directive + offline fallback)
 * - 'travel': prompt to move to the next required room/location (plus quick modal trigger)
 */
export function getDay1ContextualPanel(
  story: Day1StoryState,
  activeLocation: ActiveLocationState,
  wardrobe: WardrobeState
): Day1ContextualPanelConfig | null {
  if (!story.active || story.segment === 'complete') return null;

  const archetypeDef = getArchetypeById(story.archetype);

  // ---------------- INTRO ----------------
  if (story.segment === 'intro') {
    if (story.slot === 1) {
      if (activeLocation.subLocationId !== '1.3') {
        return {
          mode: 'travel',
          headerTitle: 'Intro 1/3 · Check the Mirror',
          helperText:
            'Move to Lily Bathroom (1.3) to confirm what changed overnight.',
          actions: [
            {
              id: 'go-bathroom-mirror',
              label: 'Go to Lily Bathroom (Mirror)',
              subtext: 'Step into Location 1.3 and look in the mirror',
              accent: 'primary',
            },
          ],
        };
      }
      return {
        mode: 'scripted',
        headerTitle: 'Intro 1/3 · Choose Your Archetype',
        helperText: 'How does Lily react to her reflection? This sets her Archetype.',
        actions: ARCHETYPE_DEFINITIONS.map((arch) => ({
          id: `archetype:${arch.id}`,
          label: arch.label,
          subtext: arch.summary,
          accent: 'primary',
        })),
      };
    }

    if (story.slot === 2) {
      if (activeLocation.subLocationId !== '1.2') {
        return {
          mode: 'travel',
          headerTitle: 'Intro 2/3 · The Split Closet',
          helperText:
            'Head into Lily Closet (1.2) to see both sides and put clothes on.',
          actions: [
            {
              id: 'go-closet',
              label: 'Go to Lily Closet (1.2)',
              subtext: 'Inspect the masculine left side & feminine right side',
              accent: 'primary',
            },
          ],
        };
      }

      const dressed = isLilyDressedForDay(wardrobe);
      return {
        mode: 'scripted',
        headerTitle: 'Intro 2/3 · Get Dressed',
        helperText: dressed
          ? 'You have a daytime outfit on. Adjust further or head to the Kitchen.'
          : 'Open Lily’s Closet and put on a daytime outfit (a dress, or top + bottoms).',
        actions: [
          {
            id: 'open-closet-modal',
            label: "Open Lily's Closet",
            subtext: 'Mix masculine left-side or feminine right-side clothes',
            accent: dressed ? 'secondary' : 'primary',
          },
          {
            id: 'confirm-intro-outfit',
            label: 'Confirm Outfit & Continue',
            subtext: dressed
              ? 'Ready to head to the Kitchen (Intro 3/3)'
              : 'Equip a dress or both top + bottoms first',
            accent: 'success',
            disabled: !dressed,
          },
        ],
      };
    }

    // Intro Slot 3: Kitchen
    if (activeLocation.subLocationId !== '1.4') {
      return {
        mode: 'travel',
        headerTitle: 'Intro 3/3 · Kitchen Buffs',
        helperText: 'Walk into Lily Kitchen (1.4) for breakfast and coffee.',
        actions: [
          {
            id: 'go-kitchen',
            label: 'Go to Lily Kitchen (1.4)',
            subtext: 'Grab food and coffee before your day starts',
            accent: 'primary',
          },
        ],
      };
    }

    return {
      mode: 'scripted',
      headerTitle: 'Intro 3/3 · Choose Breakfast & Coffee',
      helperText:
        'Every choice trades one advantage for another. Pick your Day 1 buff:',
      actions: KITCHEN_BUFF_OPTIONS.map((opt) => ({
        id: `kitchen-buff:${opt.id}`,
        label: opt.label,
        subtext: opt.subtext,
        accent: 'primary',
      })),
    };
  }

  // ---------------- DAWN ----------------
  if (story.segment === 'dawn') {
    if (story.slot === 1) {
      if (activeLocation.locationId !== 2 && activeLocation.locationId !== 3) {
        return {
          mode: 'travel',
          headerTitle: 'Dawn 1/3 · Choose Your First Stop',
          helperText:
            'Open the Map (Cell 18) or head straight to Mitch (#2) or Ashley (#3).',
          actions: [
            {
              id: 'open-map-guided',
              label: 'Open Map (#2 Mitch or #3 Ashley)',
              subtext: 'Mitch: identity & safety · Ashley: style & free gift',
              accent: 'primary',
            },
          ],
        };
      }
      const isMitch = activeLocation.locationId === 2;
      return {
        mode: 'stance-matrix',
        headerTitle: isMitch
          ? 'Dawn 1/3 · Mitch (Identity & Safety)'
          : 'Dawn 1/3 · Ashley (Style & Free Gift)',
        helperText:
          'Select a Stance (15) & Intent (17), then Submit to interact.',
        actions: [],
        storyDirective: isMitch
          ? `DAY 1 DAWN SLOT 1 (MITCH FIRST): Lily (Archetype: ${archetypeDef?.label ?? 'New'}) came to Mitch first to make sense of her new identity. Mitch is teaching her how to read rooms and interact safely.`
          : `DAY 1 DAWN SLOT 1 (ASHLEY FIRST): Lily (Archetype: ${archetypeDef?.label ?? 'New'}) came to Ashley first. Ashley is hyped to help Lily define a signature style and is about to gift her an archetype-aligned clothing piece.`,
      };
    }

    if (story.slot === 2) {
      const targetAnchor = story.dawn.firstAnchor === 'mitch' ? 'ashley' : 'mitch';
      const targetLoc = targetAnchor === 'mitch' ? 2 : 3;
      if (activeLocation.locationId !== targetLoc) {
        return {
          mode: 'travel',
          headerTitle: `Dawn 2/3 · Visit ${targetAnchor === 'mitch' ? 'Mitch' : 'Ashley'}`,
          helperText:
            targetAnchor === 'ashley'
              ? 'Visit Ashley (#3) to hear her bolder perspective on Mitch’s advice and claim your style gift.'
              : 'Visit Mitch (#2) so he can comment on your style and share safety communication tips.',
          actions: [
            {
              id: 'open-map-guided',
              label:
                targetAnchor === 'ashley'
                  ? 'Open Map -> Ashley’s Residence (#3)'
                  : 'Open Map -> Mitch’s Residence (#2)',
              subtext: 'Required before heading to Sleepy Sandra’s Coffee Shop',
              accent: 'primary',
            },
          ],
        };
      }

      return {
        mode: 'stance-matrix',
        headerTitle:
          targetAnchor === 'ashley'
            ? 'Dawn 2/3 · Ashley (Alternative Perspective)'
            : 'Dawn 2/3 · Mitch (Style & Safety Advice)',
        helperText:
          'Pick a Stance (15) & Intent (17) and Submit to respond.',
        actions: [],
        storyDirective:
          targetAnchor === 'ashley'
            ? `DAY 1 DAWN SLOT 2 (ASHLEY SECOND): Lily (Archetype: ${archetypeDef?.label ?? 'New'}) just saw Mitch. Ashley playfully challenges Mitch’s overly cautious approach, encourages bolder style expression, and offers Lily a free piece of clothing aligned to her ${archetypeDef?.label ?? 'chosen'} archetype.`
            : `DAY 1 DAWN SLOT 2 (MITCH SECOND): Lily (Archetype: ${archetypeDef?.label ?? 'New'}) just saw Ashley. Mitch comments warmly on Lily’s new style (${archetypeDef?.mitchStyleComment ?? ''}) and offers practical communication advice to keep her safe today.`,
      };
    }

    // Dawn Slot 3: Coffee Shop Hiring + Work Uniform
    if (activeLocation.locationId !== 4) {
      return {
        mode: 'travel',
        headerTitle: 'Dawn 3/3 · Sleepy Sandra’s Job',
        helperText:
          'Select Sleepy Sandra’s Coffee Shop (#4) on the Map to meet Veronica in the Manager’s Office.',
        actions: [
          {
            id: 'open-map-guided',
            label: 'Open Map -> Coffee Shop (#4)',
            subtext: 'Transports you to the Manager’s Office with Veronica',
            accent: 'primary',
          },
        ],
      };
    }

    if (!story.dawn.hiredByVeronica) {
      return {
        mode: 'stance-matrix',
        headerTitle: 'Dawn 3/3 · Veronica (Hiring & Work Intro)',
        helperText:
          'Pick a Stance (15) & Intent (17) to make your first impression on Veronica.',
        actions: [],
        storyDirective: `DAY 1 DAWN SLOT 3 (COFFEE SHOP HIRING): Lily (Archetype: ${archetypeDef?.label ?? 'New'}) is in Sleepy Sandra’s Manager’s Office with Veronica. Veronica is officially hiring her, explaining counter skill checks, and handing over her Barista Apron uniform.`,
      };
    }

    const wearingUniform = isWearingCoffeeUniform(wardrobe);
    return {
      mode: 'scripted',
      headerTitle: 'Dawn 3/3 · Put On Work Uniform',
      helperText: wearingUniform
        ? 'Sleepy Sandra’s Barista Apron is on! Clock in to start your Day shift.'
        : 'Veronica handed you Sleepy Sandra’s Barista Apron. Put it on before starting your shift.',
      actions: [
        {
          id: 'equip-coffee-uniform',
          label: wearingUniform
            ? 'Barista Apron Equipped'
            : "Equip Sleepy Sandra's Barista Apron",
          subtext: wearingUniform
            ? 'Overlay equipped cleanly over your outfit'
            : 'Adds the uniform overlay from your carried Inventory',
          accent: wearingUniform ? 'secondary' : 'primary',
          disabled: wearingUniform,
        },
        {
          id: 'start-day-shift',
          label: 'Clock In -> Start Counter Shift',
          subtext: wearingUniform
            ? 'Move to Coffee Cashier (4.1) for Day Slot 1/3'
            : 'Put on your work attire first',
          accent: 'success',
          disabled: !wearingUniform,
        },
      ],
    };
  }

  // ---------------- DAY (COFFEE SHOP SHIFT) ----------------
  if (story.segment === 'day') {
    if (story.slot === 1 || story.slot === 3) {
      if (activeLocation.subLocationId !== '4.1') {
        return {
          mode: 'travel',
          headerTitle:
            story.slot === 1
              ? 'Day 1/3 · Morning Counter Shift'
              : 'Day 3/3 · Afternoon Rush!',
          helperText: 'Step up to Coffee Cashier (4.1) to serve customers.',
          actions: [
            {
              id: 'go-coffee-counter',
              label: 'Go to Coffee Cashier (4.1)',
              subtext:
                story.slot === 3
                  ? '3 rush customers with tighter skill checks'
                  : '3 random customer mini-events with skill checks',
              accent: 'primary',
            },
          ],
        };
      }

      const custNum = Math.min(story.dayShift.customerIndex + 1, 3);
      return {
        mode: 'stance-matrix',
        headerTitle:
          story.slot === 1
            ? `Day 1/3 · Counter Order ${custNum}/3`
            : `Day 3/3 · Rush Order ${custNum}/3`,
        helperText:
          'Choose a Stance (15) & Intent (17) and Submit to resolve the customer skill check.',
        actions: [],
        storyDirective: `DAY 1 ${story.slot === 3 ? 'AFTERNOON RUSH (HIGH STRESS)' : 'MORNING COUNTER SHIFT'} — Customer ${custNum}/3: ${story.dayShift.activePrompt ?? 'Handle the customer order cleanly.'} Lily’s Archetype: ${archetypeDef?.label ?? 'New'}.`,
      };
    }

    // Day Slot 2: Basement with Jax
    if (activeLocation.subLocationId !== '4.4') {
      return {
        mode: 'travel',
        headerTitle: 'Day 2/3 · Basement Shift with Jax',
        helperText: 'Head down to Coffee Basement (4.4) to help Jax with stock.',
        actions: [
          {
            id: 'go-coffee-basement',
            label: 'Go to Coffee Basement (4.4)',
            subtext: 'Work alongside co-worker Jax',
            accent: 'primary',
          },
        ],
      };
    }

    return {
      mode: 'stance-matrix',
      headerTitle: 'Day 2/3 · Basement with Jax',
      helperText:
        'Pick a Stance (15) & Intent (17) and Submit to talk & work with Jax.',
      actions: [],
      storyDirective: `DAY 1 DAY SLOT 2 (COFFEE BASEMENT WITH JAX): Lily (Archetype: ${archetypeDef?.label ?? 'New'}) is down in Sleepy Sandra’s basement roasting & restocking beans with co-worker Jax. Build rapport or set boundaries with Jax.`,
    };
  }

  // ---------------- EVENING (5 BRANCHING VENUES) ----------------
  if (story.segment === 'evening') {
    if (!story.evening.venue) {
      return {
        mode: 'travel',
        headerTitle: story.evening.cameFromFailedClub
          ? 'Evening 2/3 · Choose Backup Venue'
          : 'Evening 1/3 · Choose Your Evening',
        helperText: story.evening.cameFromFailedClub
          ? 'Alistair turned you away at the Nightclub. Pick one of the remaining 4 spots on the Map.'
          : 'Your shift is done and you got paid! Open the Map to pick your Evening spot.',
        actions: [
          {
            id: 'open-map-guided',
            label: story.evening.cameFromFailedClub
              ? 'Open Map (4 Remaining Venues)'
              : 'Open Map (5 Evening Venues)',
            subtext: story.evening.cameFromFailedClub
              ? 'Boutique · Bar · Mitch’s House · Ashley’s House'
              : 'Boutique · Nightclub · Bar · Mitch’s · Ashley’s',
            accent: 'primary',
          },
        ],
      };
    }

    // 1. BOUTIQUE
    if (story.evening.venue === 'boutique') {
      if (story.slot === 1) {
        return {
          mode: 'stance-matrix',
          headerTitle: 'Evening 1/3 · Tiffany (Social Status)',
          helperText:
            'Interact with Tiffany via Stance (15) & Intent (17) as she teaches social status.',
          actions: [],
          storyDirective: `DAY 1 EVENING BOUTIQUE SLOT 1: Lily meets sales agent Tiffany at Whole New U. Tiffany sizes up Lily’s presentation and explains how clothing tiers & social status open doors across the city.`,
        };
      }
      if (story.slot === 2) {
        return {
          mode: 'scripted',
          headerTitle: 'Evening 2/3 · Browse Boutique Racks',
          helperText:
            'Inspect a piece to bring to Tiffany’s counter in Slot 3 (or window-shop).',
          actions: [
            ...BOUTIQUE_FEATURED_ITEMS.map((entry) => {
              const item = getClothingItemById(entry.itemId);
              return {
                id: `boutique-pick:${entry.itemId}`,
                label: `${item?.name ?? entry.itemId} — $${entry.price}`,
                subtext: `${entry.statusNote} · ${entry.pitch}`,
                accent: 'primary' as const,
              };
            }),
            {
              id: 'boutique-pick:browse-only',
              label: 'Just Window Shop ($0)',
              subtext: 'Keep browsing without committing to a piece',
              accent: 'secondary',
            },
          ],
        };
      }
      // Boutique Slot 3: Buy / Haggle with Tiffany
      if (!story.evening.boutiqueItemId) {
        return {
          mode: 'scripted',
          headerTitle: 'Evening 3/3 · Wrap Up at Boutique',
          helperText: 'Thank Tiffany for the style lesson and head home for the night.',
          actions: [
            {
              id: 'evening-finish-day',
              label: 'Thank Tiffany & End Day 1',
              subtext: 'Head home and unlock Day 2 Free Roam',
              accent: 'success',
            },
          ],
        };
      }
      if (story.evening.boutiqueDiscount === 0 && !story.evening.boutiqueBought) {
        return {
          mode: 'stance-matrix',
          headerTitle: 'Evening 3/3 · Haggle with Tiffany',
          helperText:
            'Use Stance (15) & Intent (17) to haggle for a discount—or choose Buy Now below.',
          actions: [
            {
              id: 'boutique-buy-direct',
              label: 'Buy Directly Without Haggling',
              subtext: 'Pay retail price and finish Evening Slot 3',
              accent: 'secondary',
            },
          ],
          storyDirective: `DAY 1 EVENING BOUTIQUE SLOT 3: Lily is at the register with Tiffany negotiating over a featured garment. Use wit, grace, confidence, or charm to haggle a discount.`,
        };
      }
      const picked = BOUTIQUE_FEATURED_ITEMS.find(
        (b) => b.itemId === story.evening.boutiqueItemId
      );
      const finalPrice = picked
        ? Math.max(10, Math.round(picked.price * (1 - story.evening.boutiqueDiscount)))
        : 45;
      return {
        mode: 'scripted',
        headerTitle: 'Evening 3/3 · Complete Purchase',
        helperText: `Tiffany’s final offer: $${finalPrice}${
          story.evening.boutiqueDiscount > 0
            ? ` (${Math.round(story.evening.boutiqueDiscount * 100)}% haggle discount!)`
            : ''
        }.`,
        actions: [
          {
            id: 'boutique-buy-final',
            label: `Buy for $${finalPrice} & Head Home`,
            subtext: 'Adds item directly to Lily’s Inventory and completes Day 1',
            accent: 'success',
          },
          {
            id: 'evening-finish-day',
            label: 'Pass & Head Home ($0)',
            subtext: 'Save your cash and wrap up Day 1',
            accent: 'secondary',
          },
        ],
      };
    }

    // 2. NIGHTCLUB
    if (story.evening.venue === 'nightclub') {
      if (story.slot === 1) {
        return {
          mode: 'stance-matrix',
          headerTitle: 'Evening 1/3 · Alistair’s Entry Check',
          helperText:
            'Pass Alistair the Bouncer’s entry check via Stance (15) & Intent (17).',
          actions: [],
          storyDirective: `DAY 1 EVENING NIGHTCLUB SLOT 1 (BOUNCER ENTRY CHECK): Lily stands outside Shut Up & Dance facing bouncer Alistair. Her presentation, Grace, Confidence, and Stance decide if she gets past the velvet rope—or gets turned away to another Evening spot at Slot 2.`,
        };
      }
      if (story.slot === 2) {
        if (!story.evening.clubArea) {
          return {
            mode: 'scripted',
            headerTitle: 'Evening 2/3 · Inside Shut Up & Dance',
            helperText: 'You got past Alistair! Pick where to spend Slot 2:',
            actions: [
              {
                id: 'club-area:dancefloor',
                label: 'Hit the Dance Floor (7.3)',
                subtext: 'Mingle with Roxy & DJ Cora—chance to impress for VIP access',
                accent: 'primary',
              },
              {
                id: 'club-area:bar',
                label: 'Head to the Nightclub Bar (7.2)',
                subtext: 'Talk with Silas & The Agent—chance to earn a VIP invite',
                accent: 'primary',
              },
            ],
          };
        }
        return {
          mode: 'stance-matrix',
          headerTitle:
            story.evening.clubArea === 'dancefloor'
              ? 'Evening 2/3 · Club Dancefloor'
              : 'Evening 2/3 · Nightclub Bar',
          helperText:
            'Use Stance (15) & Intent (17) to socialize (high check unlocks VIP Lounge!).',
          actions: [],
          storyDirective: `DAY 1 EVENING NIGHTCLUB SLOT 2 (${story.evening.clubArea.toUpperCase()}): Lily is inside Shut Up & Dance. Socializing well here can earn her a VIP Lounge pass for Slot 3.`,
        };
      }
      // Nightclub Slot 3
      if (!story.evening.slot3Done) {
        if (story.evening.clubArea === null) {
          const actions: ContextualActionOption[] = [
            {
              id: 'club-slot3:dancefloor',
              label: 'Stay on the Dance Floor (7.3)',
              subtext: 'One more set under the lights',
              accent: 'primary',
            },
            {
              id: 'club-slot3:bar',
              label: 'Nightclub Bar (7.2)',
              subtext: 'Late-night drinks & conversation',
              accent: 'primary',
            },
          ];
          if (story.evening.vipUnlocked) {
            actions.unshift({
              id: 'club-slot3:vip',
              label: 'Enter the VIP Lounge (7.6)',
              subtext: 'Unlocked! Rub shoulders with high-status regulars',
              accent: 'success',
            });
          }
          actions.push({
            id: 'evening-walk-home',
            label: 'Walk Home (Lily’s Residence)',
            subtext: 'Call it a night and wrap up Day 1 safely',
            accent: 'secondary',
          });
          return {
            mode: 'scripted',
            headerTitle: 'Evening 3/3 · Late Night at the Club',
            helperText: story.evening.vipUnlocked
              ? 'You unlocked VIP Lounge access! Choose your final beat of Day 1:'
              : 'Choose your final Nightclub stop or walk home:',
            actions,
          };
        }
        return {
          mode: 'stance-matrix',
          headerTitle:
            story.evening.clubArea === 'vip'
              ? 'Evening 3/3 · VIP Lounge'
              : story.evening.clubArea === 'dancefloor'
                ? 'Evening 3/3 · Dance Floor Finale'
                : 'Evening 3/3 · Nightclub Bar Finale',
          helperText: 'Resolve your final Nightclub scene via Stance (15) & Intent (17).',
          actions: [],
          storyDirective: `DAY 1 EVENING NIGHTCLUB SLOT 3 (${story.evening.clubArea.toUpperCase()}): Final evening scene of Day 1 inside Shut Up & Dance.`,
        };
      }
    }

    // 3. BAR
    if (story.evening.venue === 'bar') {
      const isBartenderArrival =
        story.slot === 1 || (story.slot === 2 && story.evening.cameFromFailedClub);

      if (isBartenderArrival) {
        if (!story.evening.barSpot) {
          return {
            mode: 'scripted',
            headerTitle: `Evening ${story.slot}/3 · Sins of the Flesh`,
            helperText: 'Who do you talk to behind the bar?',
            actions: [
              {
                id: 'bar-spot:daliah',
                label: 'Talk to Daliah',
                subtext: 'Sharp, warm, and knows every rumor on the block',
                accent: 'primary',
              },
              {
                id: 'bar-spot:damian',
                label: 'Talk to Damian',
                subtext: 'Smooth, intense bartender with an eye for newcomers',
                accent: 'primary',
              },
              {
                id: 'bar-spot:both',
                label: 'Chat with Both Daliah & Damian',
                subtext: 'Hold court with both bartenders at once',
                accent: 'primary',
              },
            ],
          };
        }
        return {
          mode: 'stance-matrix',
          headerTitle: `Evening ${story.slot}/3 · At the Bar Counter`,
          helperText: 'Use Stance (15) & Intent (17) to socialize or gather intel.',
          actions: [],
          storyDirective: `DAY 1 EVENING BAR ARRIVAL: Lily is talking to ${story.evening.barSpot === 'both' ? 'both bartenders Daliah and Damian' : story.evening.barSpot === 'daliah' ? 'bartender Daliah' : 'bartender Damian'} at Sins of the Flesh.`,
        };
      }

      if (!story.evening.barSpot) {
        const actions: ContextualActionOption[] = [
          {
            id: 'bar-spot:bar',
            label: 'Stay at the Bar Counter (6.2)',
            subtext: 'Mingle with regulars and unwind',
            accent: 'primary',
          },
          {
            id: 'bar-spot:helena',
            label: 'Bar Bathroom -> Talk to Helena (6.4)',
            subtext: 'Quiet check-in and city transit intel',
            accent: 'primary',
          },
          {
            id: 'bar-spot:ramone',
            label: 'Bar Alley / Dumpster -> Talk to Ramone (6.5)',
            subtext: 'Street-level secrets from an unlikely observer',
            accent: 'primary',
          },
        ];
        if (story.slot === 3) {
          actions.push({
            id: 'evening-walk-home',
            label: 'Walk Home (Lily’s Residence)',
            subtext: 'Head back and wrap up Day 1',
            accent: 'secondary',
          });
        }
        return {
          mode: 'scripted',
          headerTitle: `Evening ${story.slot}/3 · Sins of the Flesh`,
          helperText:
            story.slot === 3
              ? 'Continue your evening at the Bar, switch spots, or walk home:'
              : 'Pick where to go inside Sins of the Flesh:',
          actions,
        };
      }

      return {
        mode: 'stance-matrix',
        headerTitle:
          story.evening.barSpot === 'helena'
            ? `Evening ${story.slot}/3 · Helena (Bathroom)`
            : story.evening.barSpot === 'ramone'
              ? `Evening ${story.slot}/3 · Ramone (Alley)`
              : `Evening ${story.slot}/3 · Bar Crowd`,
        helperText: 'Select Stance (15) & Intent (17) and Submit.',
        actions: [],
        storyDirective: `DAY 1 EVENING BAR SLOT ${story.slot}: Lily is talking with ${story.evening.barSpot === 'helena' ? 'Helena in the Bar Bathroom' : story.evening.barSpot === 'ramone' ? 'Ramone by the Bar Alley Dumpster' : 'patrons at the Bar Counter'}.`,
      };
    }

    // 4. MITCH'S HOUSE
    if (story.evening.venue === 'mitch') {
      if (story.slot === 1) {
        return {
          mode: 'stance-matrix',
          headerTitle: 'Evening 1/3 · Mitch Cooking Dinner',
          helperText:
            'Tell Mitch how your first day went via Stance (15) & Intent (17).',
          actions: [],
          storyDirective: `DAY 1 EVENING MITCH SLOT 1: Lily sits in Mitch’s kitchen while he cooks dinner, recounting everything that happened today (her ${archetypeDef?.label ?? ''} reaction, her shift at Sleepy Sandra’s, and how she feels).`,
        };
      }
      if (story.slot === 2) {
        return {
          mode: 'stance-matrix',
          headerTitle: 'Evening 2/3 · Dinner & Perspective',
          helperText:
            'Eat with Mitch and respond to his opinion on your day via Stance (15) & Intent (17).',
          actions: [],
          storyDirective: story.evening.cameFromFailedClub
            ? `DAY 1 EVENING MITCH SLOT 2 (FROM FAILED CLUB): Lily arrived after being turned away at the Nightclub. Mitch already finished cooking and has plenty plated for her to join while he shares his perspective on her day.`
            : `DAY 1 EVENING MITCH SLOT 2: Dinner is served. Mitch shares his honest, protective opinion on how Lily handled Day 1.`,
        };
      }
      return {
        mode: 'stance-matrix',
        headerTitle: 'Evening 3/3 · Mitch’s Take-Home Meal',
        helperText:
          'Your chosen Intent (Cell 17) determines which stat Mitch’s fridge meal boosts tomorrow!',
        actions: [],
        storyDirective: `DAY 1 EVENING MITCH SLOT 3: Mitch packs Lily a high-quality take-home meal container for her fridge. Lily’s Intent (Cell 17) determines what kind of stat boost the leftover meal gives her tomorrow.`,
      };
    }

    // 5. ASHLEY'S HOUSE (STREAM EVENT)
    if (story.evening.venue === 'ashley') {
      if (story.slot === 1) {
        return {
          mode: 'stance-matrix',
          headerTitle: 'Evening 1/3 · Ashley’s Pre-Stream',
          helperText:
            'Engage / Demand / Reveal / Mock = JOIN on camera · Query / Conceal / Praise = WATCH & support!',
          actions: [],
          storyDirective: `DAY 1 EVENING ASHLEY STREAM SLOT 1: Ashley wasn’t expecting Lily and is seconds from going live. Based on Lily’s Intent, she either JOINS on camera (fame/money or embarrassment risk) or WATCHES from off-camera to support Ashley.`,
        };
      }
      if (story.slot === 2) {
        const isSidelines =
          story.evening.cameFromFailedClub || story.evening.streamRole === 'watch';
        return {
          mode: 'stance-matrix',
          headerTitle: isSidelines
            ? 'Evening 2/3 · Stream Sidelines'
            : 'Evening 2/3 · Live On Camera!',
          helperText: isSidelines
            ? 'React to Ashley’s live stream from the sidelines (helpful or chaotic support)!'
            : 'Keep chat hyped on camera via Stance (15) & Intent (17)!',
          actions: [],
          storyDirective: isSidelines
            ? `DAY 1 EVENING ASHLEY STREAM SLOT 2 (SIDELINES${story.evening.cameFromFailedClub ? ' — ARRIVED LATE FROM CLUB' : ''}): Ashley is live streaming. Lily watches from off-camera and reacts with helpful or mischievous support.`
            : `DAY 1 EVENING ASHLEY STREAM SLOT 2 (CO-STARRING LIVE): Lily joined Ashley on stream! Chat is flying—her Stance + Intent determines whether she becomes the breakout star or suffers hilarious/awkward fallout.`,
        };
      }
      return {
        mode: 'scripted',
        headerTitle: 'Evening 3/3 · Ashley’s Bedroom Debrief',
        helperText:
          'The stream wrapped! Collect your share of the night’s stream earnings and finish Day 1.',
        actions: [
          {
            id: 'ashley-stream-settle',
            label: 'Debrief with Ashley & Collect Split',
            subtext: 'See how the stream went and wrap up Day 1',
            accent: 'success',
          },
        ],
      };
    }
  }

  return null;
}

/**
 * Resolves a transparent mechanical skill check against Lily's effective status bars
 * (which already include V7 outfit modifiers and kitchen buffs).
 */
export function resolveDay1SkillCheck(
  effectiveBars: Record<number, StatusBarState>,
  checkCellId: number,
  alignment: StanceAlignment,
  stressPenalty = 0
): {
  passed: boolean;
  statLabel: string;
  score: number;
  target: number;
  summary: string;
} {
  const bar = effectiveBars[checkCellId] ?? effectiveBars[2];
  const isPercent = bar.max >= 100;
  const normalizedVal = isPercent ? Math.round(bar.value / 5) : bar.value; // 0–20 scale
  const alignmentMod = alignment === 'bonus' ? 3 : alignment === 'penalty' ? -2 : 0;
  const roll = Math.floor(Math.random() * 6) + 1; // 1–6
  const score = normalizedVal + alignmentMod + roll;
  const target = 14 + stressPenalty;
  const passed = score >= target;

  return {
    passed,
    statLabel: bar.label,
    score,
    target,
    summary: `${bar.label} Check (${score} vs ${target}) — ${passed ? 'Success' : 'Slip'}`,
  };
}

/**
 * Deterministic offline fallback choices when no Local LLM or Gemini Server is connected,
 * ensuring Day 1 can always be played from start to finish without stalling.
 */
export function buildDay1FallbackChoices(
  stanceId: StanceId,
  intentId: IntentId,
  story: Day1StoryState,
  npcName: string | null
): StanceMatrixResult {
  const stance = getStanceById(stanceId);
  const intent = getIntentById(intentId);
  const stanceLabel = stance?.label ?? stanceId.toUpperCase();
  const intentLabel = intent?.label ?? intentId.toUpperCase();
  const who = npcName ?? 'the room';

  const statFocusByStance: Record<StanceId, string> = {
    stoic: 'CONFIDENCE',
    demure: 'GRACE',
    assertive: 'WILL',
    analytical: 'WIT',
    sincere: 'TRUST',
    playful: 'CONFIDENCE',
    alluring: 'ATTRACTION',
  };
  const focus = statFocusByStance[stanceId] ?? 'CONFIDENCE';

  const contextVerb =
    story.segment === 'day'
      ? story.slot === 2
        ? 'while stacking roast bags with Jax'
        : 'across the espresso counter'
      : story.segment === 'evening' && story.evening.venue === 'ashley'
        ? 'with the ring light glowing'
        : story.segment === 'evening' && story.evening.venue === 'nightclub'
          ? 'over the club bassline'
          : `with ${who}`;

  const options: StanceMatrixChoice[] = [
    {
      id: 'fb-1',
      text: `Lean into a ${stanceLabel.toLowerCase()} tone and ${intentLabel.toLowerCase()} cleanly ${contextVerb}.`,
      subtext: `Plays straight to your ${focus.toLowerCase()} strength`,
      alignment: 'bonus',
      statFocus: focus,
    },
    {
      id: 'fb-2',
      text: `Hold steady eye contact and deliver a measured ${intentLabel.toLowerCase()} without overcommitting.`,
      subtext: 'Balanced, low-friction approach',
      alignment: 'neutral',
      statFocus: 'CONFIDENCE',
    },
    {
      id: 'fb-3',
      text: `Read ${who}’s expression first, then weave a sharp ${stanceLabel.toLowerCase()} ${intentLabel.toLowerCase()}.`,
      subtext: 'Perceptive angle leveraging timing',
      alignment: 'bonus',
      statFocus: 'WIT',
    },
    {
      id: 'fb-4',
      text: `Keep it brief and understated, letting your posture carry the ${stanceLabel.toLowerCase()} message.`,
      subtext: 'Safe fallback with minimal risk',
      alignment: 'neutral',
      statFocus: 'GRACE',
    },
    {
      id: 'fb-5',
      text: `Push the ${stanceLabel.toLowerCase()} ${intentLabel.toLowerCase()} a step further than expected to test ${who}.`,
      subtext: 'High-stakes gamble — risky friction',
      alignment: 'penalty',
      statFocus: 'WILL',
    },
  ];

  return {
    stanceId,
    intentId,
    npcPreferenceNote: `Scripted Day 1 choices · ${stanceLabel} × ${intentLabel} (${who})`,
    options,
  };
}
