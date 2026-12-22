import type { ActiveLocationState, GameLocation, SubLocation } from '../types/game';
import { assetUrl } from '../utils/assetUrl';

export const LOCATION_ASSET_BASE = assetUrl('assets/locations');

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

export const MAP_IMAGE_PATH = assetUrl('assets/images01/new-map-buttons.png');
export const MAP_IMAGE_WIDTH = 1109;
export const MAP_IMAGE_HEIGHT = 709;

export interface MapHotspot {
  locationId: number;
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * Exact percentage hitboxes matching numbered blocks 1–21 on new-map-buttons.png (1109x709).
 */
export const MAP_HOTSPOTS: ReadonlyArray<MapHotspot> = [
  { locationId: 1, left: 6.85, top: 0, width: 7.39, height: 12.41 },
  { locationId: 2, left: 0, top: 0, width: 6.49, height: 12.41 },
  { locationId: 3, left: 14.61, top: 0, width: 8.12, height: 12.41 },
  { locationId: 4, left: 34.81, top: 18.9, width: 9.92, height: 14.67 },
  { locationId: 5, left: 19.12, top: 58.39, width: 17.13, height: 22.28 },
  { locationId: 6, left: 59.69, top: 58.39, width: 14.43, height: 16.36 },
  { locationId: 7, left: 40.22, top: 81.24, width: 18.94, height: 18.62 },
  { locationId: 8, left: 28.13, top: 0, width: 19.3, height: 12.41 },
  { locationId: 9, left: 57.17, top: 0, width: 29.04, height: 12.41 },
  { locationId: 10, left: 59.69, top: 93.37, width: 17.13, height: 6.49 },
  { locationId: 11, left: 0, top: 52.19, width: 15.15, height: 18.34 },
  { locationId: 12, left: 0, top: 71.09, width: 15.15, height: 28.77 },
  { locationId: 13, left: 19.12, top: 81.24, width: 17.13, height: 9.87 },
  { locationId: 14, left: 36.61, top: 58.39, width: 20.2, height: 11.57 },
  { locationId: 15, left: 57.35, top: 18.9, width: 24.53, height: 11.85 },
  { locationId: 16, left: 67.63, top: 31.59, width: 14.43, height: 7.05 },
  { locationId: 17, left: 67.63, top: 39.21, width: 14.25, height: 8.18 },
  { locationId: 18, left: 0, top: 18.9, width: 22.72, height: 32.72 },
  { locationId: 19, left: 86.56, top: 33, width: 13.35, height: 24.82 },
  { locationId: 20, left: 86.56, top: 0, width: 13.35, height: 32.44 },
  { locationId: 21, left: 77.19, top: 58.39, width: 22.72, height: 41.47 },
];

