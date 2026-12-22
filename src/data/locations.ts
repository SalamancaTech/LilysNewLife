import type { ActiveLocationState, GameLocation, SubLocation } from '../types/game';

export const LOCATION_ASSET_BASE = '/assets/locations';

export function toLocationSlug(index: number, label: string): string {
  const num = String(index).padStart(2, '0');
  const clean = label
    .toLowerCase()
    .replace(/[“”"'’]/g, '')
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${num}-${clean}`;
}

interface RawLocationDef {
  id: number;
  name: string;
  subtitle?: string;
  subLocations: string[];
}

const RAW_LOCATIONS: ReadonlyArray<RawLocationDef> = [
  {
    id: 1,
    name: "Lily's Residence",
    subLocations: [
      'Lily Bedroom',
      'Lily Closet',
      'Lily Bathroom',
      'Lily Kitchen',
      'Lily Living Room',
    ],
  },
  {
    id: 2,
    name: "Mitch's Residence",
    subLocations: ['Mitch Kitchen', 'Mitch Living Room', 'Mitch Bedroom'],
  },
  {
    id: 3,
    name: "Ashley's Residence",
    subLocations: ['Ashley Living Room', 'Ashley Bedroom', 'Ashley Stream Zone'],
  },
  {
    id: 4,
    name: "“Sleepy Sandra's”",
    subtitle: 'Coffee Shop',
    subLocations: [
      'Coffee Cashier',
      'Coffee Managers Office',
      'Coffee Tables',
      'Coffee Basement',
      'Coffee Roof',
    ],
  },
  {
    id: 5,
    name: '“Whole New U”',
    subtitle: 'Boutique',
    subLocations: [
      'Boutique Main Floor',
      'Boutique Cashier',
      'Boutique Fitting Rooms',
      'Boutique Back Office',
    ],
  },
  {
    id: 6,
    name: '“Sins of the Flesh”',
    subtitle: 'Bar',
    subLocations: [
      'Bar Entrance',
      'Bar Bar',
      'Bar Pool Table',
      'Bar Bathroom',
      'Bar Alley',
    ],
  },
  {
    id: 7,
    name: '“Shut Up & Dance”',
    subtitle: 'Nightclub',
    subLocations: [
      'Club Entrance',
      'Club Bar',
      'Club Dancefloor',
      'Club DJ Booth',
      'Club Bathroom',
      'Club VIP Lounge',
      'Club Back Office',
    ],
  },
  {
    id: 8,
    name: "“Sizzle n' Pop”",
    subtitle: 'Diner',
    subLocations: [
      'Diner Counter',
      'Diner Kitchen',
      'Diner Nice Booths',
      'Diner Crappy Booths',
      'Diner Corner Booth',
      'Diner Dumpster',
    ],
  },
  {
    id: 9,
    name: '“Lakside Arms”',
    subtitle: 'Apartments',
    subLocations: ['Apt Lobby', 'Apt Room 42'],
  },
  {
    id: 10,
    name: '“Drop-a-Load”',
    subtitle: 'Laundromat',
    subLocations: ['Laundry Counter', 'Laundry Machines', 'Laundry Back Office'],
  },
  {
    id: 11,
    name: '“Pump It”',
    subtitle: 'Gym',
    subLocations: [
      'Gym Entrance',
      'Gym Lockers',
      'Gym Showers',
      'Gym Main Floor',
      'Gym Classroom',
      'Gym Sauna',
    ],
  },
  {
    id: 12,
    name: '“Splashy Splashy”',
    subtitle: 'Pool',
    subLocations: ['Pool Lockers', 'Pool Pool', 'Pool Deck', 'Pool Lifeguard Station'],
  },
  {
    id: 13,
    name: "“Sleazy Sally's Cash 4 Gold”",
    subtitle: 'Pawn Shop',
    subLocations: ['Pawn Counter', 'Pawn Back Office'],
  },
  {
    id: 14,
    name: "“Flick's Flixx”",
    subtitle: 'Theater',
    subLocations: [
      'Theater Lobby',
      'Theater Theater',
      'Theater Projection Room',
      'Theater Dumpster',
    ],
  },
  {
    id: 15,
    name: '“LLU - Academics”',
    subtitle: 'Academics',
    subLocations: [
      'University Art Class',
      'University Miss McAdams Office',
      'University Business Class',
      'University Dr Jamesons Office',
      'University Bathroom',
      'University Janitors Office',
    ],
  },
  {
    id: 16,
    name: '“LLU - Wrestling”',
    subtitle: 'Wrestling Athletics',
    subLocations: [
      'Wrestling Coach Madelines Office',
      'Wrestling Mens Locker',
      'Wrestling Mats',
      'Wrestling Mens Showers',
    ],
  },
  {
    id: 17,
    name: '“LLU - Cheer”',
    subtitle: 'Cheer Athletics',
    subLocations: [
      'Cheer Coach Bakers Office',
      'Cheer Womens Locker',
      'Cheer Quad',
      'Cheer Mat',
      'Cheer Womens Shower',
    ],
  },
  {
    id: 18,
    name: '“Nouns”',
    subtitle: 'General Store',
    subLocations: [
      'Store Break Room',
      'Store Managers Office',
      'Store Registers',
      'Store Shelves',
      'Store Stock Room',
    ],
  },
  {
    id: 19,
    name: '“Park & Trail”',
    subtitle: 'Public Park with Trail',
    subLocations: [
      'Park Ranger Cabin',
      'Park Park',
      'Park Restrooms',
      'Park Light Trail',
      'Park Deep Trail',
      'Park Cabin Main',
      'Park Cabin Bedroom',
      'Park Viewpoint',
    ],
  },
  {
    id: 20,
    name: "“Lilith's Lake”",
    subtitle: 'Lake',
    subLocations: ['Lake Restrooms', 'Lake Shores', 'Lake Platform', 'Lake Cove'],
  },
  {
    id: 21,
    name: '“The Danger Zone”',
    subtitle: 'Factory',
    subLocations: [
      'Factory Foremans Office',
      'Factory Security',
      'Factory Changing Room',
      'Factory Main Floor',
      'Factory Boiler Room',
      'Factory Service Tunnels',
      'Factory Showers',
    ],
  },
];

export const GAME_LOCATIONS: ReadonlyArray<GameLocation> = RAW_LOCATIONS.map((loc) => {
  const slug = toLocationSlug(loc.id, loc.name);
  const assetFolder = `${LOCATION_ASSET_BASE}/${slug}`;
  const subLocations: SubLocation[] = loc.subLocations.map((subName, index) => {
    const number = index + 1;
    const subSlug = toLocationSlug(number, subName);
    return {
      id: `${loc.id}.${number}`,
      number,
      name: subName,
      slug: subSlug,
      assetFolder: `${assetFolder}/${subSlug}`,
    };
  });

  return {
    id: loc.id,
    name: loc.name,
    subtitle: loc.subtitle,
    slug,
    assetFolder,
    subLocations,
  };
});

export const DEFAULT_ACTIVE_LOCATION: ActiveLocationState = {
  locationId: 1,
  subLocationId: '1.1',
};

export function getLocationById(locationId: number): GameLocation {
  return GAME_LOCATIONS.find((loc) => loc.id === locationId) ?? GAME_LOCATIONS[0];
}

export function getSubLocationById(
  location: GameLocation,
  subLocationId: string
): SubLocation {
  return (
    location.subLocations.find((sub) => sub.id === subLocationId) ??
    location.subLocations[0]
  );
}
