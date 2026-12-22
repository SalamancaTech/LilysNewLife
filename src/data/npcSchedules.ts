import type { NpcDailySchedule, NpcProfile, ScheduledSpot, TimeSegment } from '../types/game';

export const TIME_SEGMENTS: ReadonlyArray<TimeSegment> = [
  'dawn',
  'morning',
  'day',
  'evening',
  'night',
];

export const TIME_SEGMENT_LABELS: Record<TimeSegment, string> = {
  dawn: 'Dawn',
  morning: 'Morning',
  day: 'Day',
  evening: 'Evening',
  night: 'Night',
};

/**
 * Maps the 16-stage game clock (TIME_STAGES indices 0–15) to the 5 schedule segments:
 * Dawn-1..3 -> dawn | Morn-1..3 -> morning | Noon-1..3 -> day | Eve-1..3 -> evening | Night-1..3 & End of day -> night
 */
export function getTimeSegmentFromStageIndex(stageIndex: number): TimeSegment {
  if (stageIndex >= 1 && stageIndex <= 3) return 'dawn';
  if (stageIndex >= 4 && stageIndex <= 6) return 'morning';
  if (stageIndex >= 7 && stageIndex <= 9) return 'day';
  if (stageIndex >= 10 && stageIndex <= 12) return 'evening';
  return 'night';
}

// Canonical reusable schedule spots mapped to the 21 locations & 98 sub-locations
const SPOTS = {
  // Residences & Apartments (#02, #03, #09)
  homeMitch: { locationId: 2, subLocationId: '2.2', label: "Mitch's Residence" },
  homeAshley: { locationId: 3, subLocationId: '3.1', label: "Ashley's Residence" },
  homeAshleyStream: { locationId: 3, subLocationId: '3.3', label: 'Ashley Stream Zone' },
  aptFeely: {
    locationId: 9,
    subLocationId: '9.1',
    label: 'Lakside Arms',
    isCoffeePool: true,
  },
  // All TBD / Visitor slots default to #09 Lakside Arms Apartments per user instruction
  tbdApt: {
    locationId: 9,
    subLocationId: '9.1',
    label: 'Lakside Arms (TBD)',
    isCoffeePool: true,
  },

  // Coffee Shop (#04)
  coffeeCounter: { locationId: 4, subLocationId: '4.1', label: 'Coffee Cashier' },
  coffeeTables: { locationId: 4, subLocationId: '4.3', label: 'Coffee Tables' },

  // Boutique (#05)
  boutiqueFloor: { locationId: 5, subLocationId: '5.1', label: 'Boutique Main Floor' },
  boutiqueFitting: { locationId: 5, subLocationId: '5.3', label: 'Boutique Fitting Rooms' },

  // Bar (#06)
  barCounter: { locationId: 6, subLocationId: '6.2', label: 'Bar Counter' },
  barBathroom: { locationId: 6, subLocationId: '6.4', label: 'Bar Bathroom' },

  // Nightclub (#07)
  clubEntrance: { locationId: 7, subLocationId: '7.1', label: 'Club Entrance' },
  clubBar: { locationId: 7, subLocationId: '7.2', label: 'Club Bar' },
  clubDancefloor: { locationId: 7, subLocationId: '7.3', label: 'Club Dancefloor' },
  clubDjBooth: { locationId: 7, subLocationId: '7.4', label: 'Club DJ Booth' },
  clubVip: { locationId: 7, subLocationId: '7.6', label: 'Club VIP Lounge' },

  // Diner (#08)
  dinerHub: { locationId: 8, subLocationId: '8.1', label: 'Diner Counter' },
  dinerKitchen: { locationId: 8, subLocationId: '8.2', label: 'Diner Kitchen' },
  dinerMainFloor: { locationId: 8, subLocationId: '8.3', label: 'Diner Booths' },
  dinerCornerBooth: { locationId: 8, subLocationId: '8.5', label: 'Diner Corner Booth' },

  // Gym (#11) & Pool (#12)
  gymFloor: { locationId: 11, subLocationId: '11.4', label: 'Gym Main Floor' },
  gymStudio: { locationId: 11, subLocationId: '11.5', label: 'Gym Classroom' },
  gymJacuzzi: { locationId: 11, subLocationId: '11.6', label: 'Gym Sauna / Jacuzzi' },
  poolDeck: { locationId: 12, subLocationId: '12.3', label: 'Pool Deck' },

  // Pawn Shop (#13)
  pawnCounter: { locationId: 13, subLocationId: '13.1', label: 'Pawn Counter' },

  // Theater (#14)
  theaterLobby: { locationId: 14, subLocationId: '14.1', label: 'Theater Lobby' },
  theaterProjection: { locationId: 14, subLocationId: '14.3', label: 'Theater Projection Room' },

  // University — Academics (#15)
  campusArt: { locationId: 15, subLocationId: '15.1', label: 'University Art Class' },
  campusArtOffice: { locationId: 15, subLocationId: '15.2', label: 'Miss McAdams Office' },
  campusBusiness: { locationId: 15, subLocationId: '15.3', label: 'University Business Class' },
  campusBusinessOffice: { locationId: 15, subLocationId: '15.4', label: 'Business Faculty Office' },

  // University — Wrestling (#16)
  wrestlingCoachOffice: {
    locationId: 16,
    subLocationId: '16.1',
    label: 'Coach Madelines Office',
  },
  wrestlingMat: { locationId: 16, subLocationId: '16.3', label: 'Wrestling Mats' },

  // Park & Trail (#19) & Hazards
  parkShack: { locationId: 19, subLocationId: '19.1', label: 'Park Ranger Cabin' },
  parkEntrance: { locationId: 19, subLocationId: '19.2', label: 'Park Entrance' },
  parkTrailMain: { locationId: 19, subLocationId: '19.4', label: 'Park Light Trail' },
  parkHazard: { locationId: 19, subLocationId: '19.5', label: 'Park Deep Trail (Hazard)' },

  // Factory (#21)
  factoryMain: { locationId: 21, subLocationId: '21.4', label: 'Factory Main Floor' },

  // Transit Hub (unmapped external zone)
  transitPlatforms: {
    locationId: null,
    subLocationId: null,
    label: 'Transit Hub Platforms',
  },
} satisfies Record<string, ScheduledSpot>;

function makeSchedule(
  dawn: ScheduledSpot,
  morning: ScheduledSpot,
  day: ScheduledSpot,
  evening: ScheduledSpot,
  night: ScheduledSpot
): NpcDailySchedule {
  return { dawn, morning, day, evening, night };
}

/**
 * Complete 5-segment schedule table from NPC Schedule Masterlist (V1).
 * Any TBD / Visitor slot is placed at #09 Lakside Arms Apartments.
 */
export const NPC_SCHEDULES: Readonly<Record<string, NpcDailySchedule>> = {
  // I. Main Cast
  mitch: makeSchedule(
    SPOTS.homeMitch,
    SPOTS.homeMitch,
    SPOTS.tbdApt,
    SPOTS.homeMitch,
    SPOTS.homeMitch
  ),
  ashley: makeSchedule(
    SPOTS.homeAshley,
    SPOTS.homeAshley,
    SPOTS.homeAshley,
    SPOTS.tbdApt,
    SPOTS.homeAshleyStream
  ),

  // II. Work (Coffee Shop)
  veronica: makeSchedule(
    SPOTS.coffeeCounter,
    SPOTS.coffeeCounter,
    SPOTS.coffeeCounter,
    SPOTS.coffeeCounter,
    SPOTS.aptFeely
  ),
  jax: makeSchedule(
    SPOTS.coffeeCounter,
    SPOTS.coffeeCounter,
    SPOTS.coffeeCounter,
    SPOTS.coffeeCounter,
    SPOTS.tbdApt
  ),
  aric: makeSchedule(
    SPOTS.aptFeely,
    SPOTS.aptFeely,
    SPOTS.campusBusiness,
    SPOTS.coffeeTables,
    SPOTS.coffeeTables
  ),

  // III. Commerce (Boutique & Pawn Shop)
  tiffany: makeSchedule(
    SPOTS.aptFeely,
    SPOTS.boutiqueFloor,
    SPOTS.boutiqueFloor,
    SPOTS.boutiqueFloor,
    SPOTS.tbdApt
  ),
  marcus: makeSchedule(
    SPOTS.aptFeely,
    SPOTS.boutiqueFitting,
    SPOTS.boutiqueFitting,
    SPOTS.boutiqueFitting,
    SPOTS.aptFeely
  ),
  sally: makeSchedule(
    SPOTS.aptFeely,
    SPOTS.pawnCounter,
    SPOTS.pawnCounter,
    SPOTS.pawnCounter,
    SPOTS.aptFeely
  ),
  dorian: makeSchedule(
    SPOTS.aptFeely,
    SPOTS.pawnCounter,
    SPOTS.pawnCounter,
    SPOTS.pawnCounter,
    SPOTS.aptFeely
  ),

  // IV. Nightlife (Club & Bar)
  alistair: makeSchedule(
    SPOTS.clubEntrance,
    SPOTS.aptFeely,
    SPOTS.aptFeely,
    SPOTS.clubEntrance,
    SPOTS.clubEntrance
  ),
  roxy: makeSchedule(
    SPOTS.aptFeely,
    SPOTS.campusBusiness,
    SPOTS.campusBusiness,
    SPOTS.clubDancefloor,
    SPOTS.clubDancefloor
  ),
  cora: makeSchedule(
    SPOTS.aptFeely,
    SPOTS.tbdApt,
    SPOTS.tbdApt,
    SPOTS.clubDjBooth,
    SPOTS.clubDjBooth
  ),
  'the-agent': makeSchedule(
    SPOTS.aptFeely,
    SPOTS.tbdApt,
    SPOTS.tbdApt,
    SPOTS.clubBar,
    SPOTS.clubBar
  ),
  silas: makeSchedule(
    SPOTS.aptFeely,
    SPOTS.aptFeely,
    SPOTS.barCounter,
    SPOTS.barCounter,
    SPOTS.barCounter
  ),
  daliah: makeSchedule(
    SPOTS.aptFeely,
    SPOTS.tbdApt,
    SPOTS.barCounter,
    SPOTS.barCounter,
    SPOTS.barCounter
  ),
  damian: makeSchedule(
    SPOTS.aptFeely,
    SPOTS.tbdApt,
    SPOTS.barCounter,
    SPOTS.barCounter,
    SPOTS.barCounter
  ),
  helena: makeSchedule(
    SPOTS.transitPlatforms,
    SPOTS.transitPlatforms,
    SPOTS.transitPlatforms,
    SPOTS.barBathroom,
    SPOTS.barBathroom
  ),

  // V. Gym & Pool
  tristan: makeSchedule(
    SPOTS.gymFloor,
    SPOTS.gymFloor,
    SPOTS.aptFeely,
    SPOTS.clubVip,
    SPOTS.clubVip
  ),
  simone: makeSchedule(
    SPOTS.gymStudio,
    SPOTS.gymStudio,
    SPOTS.gymStudio,
    SPOTS.aptFeely,
    SPOTS.clubVip
  ),
  'coach-elara': makeSchedule(
    SPOTS.aptFeely,
    SPOTS.poolDeck,
    SPOTS.poolDeck,
    SPOTS.poolDeck,
    SPOTS.aptFeely
  ),
  zachary: makeSchedule(
    SPOTS.aptFeely,
    SPOTS.poolDeck,
    SPOTS.poolDeck,
    SPOTS.poolDeck,
    SPOTS.aptFeely
  ),
  kwame: makeSchedule(
    SPOTS.gymFloor,
    SPOTS.gymFloor,
    SPOTS.aptFeely,
    SPOTS.clubVip,
    SPOTS.clubVip
  ),
  nia: makeSchedule(
    SPOTS.poolDeck,
    SPOTS.poolDeck,
    SPOTS.poolDeck,
    SPOTS.poolDeck,
    SPOTS.poolDeck
  ),
  elana: makeSchedule(
    SPOTS.tbdApt,
    SPOTS.gymJacuzzi,
    SPOTS.gymJacuzzi,
    SPOTS.gymJacuzzi,
    SPOTS.tbdApt
  ),

  // VI. Social & Entertainment Hubs
  esther: makeSchedule(
    SPOTS.aptFeely,
    SPOTS.dinerHub,
    SPOTS.dinerHub,
    SPOTS.dinerHub,
    SPOTS.dinerHub
  ),
  benji: makeSchedule(
    SPOTS.dinerKitchen,
    SPOTS.dinerKitchen,
    SPOTS.aptFeely,
    SPOTS.dinerKitchen,
    SPOTS.dinerKitchen
  ),
  'the-loner': makeSchedule(
    SPOTS.aptFeely,
    SPOTS.aptFeely,
    SPOTS.aptFeely,
    SPOTS.aptFeely,
    SPOTS.dinerCornerBooth
  ),
  cassian: makeSchedule(
    SPOTS.aptFeely,
    SPOTS.dinerMainFloor,
    SPOTS.dinerMainFloor,
    SPOTS.dinerMainFloor,
    SPOTS.clubVip
  ),
  nova: makeSchedule(
    SPOTS.aptFeely,
    SPOTS.dinerMainFloor,
    SPOTS.dinerMainFloor,
    SPOTS.dinerMainFloor,
    SPOTS.clubVip
  ),
  rhiannon: makeSchedule(
    SPOTS.aptFeely,
    SPOTS.aptFeely,
    SPOTS.theaterProjection,
    SPOTS.theaterProjection,
    SPOTS.theaterProjection
  ),
  oscar: makeSchedule(
    SPOTS.aptFeely,
    SPOTS.aptFeely,
    SPOTS.theaterLobby,
    SPOTS.theaterLobby,
    SPOTS.theaterLobby
  ),

  // VII. Outdoor & Hazard Zones
  ramone: makeSchedule(
    SPOTS.transitPlatforms,
    SPOTS.transitPlatforms,
    SPOTS.transitPlatforms,
    SPOTS.transitPlatforms,
    SPOTS.transitPlatforms
  ),
  'the-shadow': makeSchedule(
    SPOTS.parkHazard,
    SPOTS.parkHazard,
    SPOTS.parkHazard,
    SPOTS.parkHazard,
    SPOTS.parkHazard
  ),
  fern: makeSchedule(
    SPOTS.parkShack,
    SPOTS.parkShack,
    SPOTS.parkShack,
    SPOTS.parkShack,
    SPOTS.aptFeely
  ),
  jasper: makeSchedule(
    SPOTS.tbdApt,
    SPOTS.parkEntrance,
    SPOTS.parkEntrance,
    SPOTS.parkEntrance,
    SPOTS.tbdApt
  ),
  'ranger-elias': makeSchedule(
    SPOTS.parkTrailMain,
    SPOTS.parkTrailMain,
    SPOTS.parkTrailMain,
    SPOTS.parkTrailMain,
    SPOTS.aptFeely
  ),
  'ranger-skye': makeSchedule(
    SPOTS.parkEntrance,
    SPOTS.parkEntrance,
    SPOTS.parkEntrance,
    SPOTS.barCounter,
    SPOTS.barCounter
  ),
  'the-roughneck': makeSchedule(
    SPOTS.parkHazard,
    SPOTS.parkHazard,
    SPOTS.parkHazard,
    SPOTS.parkHazard,
    SPOTS.parkHazard
  ),
  brock: makeSchedule(
    SPOTS.aptFeely,
    SPOTS.factoryMain,
    SPOTS.factoryMain,
    SPOTS.aptFeely,
    SPOTS.aptFeely
  ),
  vic: makeSchedule(
    SPOTS.aptFeely,
    SPOTS.factoryMain,
    SPOTS.factoryMain,
    SPOTS.aptFeely,
    SPOTS.aptFeely
  ),
  jeb: makeSchedule(
    SPOTS.aptFeely,
    SPOTS.factoryMain,
    SPOTS.factoryMain,
    SPOTS.aptFeely,
    SPOTS.aptFeely
  ),
  duke: makeSchedule(
    SPOTS.aptFeely,
    SPOTS.factoryMain,
    SPOTS.factoryMain,
    SPOTS.barCounter,
    SPOTS.barCounter
  ),

  // VIII. University (Faculty & Students)
  'dr-ayan': makeSchedule(
    SPOTS.aptFeely,
    SPOTS.campusBusiness,
    SPOTS.campusBusiness,
    SPOTS.campusBusinessOffice,
    SPOTS.aptFeely
  ),
  ravi: makeSchedule(
    SPOTS.aptFeely,
    SPOTS.campusBusiness,
    SPOTS.campusBusiness,
    SPOTS.tbdApt,
    SPOTS.aptFeely
  ),
  isabelle: makeSchedule(
    SPOTS.aptFeely,
    SPOTS.campusBusiness,
    SPOTS.campusBusiness,
    SPOTS.tbdApt,
    SPOTS.aptFeely
  ),
  'miss-mcadams': makeSchedule(
    SPOTS.aptFeely,
    SPOTS.campusArt,
    SPOTS.campusArt,
    SPOTS.campusArtOffice,
    SPOTS.aptFeely
  ),
  leo: makeSchedule(
    SPOTS.aptFeely,
    SPOTS.campusArt,
    SPOTS.campusArt,
    SPOTS.tbdApt,
    SPOTS.aptFeely
  ),
  maya: makeSchedule(
    SPOTS.aptFeely,
    SPOTS.campusArt,
    SPOTS.campusArt,
    SPOTS.tbdApt,
    SPOTS.aptFeely
  ),
  'finn-student': makeSchedule(
    SPOTS.aptFeely,
    SPOTS.aptFeely,
    SPOTS.campusArt,
    SPOTS.coffeeTables,
    SPOTS.coffeeTables
  ),
  'coach-madeline': makeSchedule(
    SPOTS.aptFeely,
    SPOTS.wrestlingCoachOffice,
    SPOTS.wrestlingCoachOffice,
    SPOTS.wrestlingCoachOffice,
    SPOTS.aptFeely
  ),
  jace: makeSchedule(
    SPOTS.aptFeely,
    SPOTS.wrestlingMat,
    SPOTS.wrestlingMat,
    SPOTS.wrestlingMat,
    SPOTS.aptFeely
  ),
  kyler: makeSchedule(
    SPOTS.aptFeely,
    SPOTS.wrestlingMat,
    SPOTS.wrestlingMat,
    SPOTS.wrestlingMat,
    SPOTS.aptFeely
  ),
  'bear-thomas': makeSchedule(
    SPOTS.aptFeely,
    SPOTS.wrestlingMat,
    SPOTS.wrestlingMat,
    SPOTS.wrestlingMat,
    SPOTS.aptFeely
  ),
};

export function getNpcSchedule(npcId: string): NpcDailySchedule | null {
  return NPC_SCHEDULES[npcId] ?? null;
}

/**
 * Resolves an NPC's active location & sub-location for the current clock stage.
 * Scheduled NPCs follow their 5-segment schedule; unscheduled NPCs fall back to their home zone.
 */
export function getNpcCurrentSpot(npc: NpcProfile, stageIndex: number): ScheduledSpot {
  const schedule = NPC_SCHEDULES[npc.id];
  if (schedule) {
    const segment = getTimeSegmentFromStageIndex(stageIndex);
    return schedule[segment];
  }
  return {
    locationId: npc.homeLocationId,
    subLocationId: npc.homeSubLocationId,
    label: npc.primaryZones,
  };
}

export function isNpcAtLocationAtStage(
  npc: NpcProfile,
  locationId: number,
  stageIndex: number
): boolean {
  const schedule = NPC_SCHEDULES[npc.id];
  if (schedule) {
    const segment = getTimeSegmentFromStageIndex(stageIndex);
    return schedule[segment].locationId === locationId;
  }
  return npc.locationIds.includes(locationId);
}
