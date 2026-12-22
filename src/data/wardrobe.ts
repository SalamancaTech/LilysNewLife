import type {
  ClothingCategory,
  ClothingItem,
  OutfitPreset,
  WardrobeState,
} from '../types/game';
import { assetUrl } from '../utils/assetUrl';

export const OUTFIT_LAYERS_BASE_PATH = 'assets/character/outfit-layers';

export interface ClothingCategoryMeta {
  id: ClothingCategory;
  label: string;
  pluralLabel: string;
  emptyLabel: string;
  /** Relative asset directory under public/ */
  assetFolder: string;
  /** Resolved runtime URL for the category folder */
  folderUrl: string;
  /** Visual z-index order when rendering layered outfit PNGs over Lily's portrait */
  layerOrder: number;
}

export const CLOTHING_CATEGORIES: ReadonlyArray<ClothingCategoryMeta> = [
  {
    id: 'jackets',
    label: 'Outer Shell',
    pluralLabel: 'Outerwear',
    emptyLabel: 'Empty',
    assetFolder: `${OUTFIT_LAYERS_BASE_PATH}/jackets`,
    folderUrl: assetUrl(`${OUTFIT_LAYERS_BASE_PATH}/jackets`),
    layerOrder: 60,
  },
  {
    id: 'dresses',
    label: 'Full Body',
    pluralLabel: 'Full Body',
    emptyLabel: 'Empty',
    assetFolder: `${OUTFIT_LAYERS_BASE_PATH}/dresses`,
    folderUrl: assetUrl(`${OUTFIT_LAYERS_BASE_PATH}/dresses`),
    layerOrder: 50,
  },
  {
    id: 'tops',
    label: 'Top',
    pluralLabel: 'Tops',
    emptyLabel: 'Empty',
    assetFolder: `${OUTFIT_LAYERS_BASE_PATH}/tops`,
    folderUrl: assetUrl(`${OUTFIT_LAYERS_BASE_PATH}/tops`),
    layerOrder: 40,
  },
  {
    id: 'bottoms',
    label: 'Bottoms',
    pluralLabel: 'Bottoms',
    emptyLabel: 'Empty',
    assetFolder: `${OUTFIT_LAYERS_BASE_PATH}/bottoms`,
    folderUrl: assetUrl(`${OUTFIT_LAYERS_BASE_PATH}/bottoms`),
    layerOrder: 30,
  },
  {
    id: 'bras',
    label: 'Bra',
    pluralLabel: 'Bras',
    emptyLabel: 'Empty (No Bra)',
    assetFolder: `${OUTFIT_LAYERS_BASE_PATH}/bras`,
    folderUrl: assetUrl(`${OUTFIT_LAYERS_BASE_PATH}/bras`),
    layerOrder: 20,
  },
  {
    id: 'panties',
    label: 'Undies',
    pluralLabel: 'Undies',
    emptyLabel: 'Empty (Commando)',
    assetFolder: `${OUTFIT_LAYERS_BASE_PATH}/panties`,
    folderUrl: assetUrl(`${OUTFIT_LAYERS_BASE_PATH}/panties`),
    layerOrder: 10,
  },
  {
    id: 'shoes',
    label: 'Footwear',
    pluralLabel: 'Footwear',
    emptyLabel: 'Empty (Bare Feet)',
    assetFolder: `${OUTFIT_LAYERS_BASE_PATH}/shoes`,
    folderUrl: assetUrl(`${OUTFIT_LAYERS_BASE_PATH}/shoes`),
    layerOrder: 35,
  },
  {
    id: 'accessories',
    label: 'Accessory',
    pluralLabel: 'Accessories',
    emptyLabel: 'Empty',
    assetFolder: `${OUTFIT_LAYERS_BASE_PATH}/accessories`,
    folderUrl: assetUrl(`${OUTFIT_LAYERS_BASE_PATH}/accessories`),
    layerOrder: 70,
  },
];

export interface EmptySlotStateDefinition {
  id: string;
  category: ClothingCategory;
  name: string;
  tags: ReadonlyArray<string>;
  description: string;
}

/**
 * V7 "Natural / Unequipped" states represented when their respective slots are null.
 */
export const EMPTY_SLOT_STATES: Readonly<
  Partial<Record<ClothingCategory, EmptySlotStateDefinition>>
> = {
  bras: {
    id: 'item_und_top_none',
    category: 'bras',
    name: 'The Void (No Bra)',
    tags: ['EXPOSED', 'FREE', 'NIPPLED_RISK'],
    description:
      'Nothing between you and the atmosphere. You feel every shift in air pressure.',
  },
  panties: {
    id: 'item_und_bot_commando',
    category: 'panties',
    name: 'The Void (Commando)',
    tags: ['EXPOSED', 'RISKY', 'NO_PROTECTION'],
    description:
      'You choose nothing. It feels like walking onto a battlefield without a shield.',
  },
  shoes: {
    id: 'item_shoes_none',
    category: 'shoes',
    name: 'The Raw (Bare Feet)',
    tags: ['VULNERABLE', 'DIRTY_RISK', 'SILENT'],
    description:
      'Pale skin against asphalt. You feel connected to the ground, but dangerously exposed.',
  },
};

/**
 * Comprehensive V7 Wardrobe catalog (79 wearable items across 8 categories).
 * Every item declares its exact per-item assetFolder path under:
 *   public/assets/character/outfit-layers/<category>/<id>/
 */
export const CLOTHING_CATALOG: ReadonlyArray<ClothingItem> = [
  // =========================================================================
  // I. OUTER SHELL (Jackets & Coats — [OVERLAY]) — 3 items
  // =========================================================================
  {
    id: 'item_body_hoodie',
    name: "The Bunker (Eli's Oversized Hoodie)",
    category: 'jackets',
    assetFolder: 'assets/character/outfit-layers/jackets/item_body_hoodie',
    tier: 'Outer Shell',
    layering: 'overlay',
    tags: ['MASCULINE', 'COMFORT', 'HIDDEN'],
    exposure: 0,
    insulation: 60,
    heatStress: 40,
    description:
      "Faded grey cotton. Hood up creates a 'Don't Perceive Me' field.",
  },
  {
    id: 'item_body_parka',
    name: 'The Puff (Winter Parka)',
    category: 'jackets',
    assetFolder: 'assets/character/outfit-layers/jackets/item_body_parka',
    tier: 'Outer Shell',
    layering: 'overlay',
    tags: ['SURVIVAL', 'BULKY', 'WARM'],
    exposure: 0,
    insulation: 100,
    heatStress: 90,
    description:
      'Down-filled armor. You are warm, but you have the turning radius of a bus.',
  },
  {
    id: 'item_body_trench',
    name: 'The Trench (Beige Coat)',
    category: 'jackets',
    assetFolder: 'assets/character/outfit-layers/jackets/item_body_trench',
    tier: 'Outer Shell',
    layering: 'overlay',
    tags: ['CLASSIC', 'MYSTERIOUS', 'WATERPROOF'],
    insulation: 40,
    heatStress: 30,
    description: 'Noir detective energy. Keeps the rain off the silk.',
  },
  {
    id: 'item_uniform_coffee_apron',
    name: "Sleepy Sandra's Barista Apron",
    category: 'jackets',
    assetFolder: 'assets/character/outfit-layers/jackets/item_uniform_coffee_apron',
    tier: 'Work Uniform',
    layering: 'overlay',
    tags: ['UNIFORM', 'WORK', 'COFFEE_SHOP'],
    exposure: 0,
    insulation: 10,
    heatStress: 8,
    support: 15,
    mobility: 0,
    description:
      "Espresso-brown work apron embroidered with Sleepy Sandra's crest. Required for counter shifts.",
    unlockOnly: true,
  },

  // =========================================================================
  // II. FULL BODY SETS (Dresses, Overalls, Rompers & Specialty) — 10 items
  // =========================================================================
  {
    id: 'item_body_sundress',
    name: 'The Rookie (Floral Sundress)',
    category: 'dresses',
    assetFolder: 'assets/character/outfit-layers/dresses/item_body_sundress',
    tier: 'Casual Sets',
    layering: 'replaces_top',
    tags: ['FEMININE', 'THIN', 'WIND_RISK'],
    exposure: 60,
    insulation: 10,
    heatStress: 5,
    description:
      'Bright polyester optimism. A skirt that flares when you spin.',
  },
  {
    id: 'item_body_overalls',
    name: 'The Canvas (Denim Overalls)',
    category: 'dresses',
    assetFolder: 'assets/character/outfit-layers/dresses/item_body_overalls',
    tier: 'Casual Sets',
    layering: 'replaces_top',
    tags: ['CUTE', 'RUGGED', 'TOMBOY'],
    exposure: 20,
    insulation: 40,
    heatStress: 40,
    description:
      "Utility chic. You look like you're ready to paint a nursery or fix a tractor.",
  },
  {
    id: 'item_body_romper',
    name: 'The Weekender (Jersey Romper)',
    category: 'dresses',
    assetFolder: 'assets/character/outfit-layers/dresses/item_body_romper',
    tier: 'Casual Sets',
    layering: 'replaces_set',
    tags: ['COMFORT', 'CASUAL', 'EASY'],
    exposure: 50,
    insulation: 15,
    heatStress: 10,
    description:
      "It's basically a socially acceptable onesie. Maximum comfort, minimum bathroom efficiency.",
  },
  {
    id: 'item_body_blazerdress',
    name: 'The Executive (Blazer Dress)',
    category: 'dresses',
    assetFolder: 'assets/character/outfit-layers/dresses/item_body_blazerdress',
    tier: 'Social Sets',
    layering: 'replaces_set',
    tags: ['POWER', 'SHORT', 'INTIMIDATION'],
    exposure: 40,
    insulation: 30,
    heatStress: 40,
    description:
      "It says 'I am the CEO,' but also 'I am going to the after-party.'",
  },
  {
    id: 'item_body_velvet',
    name: 'The Wrapper (Velvet Wrap Dress)',
    category: 'dresses',
    assetFolder: 'assets/character/outfit-layers/dresses/item_body_velvet',
    tier: 'Social Sets',
    layering: 'replaces_set',
    tags: ['ELEGANT', 'WARM', 'SOFT'],
    exposure: 20,
    insulation: 50,
    heatStress: 60,
    description:
      'Heavy, crushed velvet. It feels like wearing a very expensive curtain.',
  },
  {
    id: 'item_body_bodycon',
    name: 'The Bait (Bodycon Dress)',
    category: 'dresses',
    assetFolder: 'assets/character/outfit-layers/dresses/item_body_bodycon',
    tier: 'Nightlife Tier',
    layering: 'replaces_set',
    tags: ['TIGHT', 'REVEALING', 'HIGH_VISIBILITY'],
    exposure: 50,
    insulation: 20,
    heatStress: 60,
    description:
      'Fabric that clings like a second skin. It asks for attention and refuses to apologize.',
  },
  {
    id: 'item_body_gown',
    name: 'The Goddess (Silk Gown)',
    category: 'dresses',
    assetFolder: 'assets/character/outfit-layers/dresses/item_body_gown',
    tier: 'Nightlife Tier',
    layering: 'replaces_set',
    tags: ['LUXURY', 'DELICATE', 'HIGH_GRACE'],
    exposure: 70,
    insulation: 10,
    heatStress: 10,
    description:
      'Emerald liquid. Walking is a risk; sitting is a negotiation.',
  },
  {
    id: 'item_body_latex',
    name: 'The Fantasy (Latex Catsuit)',
    category: 'dresses',
    assetFolder: 'assets/character/outfit-layers/dresses/item_body_latex',
    tier: 'Specialty Tier',
    layering: 'replaces_set',
    tags: ['FETISH', 'NOISE', 'MAX_VISIBILITY'],
    exposure: 0,
    insulation: 100,
    heatStress: 100,
    noise: 10,
    description:
      'Liquid black shine. The world is muffled, but your heartbeat is deafening.',
  },
  {
    id: 'item_body_onesie',
    name: 'The Cocoon (Fleece Onesie)',
    category: 'dresses',
    assetFolder: 'assets/character/outfit-layers/dresses/item_body_onesie',
    tier: 'Specialty Tier',
    layering: 'replaces_set',
    tags: ['HOME', 'UNFLATTERING', 'COMFORT_MAX'],
    exposure: 0,
    insulation: 80,
    heatStress: 50,
    description:
      "It has animal ears on the hood. You look ridiculous and you don't care.",
  },
  {
    id: 'item_body_towel',
    name: 'The Emergency (Bath Towel)',
    category: 'dresses',
    assetFolder: 'assets/character/outfit-layers/dresses/item_body_towel',
    tier: 'Specialty Tier',
    layering: 'replaces_set',
    tags: ['VULNERABLE', 'TIME_LIMIT', 'FAUX_PAS'],
    exposure: 80,
    insulation: 10,
    description:
      'Terrycloth panic. You clutch the knot at your chest. You are one sneeze away from nudity.',
  },

  // =========================================================================
  // III. TOPS — 13 items
  // =========================================================================
  {
    id: 'item_top_flannel',
    name: "The Shelter (Eli's Flannel)",
    category: 'tops',
    assetFolder: 'assets/character/outfit-layers/tops/item_top_flannel',
    tier: 'Casual Tier',
    layering: 'slot',
    tags: ['MASCULINE', 'LOOSE', 'LAYERING'],
    exposure: 0,
    insulation: 60,
    heatStress: 40,
    description:
      'Worn red plaid. Sleeves rolled up. Hides the waistline completely.',
  },
  {
    id: 'item_top_graphictee',
    name: 'The Gamer (Vintage Band Tee)',
    category: 'tops',
    assetFolder: 'assets/character/outfit-layers/tops/item_top_graphictee',
    tier: 'Casual Tier',
    layering: 'slot',
    tags: ['ANDROGYNOUS', 'COMFORT', 'SAFE'],
    exposure: 10,
    insulation: 20,
    heatStress: 20,
    description:
      'Faded black cotton. Drops to mid-thigh. You stole this from a boyfriend you never had.',
  },
  {
    id: 'item_top_tank',
    name: 'The Basic (White Ribbed Tank)',
    category: 'tops',
    assetFolder: 'assets/character/outfit-layers/tops/item_top_tank',
    tier: 'Casual Tier',
    layering: 'slot',
    tags: ['CASUAL', 'TIGHT', 'SHEER_RISK'],
    exposure: 40,
    insulation: 5,
    heatStress: 10,
    description: 'A simple cotton ribbed tank, reclaimed. It hides nothing.',
  },
  {
    id: 'item_top_offshoulder',
    name: 'The Date (Off-Shoulder Sweater)',
    category: 'tops',
    assetFolder: 'assets/character/outfit-layers/tops/item_top_offshoulder',
    tier: 'Social Tier',
    layering: 'slot',
    tags: ['FEMININE', 'SOFT', 'ROMANTIC'],
    exposure: 30,
    insulation: 50,
    heatStress: 40,
    description:
      'Slouchy grey knit. It exposes the collarbone—a safe, elegant zone of vulnerability.',
  },
  {
    id: 'item_top_tiefront',
    name: 'The Knot (Tie-Front Blouse)',
    category: 'tops',
    assetFolder: 'assets/character/outfit-layers/tops/item_top_tiefront',
    tier: 'Social Tier',
    layering: 'slot',
    tags: ['SUMMER', 'CUTE', 'RISKY'],
    exposure: 50,
    insulation: 5,
    heatStress: 5,
    description:
      'Pastel gingham. Held together by a single knot just below the sternum.',
  },
  {
    id: 'item_top_tube',
    name: 'The Tube (Jersey Tube Top)',
    category: 'tops',
    assetFolder: 'assets/character/outfit-layers/tops/item_top_tube',
    tier: 'Social Tier',
    layering: 'slot',
    tags: ['Y2K', 'CHEAP', 'SLIP_RISK'],
    exposure: 60,
    insulation: 0,
    heatStress: 5,
    description:
      'A loop of elastic fabric. It defies gravity through friction and hope.',
  },
  {
    id: 'item_top_blouse',
    name: 'The Professional (Silk Button-Down)',
    category: 'tops',
    assetFolder: 'assets/character/outfit-layers/tops/item_top_blouse',
    tier: 'Professional Tier',
    layering: 'slot',
    tags: ['PROFESSIONAL', 'DELICATE', 'RESPECT'],
    exposure: 10,
    insulation: 10,
    heatStress: 20,
    description:
      "Cream silk. Expensive and flowing. Don't sweat. Seriously.",
  },
  {
    id: 'item_top_turtleneck',
    name: 'The Shield (Black Turtleneck)',
    category: 'tops',
    assetFolder: 'assets/character/outfit-layers/tops/item_top_turtleneck',
    tier: 'Professional Tier',
    layering: 'slot',
    tags: ['MODEST', 'INTELLECTUAL', 'SLEEK'],
    exposure: 0,
    insulation: 40,
    heatStress: 50,
    description:
      'Steve Jobs but make it fashion. Total coverage, total confidence.',
  },
  {
    id: 'item_top_henley',
    name: 'The Risk (Tight Henley)',
    category: 'tops',
    assetFolder: 'assets/character/outfit-layers/tops/item_top_henley',
    tier: 'Nightlife Tier',
    layering: 'slot',
    tags: ['TIGHT', 'REVEALING', 'CASUAL_SEXY'],
    exposure: 30,
    insulation: 20,
    heatStress: 30,
    description:
      'Thin white fabric. Buttons down the front that are fighting for their lives.',
  },
  {
    id: 'item_top_crop',
    name: 'The Glitch (Baby Tee)',
    category: 'tops',
    assetFolder: 'assets/character/outfit-layers/tops/item_top_crop',
    tier: 'Nightlife Tier',
    layering: 'slot',
    tags: ['Y2K', 'EXPOSED_MIDRIFF', 'TRENDY'],
    exposure: 50,
    insulation: 5,
    heatStress: 5,
    description:
      'Tiny. Ends just below the ribs. High School Mean Girl energy.',
  },
  {
    id: 'item_top_bodysuit',
    name: 'The Weapon (Deep V Bodysuit)',
    category: 'tops',
    assetFolder: 'assets/character/outfit-layers/tops/item_top_bodysuit',
    tier: 'Nightlife Tier',
    layering: 'slot',
    tags: ['ALLURING', 'TIGHT', 'MAX_CLEAVAGE'],
    exposure: 60,
    insulation: 30,
    heatStress: 50,
    description:
      'Plunging velvet. Snaps at the crotch. Eyes up here. Actually, eyes down there is fine too.',
  },
  {
    id: 'item_top_mesh',
    name: 'The X-Ray (Sheer Mesh Top)',
    category: 'tops',
    assetFolder: 'assets/character/outfit-layers/tops/item_top_mesh',
    tier: 'Nightlife Tier',
    layering: 'slot',
    tags: ['CLUB', 'SEXY', 'LAYER_REQ'],
    exposure: 90,
    insulation: 0,
    heatStress: 0,
    description:
      "It's basically a shadow you wear. You are the main character at the rave.",
  },
  {
    id: 'item_top_corset_outer',
    name: 'The Hourglass (Corset Top)',
    category: 'tops',
    assetFolder: 'assets/character/outfit-layers/tops/item_top_corset_outer',
    tier: 'Nightlife Tier',
    layering: 'slot',
    tags: ['GOTH', 'STRUCTURED', 'PUSH_UP'],
    exposure: 40,
    insulation: 40,
    heatStress: 60,
    description:
      "Brocade and boning. Worn as outerwear. It holds you up so you don't have to.",
  },

  // =========================================================================
  // IV. BOTTOMS — 15 items
  // =========================================================================
  {
    id: 'item_bot_skinny',
    name: 'The Standard (High-Waist Skinny Jeans)',
    category: 'bottoms',
    assetFolder: 'assets/character/outfit-layers/bottoms/item_bot_skinny',
    tier: 'Casual Tier',
    layering: 'slot',
    tags: ['BASIC', 'TIGHT', 'DURABLE'],
    exposure: 10,
    insulation: 40,
    heatStress: 50,
    description:
      'The Millennial Uniform. It holds you in like a hug, but restricts your stride just enough to make running a bad idea.',
  },
  {
    id: 'item_bot_sweats',
    name: 'The Cloud (Grey Joggers)',
    category: 'bottoms',
    assetFolder: 'assets/character/outfit-layers/bottoms/item_bot_sweats',
    tier: 'Casual Tier',
    layering: 'slot',
    tags: ['COMFORT', 'ANDROGYNOUS', 'HOME'],
    exposure: 0,
    insulation: 60,
    heatStress: 40,
    description: 'Soft cotton sanity. You disappear inside them.',
  },
  {
    id: 'item_bot_boyfriend',
    name: 'The Boyfriend (Distressed Denim)',
    category: 'bottoms',
    assetFolder: 'assets/character/outfit-layers/bottoms/item_bot_boyfriend',
    tier: 'Casual Tier',
    layering: 'slot',
    tags: ['LOOSE', 'RUGGED', 'COOL'],
    exposure: 20,
    insulation: 30,
    heatStress: 30,
    description:
      "Low-slung and torn. You didn't steal them from a boyfriend, but you look like you did.",
  },
  {
    id: 'item_bot_cargo',
    name: 'The Cargo (Camo Shorts)',
    category: 'bottoms',
    assetFolder: 'assets/character/outfit-layers/bottoms/item_bot_cargo',
    tier: 'Casual Tier',
    layering: 'slot',
    tags: ['MASCULINE', 'UTILITY', 'FAUX_PAS'],
    exposure: 40,
    insulation: 10,
    heatStress: 10,
    description: 'The pockets are useful. The aesthetic is tragic.',
  },
  {
    id: 'item_bot_yogapants',
    name: 'The Flow (Performance Leggings)',
    category: 'bottoms',
    assetFolder: 'assets/character/outfit-layers/bottoms/item_bot_yogapants',
    tier: 'Athletic Tier',
    layering: 'slot',
    tags: ['ATHLETIC', 'SKIN_TIGHT', 'SHEER_RISK'],
    exposure: 5,
    insulation: 20,
    heatStress: 60,
    description:
      'The Trojan Horse of pants. They feel like pajamas, but look like body paint.',
  },
  {
    id: 'item_bot_bootyshorts',
    name: 'The Cutoff (Daisy Dukes)',
    category: 'bottoms',
    assetFolder: 'assets/character/outfit-layers/bottoms/item_bot_bootyshorts',
    tier: 'Athletic Tier',
    layering: 'slot',
    tags: ['EXPOSED_LEGS', 'SUMMER', 'RUGGED'],
    exposure: 75,
    insulation: 0,
    heatStress: 0,
    description:
      "Sun's out, buns out. Denim friction is the price of freedom.",
  },
  {
    id: 'item_bot_tennis',
    name: 'The Court (Pleated Tennis Skirt)',
    category: 'bottoms',
    assetFolder: 'assets/character/outfit-layers/bottoms/item_bot_tennis',
    tier: 'Athletic Tier',
    layering: 'slot',
    tags: ['CUTE', 'SHORT', 'ACADEMIC'],
    exposure: 70,
    insulation: 5,
    heatStress: 5,
    description:
      'Bouncy, white, and dangerously short. It spins when you twirl.',
  },
  {
    id: 'item_bot_pencil',
    name: 'The Straitjacket (Pencil Skirt)',
    category: 'bottoms',
    assetFolder: 'assets/character/outfit-layers/bottoms/item_bot_pencil',
    tier: 'Professional Tier',
    layering: 'slot',
    tags: ['PROFESSIONAL', 'RESTRICTIVE', 'RESPECT'],
    exposure: 40,
    insulation: 20,
    heatStress: 30,
    description:
      'It forces a sway in your walk because your knees are literally bound together.',
  },
  {
    id: 'item_bot_trousers',
    name: 'The Wide Leg (High-Waist Trousers)',
    category: 'bottoms',
    assetFolder: 'assets/character/outfit-layers/bottoms/item_bot_trousers',
    tier: 'Professional Tier',
    layering: 'slot',
    tags: ['ELEGANT', 'COMFORT', 'LUXURY'],
    exposure: 5,
    insulation: 30,
    heatStress: 20,
    description:
      'Katherine Hepburn energy. You feel expensive and untouchable.',
  },
  {
    id: 'item_bot_leather',
    name: 'The Rocker (Leather Pants)',
    category: 'bottoms',
    assetFolder: 'assets/character/outfit-layers/bottoms/item_bot_leather',
    tier: 'Nightlife Tier',
    layering: 'slot',
    tags: ['EDGY', 'NOISE', 'TIGHT'],
    exposure: 0,
    insulation: 80,
    heatStress: 90,
    description:
      'You look like a rockstar. You feel like a baked potato wrapped in foil.',
  },
  {
    id: 'item_bot_micro',
    name: 'The Dare (Micro Mini)',
    category: 'bottoms',
    assetFolder: 'assets/character/outfit-layers/bottoms/item_bot_micro',
    tier: 'Nightlife Tier',
    layering: 'slot',
    tags: ['TRASHY', 'MAX_VISIBILITY', 'CLUB'],
    exposure: 90,
    insulation: 0,
    heatStress: 0,
    description: "It's not a skirt; it's a belt with ambitions.",
  },
  {
    id: 'item_bot_silk_midi',
    name: 'The Slip (Silk Midi Skirt)',
    category: 'bottoms',
    assetFolder: 'assets/character/outfit-layers/bottoms/item_bot_silk_midi',
    tier: 'Nightlife Tier',
    layering: 'slot',
    tags: ['DELICATE', 'ROMANTIC', 'HIGH_GRACE'],
    exposure: 30,
    insulation: 10,
    heatStress: 10,
    description:
      "Liquid fabric. It feels like wearing water. Don't sit on a rough bench.",
  },
  {
    id: 'item_bot_pvc',
    name: 'The Vinyl (PVC Mini)',
    category: 'bottoms',
    assetFolder: 'assets/character/outfit-layers/bottoms/item_bot_pvc',
    tier: 'Nightlife Tier',
    layering: 'slot',
    tags: ['FETISH', 'SHINY', 'WATERPROOF'],
    exposure: 60,
    insulation: 50,
    heatStress: 80,
    description:
      'High gloss danger. You reflect the neon lights of the club.',
  },
  {
    id: 'item_bot_maxiskirt',
    name: 'The Dream (Maxi Skirt)',
    category: 'bottoms',
    assetFolder: 'assets/character/outfit-layers/bottoms/item_bot_maxiskirt',
    tier: 'Bohemian Tier',
    layering: 'slot',
    tags: ['FEMININE', 'LOOSE', 'EASY_ACCESS'],
    exposure: 10,
    insulation: 20,
    heatStress: 10,
    description:
      "I am an earth goddess. Or I am hiding everything. You'll never know.",
  },
  {
    id: 'item_bot_carpenter',
    name: 'The Carpenter (Utility Jeans)',
    category: 'bottoms',
    assetFolder: 'assets/character/outfit-layers/bottoms/item_bot_carpenter',
    tier: 'Bohemian Tier',
    layering: 'slot',
    tags: ['RUGGED', 'WORK', 'DURABLE'],
    exposure: 5,
    insulation: 50,
    heatStress: 40,
    description:
      'Stiff canvas. Hammer loop. You could build a house or kick a door down.',
  },

  // =========================================================================
  // V. BRAS (Inner Tops) — 11 items
  // =========================================================================
  {
    id: 'item_und_top_pasties',
    name: 'The Ghost (Silicone Pasties)',
    category: 'bras',
    assetFolder: 'assets/character/outfit-layers/bras/item_und_top_pasties',
    tier: 'Natural Tier',
    layering: 'slot',
    tags: ['INVISIBLE', 'STICKY', 'MINIMAL'],
    support: 0,
    insulation: 0,
    heatStress: 5,
    description:
      'Two small circles of silicone. Technically, you are covered. Technically.',
  },
  {
    id: 'item_und_top_bralette',
    name: 'The Cloud (Cotton Bralette)',
    category: 'bras',
    assetFolder: 'assets/character/outfit-layers/bras/item_und_top_bralette',
    tier: 'Natural Tier',
    layering: 'slot',
    tags: ['COMFORT', 'CUTE', 'SOFT_CUP'],
    support: 3,
    insulation: 5,
    heatStress: 10,
    description: 'Soft grey cotton. It feels like a hug, not a cage.',
  },
  {
    id: 'item_und_top_basic',
    name: 'The Default (T-Shirt Bra)',
    category: 'bras',
    assetFolder: 'assets/character/outfit-layers/bras/item_und_top_basic',
    tier: 'Daily Tier',
    layering: 'slot',
    tags: ['BASIC', 'SEAMLESS', 'MOLDED'],
    support: 6,
    insulation: 10,
    heatStress: 20,
    description:
      'Click. Snap. You feel contained. A small, private armor.',
  },
  {
    id: 'item_und_top_strapless',
    name: 'The Strapless (Nude Multi-Way)',
    category: 'bras',
    assetFolder: 'assets/character/outfit-layers/bras/item_und_top_strapless',
    tier: 'Daily Tier',
    layering: 'slot',
    tags: ['VERSATILE', 'RESTRICTIVE', 'SLIP_RISK'],
    support: 5,
    insulation: 10,
    heatStress: 30,
    description:
      'It defies gravity through friction and hope. You have to walk with perfect posture or it migrates south.',
  },
  {
    id: 'item_und_top_binder',
    name: 'The Shell (Binder)',
    category: 'bras',
    assetFolder: 'assets/character/outfit-layers/bras/item_und_top_binder',
    tier: 'Daily Tier',
    layering: 'slot',
    tags: ['ANDROGYNOUS', 'FLAT', 'RESTRICTIVE'],
    support: 10,
    insulation: 40,
    heatStress: 70,
    description:
      'The pressure is tight, constricting your ribs. It erases the geometry. You look down and see... flat.',
  },
  {
    id: 'item_und_top_sports',
    name: 'The Fortress (High-Impact Sports Bra)',
    category: 'bras',
    assetFolder: 'assets/character/outfit-layers/bras/item_und_top_sports',
    tier: 'Performance Tier',
    layering: 'slot',
    tags: ['ATHLETIC', 'COMPRESSION', 'UNIBOOB'],
    support: 10,
    insulation: 30,
    heatStress: 20,
    description:
      'Industrial engineering for the chest. You could survive a car crash in this.',
  },
  {
    id: 'item_und_top_pushup',
    name: 'The Snare (Black Push-Up)',
    category: 'bras',
    assetFolder: 'assets/character/outfit-layers/bras/item_und_top_pushup',
    tier: 'Glamour Tier',
    layering: 'slot',
    tags: ['ENHANCED', 'CLEAVAGE', 'UNCOMFORTABLE'],
    support: 7,
    insulation: 20,
    heatStress: 40,
    description:
      'You hoist the girls up. The padding does the heavy lifting. You look down—you have geometry.',
  },
  {
    id: 'item_und_top_lace',
    name: 'The Seductress (Red Lace Balconette)',
    category: 'bras',
    assetFolder: 'assets/character/outfit-layers/bras/item_und_top_lace',
    tier: 'Glamour Tier',
    layering: 'slot',
    tags: ['SEXY', 'DELICATE', 'TEXTURED'],
    support: 3,
    insulation: 0,
    heatStress: 0,
    description:
      'It feels fragile, but it makes you feel dangerous. A secret fire under your clothes.',
  },
  {
    id: 'item_und_top_cage',
    name: 'The Cage (Strappy Bondage Bra)',
    category: 'bras',
    assetFolder: 'assets/character/outfit-layers/bras/item_und_top_cage',
    tier: 'Glamour Tier',
    layering: 'slot',
    tags: ['FETISH', 'COMPLEX', 'INTIMIDATION'],
    support: 4,
    insulation: 0,
    heatStress: 10,
    description:
      'More elastic than fabric. It frames the body like a map.',
  },
  {
    id: 'item_und_top_silk',
    name: 'The Silk (Vintage Bralette)',
    category: 'bras',
    assetFolder: 'assets/character/outfit-layers/bras/item_und_top_silk',
    tier: 'Luxury Tier',
    layering: 'slot',
    tags: ['LUXURY', 'SMOOTH', 'EXPENSIVE'],
    support: 2,
    insulation: 5,
    heatStress: 5,
    description:
      'Champagne colored silk. It serves no purpose other than to make you feel like a movie star.',
  },
  {
    id: 'item_und_top_corset',
    name: 'The Corset (Overbust Victorian)',
    category: 'bras',
    assetFolder: 'assets/character/outfit-layers/bras/item_und_top_corset',
    tier: 'Luxury Tier',
    layering: 'slot',
    tags: ['RESTRICTIVE', 'POSTURE', 'ARMOR'],
    support: 10,
    insulation: 50,
    heatStress: 80,
    description:
      'You are laced in tight. Your spine is steel. You cannot bend, so the world must bend around you.',
  },

  // =========================================================================
  // VI. UNDIES (Inner Bottoms) — 8 items
  // =========================================================================
  {
    id: 'item_und_bot_granny',
    name: 'The Relic (Cotton Briefs)',
    category: 'panties',
    assetFolder: 'assets/character/outfit-layers/panties/item_und_bot_granny',
    tier: 'Utility Tier',
    layering: 'slot',
    tags: ['UNFLATTERING', 'FULL_COVERAGE', 'SAFE'],
    coverage: 90,
    insulation: 20,
    vplRisk: 'Critical',
    description:
      'Waist-high and bulletproof. They act as a shield against desire.',
  },
  {
    id: 'item_und_bot_boyshort',
    name: 'The Bridge (Boy Shorts)',
    category: 'panties',
    assetFolder: 'assets/character/outfit-layers/panties/item_und_bot_boyshort',
    tier: 'Utility Tier',
    layering: 'slot',
    tags: ['ATHLETIC', 'SECURE', 'ANDROGYNOUS'],
    coverage: 60,
    insulation: 10,
    vplRisk: 'Medium',
    description:
      'A compromise. Not quite him, not quite her. Just functional.',
  },
  {
    id: 'item_und_bot_boxers',
    name: 'The Comfort (Plaid Boxers)',
    category: 'panties',
    assetFolder: 'assets/character/outfit-layers/panties/item_und_bot_boxers',
    tier: 'Utility Tier',
    layering: 'slot',
    tags: ['MASCULINE', 'LOOSE', 'SAFETY'],
    coverage: 70,
    insulation: 15,
    vplRisk: 'High',
    description:
      'The muscle memory of putting them on is soothing. For a moment, you stop performing.',
  },
  {
    id: 'item_und_bot_seamless',
    name: 'The Stealth (Nude Seamless Thong)',
    category: 'panties',
    assetFolder: 'assets/character/outfit-layers/panties/item_und_bot_seamless',
    tier: 'Invisible Tier',
    layering: 'slot',
    tags: ['INVISIBLE', 'ESSENTIAL', 'SYNTHETIC'],
    coverage: 5,
    insulation: 0,
    vplRisk: 'Zero',
    description:
      'Laser-cut edges. It exists solely to make your outer clothes look better.',
  },
  {
    id: 'item_und_bot_shapewear',
    name: 'The Spanky (Compression Short)',
    category: 'panties',
    assetFolder:
      'assets/character/outfit-layers/panties/item_und_bot_shapewear',
    tier: 'Invisible Tier',
    layering: 'slot',
    tags: ['RESTRICTIVE', 'SMOOTHING', 'MODEST'],
    coverage: 50,
    insulation: 20,
    vplRisk: 'Low',
    description:
      'Industrial strength elastic. It holds everything still, whether you want it to or not.',
  },
  {
    id: 'item_und_bot_thong',
    name: 'The Wire (Lace Thong)',
    category: 'panties',
    assetFolder: 'assets/character/outfit-layers/panties/item_und_bot_thong',
    tier: 'Glamour Tier',
    layering: 'slot',
    tags: ['SEXY', 'UNCOMFORTABLE', 'REVEALING'],
    coverage: 5,
    insulation: 0,
    vplRisk: 'Low',
    description:
      'Minimalist engineering. You are hyper-aware of your own hips.',
  },
  {
    id: 'item_und_bot_cheeky',
    name: 'The Cheeky (Lace-Trim Hipster)',
    category: 'panties',
    assetFolder: 'assets/character/outfit-layers/panties/item_und_bot_cheeky',
    tier: 'Glamour Tier',
    layering: 'slot',
    tags: ['CUTE', 'FLIRTY', 'SOFT'],
    coverage: 40,
    insulation: 5,
    vplRisk: 'Medium',
    description:
      "Sheer lace back, solid front. The 'Girl Next Door' gone wild.",
  },
  {
    id: 'item_und_bot_gstring',
    name: 'The String (G-String)',
    category: 'panties',
    assetFolder: 'assets/character/outfit-layers/panties/item_und_bot_gstring',
    tier: 'Glamour Tier',
    layering: 'slot',
    tags: ['TRASHY', 'FETISH', 'MAX_VISIBILITY'],
    coverage: 1,
    insulation: 0,
    vplRisk: 'None',
    description: "It's not underwear; it's punctuation.",
  },

  // =========================================================================
  // VII. FOOTWEAR — 11 items
  // =========================================================================
  {
    id: 'item_shoes_slippers',
    name: 'The Plush (Bunny Slippers)',
    category: 'shoes',
    assetFolder: 'assets/character/outfit-layers/shoes/item_shoes_slippers',
    tier: 'Natural Tier',
    layering: 'slot',
    tags: ['COMFORT', 'HOME', 'SOFT'],
    mobility: 4,
    insulation: 40,
    noise: 1,
    description:
      "Synthetic fur and foam. It's hard to take yourself seriously, which is the point.",
  },
  {
    id: 'item_shoes_sneakers',
    name: 'The Relics (Worn Sneakers)',
    category: 'shoes',
    assetFolder: 'assets/character/outfit-layers/shoes/item_shoes_sneakers',
    tier: 'Utility Tier',
    layering: 'slot',
    tags: ['MASCULINE', 'SPEED', 'STEALTH'],
    mobility: 10,
    graceReq: 0,
    noise: 1,
    description:
      'Faded canvas. They mold to your feet perfectly. You move like a ghost.',
  },
  {
    id: 'item_shoes_flats',
    name: 'The Commute (Ballet Flats)',
    category: 'shoes',
    assetFolder: 'assets/character/outfit-layers/shoes/item_shoes_flats',
    tier: 'Utility Tier',
    layering: 'slot',
    tags: ['BASIC', 'SAFE', 'NO_SUPPORT'],
    mobility: 6,
    graceReq: 2,
    insulation: 5,
    description: "You feel grounded, but small. The 'I gave up' shoe.",
  },
  {
    id: 'item_shoes_boots',
    name: 'The Stompers (Combat Boots)',
    category: 'shoes',
    assetFolder: 'assets/character/outfit-layers/shoes/item_shoes_boots',
    tier: 'Utility Tier',
    layering: 'slot',
    tags: ['TOUGH', 'HEAVY', 'INTIMIDATION'],
    mobility: 7,
    graceReq: 3,
    insulation: 60,
    noise: 8,
    description:
      'Laced tight. You feel anchored. Let them look; you can kick back.',
  },
  {
    id: 'item_shoes_wedges',
    name: 'The Sweetheart (Cork Wedges)',
    category: 'shoes',
    assetFolder: 'assets/character/outfit-layers/shoes/item_shoes_wedges',
    tier: 'Social Tier',
    layering: 'slot',
    tags: ['CUTE', 'STABLE', 'SUMMER'],
    mobility: 6,
    graceReq: 3,
    description:
      "Height without the wobble. It says 'I want to be tall, but I also want to carry a tray of drinks.'",
  },
  {
    id: 'item_shoes_winter',
    name: 'The Husk (Faux-Fur Winter Boots)',
    category: 'shoes',
    assetFolder: 'assets/character/outfit-layers/shoes/item_shoes_winter',
    tier: 'Social Tier',
    layering: 'slot',
    tags: ['WARM', 'BULKY', 'CUTE'],
    mobility: 5,
    insulation: 90,
    heatStress: 80,
    description:
      'Like walking on marshmallows. Your feet are the only warm part of you.',
  },
  {
    id: 'item_shoes_pumps',
    name: 'The Standard (Red Pumps)',
    category: 'shoes',
    assetFolder: 'assets/character/outfit-layers/shoes/item_shoes_pumps',
    tier: 'Glamour Tier',
    layering: 'slot',
    tags: ['SEXY', 'PAINFUL', 'PROFESSIONAL'],
    mobility: 3,
    graceReq: 7,
    noise: 9,
    description:
      'Your center of gravity shifts. You are suddenly fragile and dangerous at the same time.',
  },
  {
    id: 'item_shoes_gladiator',
    name: 'The Cage (Gladiator Sandals)',
    category: 'shoes',
    assetFolder: 'assets/character/outfit-layers/shoes/item_shoes_gladiator',
    tier: 'Glamour Tier',
    layering: 'slot',
    tags: ['COMPLEX', 'EXPOSED', 'SUMMER'],
    mobility: 5,
    insulation: 0,
    exposure: 10,
    description:
      'Straps all the way to the knee. You look like a warrior princess, or a very confused tourist.',
  },
  {
    id: 'item_shoes_thighhigh',
    name: 'The Domme (Thigh-High Leather Boots)',
    category: 'shoes',
    assetFolder: 'assets/character/outfit-layers/shoes/item_shoes_thighhigh',
    tier: 'Glamour Tier',
    layering: 'slot',
    tags: ['FETISH', 'POWER', 'WARM'],
    mobility: 4,
    graceReq: 6,
    insulation: 70,
    description:
      "It erases the knee joint. You don't walk; you strut. A leather casing for the leg.",
  },
  {
    id: 'item_shoes_stiletto',
    name: 'The Man-Eaters (6-Inch Stilettos)',
    category: 'shoes',
    assetFolder: 'assets/character/outfit-layers/shoes/item_shoes_stiletto',
    tier: 'Extreme Tier',
    layering: 'slot',
    tags: ['FETISH', 'IMMOBILE', 'MAX_VISIBILITY'],
    mobility: 1,
    graceReq: 10,
    description:
      'Your feet are locked into an impossible angle. Every step is a calculated risk. You are a statue.',
  },
  {
    id: 'item_shoes_stripper',
    name: 'The Pole (Clear Platform Heels)',
    category: 'shoes',
    assetFolder: 'assets/character/outfit-layers/shoes/item_shoes_stripper',
    tier: 'Extreme Tier',
    layering: 'slot',
    tags: ['TRASHY', 'PERFORMANCE', 'CLUB'],
    mobility: 2,
    graceReq: 8,
    description:
      'Plastic towers. They elongate the leg to impossible proportions. You are 70% leg, 30% fear.',
  },

  // =========================================================================
  // VIII. ACCESSORIES (Default Accent & Utility Pieces) — 8 items
  // =========================================================================
  {
    id: 'item_acc_heart_pendant',
    name: 'The Keepsake (Silver Heart Pendant)',
    category: 'accessories',
    assetFolder:
      'assets/character/outfit-layers/accessories/item_acc_heart_pendant',
    tier: 'Casual Tier',
    layering: 'slot',
    tags: ['CUTE', 'BASIC', 'SENTIMENTAL'],
    description:
      'Delicate silver chain necklace. Rests right at the hollow of your throat.',
  },
  {
    id: 'item_acc_sunglasses',
    name: 'The Shades (Tortoiseshell Sunglasses)',
    category: 'accessories',
    assetFolder:
      'assets/character/outfit-layers/accessories/item_acc_sunglasses',
    tier: 'Casual Tier',
    layering: 'slot',
    tags: ['CLASSIC', 'SUMMER', 'HIDDEN'],
    description:
      'Retro cat-eye frames. Instant armor against bright mornings and unwanted eye contact.',
  },
  {
    id: 'item_acc_cap',
    name: 'The Visor (Faded Baseball Cap)',
    category: 'accessories',
    assetFolder: 'assets/character/outfit-layers/accessories/item_acc_cap',
    tier: 'Casual Tier',
    layering: 'slot',
    tags: ['ANDROGYNOUS', 'CASUAL', 'HIDDEN'],
    description:
      'Pull the brim low and keep moving. Good for bad hair days and low-profile errands.',
  },
  {
    id: 'item_acc_tote',
    name: 'The Carryall (Canvas Tote Bag)',
    category: 'accessories',
    assetFolder: 'assets/character/outfit-layers/accessories/item_acc_tote',
    tier: 'Utility Tier',
    layering: 'slot',
    tags: ['UTILITY', 'CASUAL', 'ACADEMIC'],
    description:
      'Heavy unbleached canvas. Compensates for the tragic lack of pockets in women’s clothing.',
  },
  {
    id: 'item_acc_scarf',
    name: 'The Wrap (Chunky Knit Scarf)',
    category: 'accessories',
    assetFolder: 'assets/character/outfit-layers/accessories/item_acc_scarf',
    tier: 'Utility Tier',
    layering: 'slot',
    tags: ['WARM', 'COMFORT', 'SOFT'],
    insulation: 25,
    heatStress: 20,
    description:
      'Oversized oatmeal knit. Warm, soft, and easy to hide your chin behind in a cold wind.',
  },
  {
    id: 'item_acc_hoops',
    name: 'The Statement (Gold Hoop Earrings)',
    category: 'accessories',
    assetFolder: 'assets/character/outfit-layers/accessories/item_acc_hoops',
    tier: 'Social Tier',
    layering: 'slot',
    tags: ['FEMININE', 'FLIRTY', 'CONFIDENT'],
    description:
      'Lightweight brushed gold hoops that catch the light every time you turn your head.',
  },
  {
    id: 'item_acc_choker',
    name: 'The Collar (Black Velvet Choker)',
    category: 'accessories',
    assetFolder: 'assets/character/outfit-layers/accessories/item_acc_choker',
    tier: 'Nightlife Tier',
    layering: 'slot',
    tags: ['EDGY', 'SEXY', 'GOTH'],
    description:
      'Snug ribbon of black velvet. Draws attention straight to the neckline.',
  },
  {
    id: 'item_acc_stockings',
    name: 'The Finish (Sheer Thigh-High Stockings)',
    category: 'accessories',
    assetFolder:
      'assets/character/outfit-layers/accessories/item_acc_stockings',
    tier: 'Glamour Tier',
    layering: 'slot',
    tags: ['SEXY', 'DELICATE', 'LUXURY'],
    insulation: 5,
    description:
      'Lace-top stay-ups. Invisible under trousers, unforgettable beneath a short hem.',
  },
];

/** Alias for consumers referencing the default clothing catalog explicitly */
export const DEFAULT_CLOTHING_CATALOG = CLOTHING_CATALOG;

/**
 * Direct ID -> repository asset folder lookup (under public/) for every item in the catalog.
 */
export const CLOTHING_ASSET_FOLDERS: Readonly<Record<string, string>> =
  Object.fromEntries(
    CLOTHING_CATALOG.map((item) => [item.id, `public/${item.assetFolder}`])
  );

/**
 * Default starter outfit equipped on a fresh game or migrated pre-V7 save.
 */
export const DEFAULT_EQUIPPED_OUTFIT: Readonly<
  Record<ClothingCategory, string | null>
> = {
  jackets: null,
  dresses: null,
  tops: 'item_top_tank',
  bottoms: 'item_bot_skinny',
  bras: 'item_und_top_basic',
  panties: 'item_und_bot_cheeky',
  shoes: 'item_shoes_sneakers',
  accessories: 'item_acc_heart_pendant',
};

const CLOTHING_BY_ID: Readonly<Record<string, ClothingItem>> =
  Object.fromEntries(CLOTHING_CATALOG.map((item) => [item.id, item]));

const CATEGORY_META_BY_ID: Readonly<
  Record<ClothingCategory, ClothingCategoryMeta>
> = Object.fromEntries(
  CLOTHING_CATEGORIES.map((c) => [c.id, c])
) as Record<ClothingCategory, ClothingCategoryMeta>;

export function getClothingItemById(
  id: string | null | undefined
): ClothingItem | null {
  if (!id) return null;
  return CLOTHING_BY_ID[id] ?? null;
}

export function getClothingCategoryMeta(
  category: ClothingCategory
): ClothingCategoryMeta {
  return CATEGORY_META_BY_ID[category];
}

export interface ClothingAssetPaths {
  /** Repository-relative path starting with public/ */
  repoFolderPath: string;
  /** Runtime URL to the item's asset folder */
  folderUrl: string;
  /** Runtime URL to the canonical transparent outfit overlay (layer.png) */
  defaultLayerUrl: string;
  /** Runtime URL to an optional inventory thumbnail icon (icon.png) */
  iconUrl: string;
}

/**
 * Returns the canonical per-item asset paths derived from item.assetFolder:
 *   public/assets/character/outfit-layers/<category>/<item.id>/
 */
export function getClothingAssetPaths(item: ClothingItem): ClothingAssetPaths {
  const folderUrl = assetUrl(item.assetFolder);
  return {
    repoFolderPath: `public/${item.assetFolder}`,
    folderUrl,
    defaultLayerUrl: `${folderUrl}/layer.png`,
    iconUrl: `${folderUrl}/icon.png`,
  };
}

/**
 * Returns the renderable overlay URL only when an item's layerImage is populated,
 * preventing unnecessary 404 requests while art folders are being filled in.
 */
export function getClothingLayerUrl(item: ClothingItem): string | null {
  if (!item.layerImage?.trim()) return null;
  const { folderUrl } = getClothingAssetPaths(item);
  return `${folderUrl}/${item.layerImage.trim()}`;
}

/**
 * Curated starter outfit presets available in Lily's Dressing Room.
 */
export const DEFAULT_OUTFIT_PRESETS: ReadonlyArray<OutfitPreset> = [
  {
    id: 'preset_daily_casual',
    name: 'Daily Casual',
    isDefault: true,
    equipped: {
      jackets: null,
      dresses: null,
      tops: 'item_top_tank',
      bottoms: 'item_bot_skinny',
      bras: 'item_und_top_basic',
      panties: 'item_und_bot_cheeky',
      shoes: 'item_shoes_sneakers',
      accessories: 'item_acc_heart_pendant',
    },
  },
  {
    id: 'preset_cozy_lounge',
    name: 'Cozy Lounge',
    isDefault: true,
    equipped: {
      jackets: 'item_body_hoodie',
      dresses: null,
      tops: 'item_top_graphictee',
      bottoms: 'item_bot_sweats',
      bras: 'item_und_top_bralette',
      panties: 'item_und_bot_boxers',
      shoes: 'item_shoes_slippers',
      accessories: null,
    },
  },
  {
    id: 'preset_class_work',
    name: 'Class & Work',
    isDefault: true,
    equipped: {
      jackets: null,
      dresses: null,
      tops: 'item_top_blouse',
      bottoms: 'item_bot_trousers',
      bras: 'item_und_top_basic',
      panties: 'item_und_bot_seamless',
      shoes: 'item_shoes_flats',
      accessories: 'item_acc_tote',
    },
  },
  {
    id: 'preset_night_out',
    name: 'Night Out',
    isDefault: true,
    equipped: {
      jackets: null,
      dresses: 'item_body_bodycon',
      tops: null,
      bottoms: null,
      bras: 'item_und_top_pushup',
      panties: 'item_und_bot_seamless',
      shoes: 'item_shoes_pumps',
      accessories: 'item_acc_choker',
    },
  },
];

function cloneDefaultPresets(): OutfitPreset[] {
  return DEFAULT_OUTFIT_PRESETS.map((preset) => ({
    ...preset,
    equipped: { ...preset.equipped },
  }));
}

function normalizePresets(savedPresets?: OutfitPreset[] | null): OutfitPreset[] {
  if (!Array.isArray(savedPresets) || savedPresets.length === 0) {
    return cloneDefaultPresets();
  }

  const sanitized: OutfitPreset[] = [];
  const seenIds = new Set<string>();

  for (const preset of savedPresets) {
    if (!preset || typeof preset.id !== 'string' || typeof preset.name !== 'string') {
      continue;
    }
    if (seenIds.has(preset.id)) continue;
    seenIds.add(preset.id);

    const cleanEquipped: Record<ClothingCategory, string | null> = {
      jackets: null,
      dresses: null,
      tops: null,
      bottoms: null,
      bras: null,
      panties: null,
      shoes: null,
      accessories: null,
    };

    for (const cat of CLOTHING_CATEGORIES) {
      const id = preset.equipped?.[cat.id] ?? null;
      if (id && getClothingItemById(id)) {
        cleanEquipped[cat.id] = id;
      }
    }

    sanitized.push({
      id: preset.id,
      name: preset.name.trim() || 'Saved Outfit',
      equipped: cleanEquipped,
      isDefault: Boolean(preset.isDefault),
    });
  }

  // Ensure default presets always exist if missing
  const missingDefaults = DEFAULT_OUTFIT_PRESETS.filter((d) => !seenIds.has(d.id)).map(
    (d) => ({ ...d, equipped: { ...d.equipped } })
  );

  return [...missingDefaults, ...sanitized];
}

export const INTRO_WAKEUP_OUTFIT: Readonly<Record<ClothingCategory, string | null>> = {
  jackets: null,
  dresses: null,
  tops: 'item_top_graphictee',
  bottoms: null,
  bras: null,
  panties: 'item_und_bot_boxers',
  shoes: null,
  accessories: null,
};

export function createInitialWardrobe(): WardrobeState {
  const equipped: Record<ClothingCategory, string | null> = {
    ...DEFAULT_EQUIPPED_OUTFIT,
  };

  const equippedSet = new Set(
    Object.values(equipped).filter((id): id is string => Boolean(id))
  );

  // Start with all unworn starter clothing stored in Lily's Closet (Location 1.2)
  const closetIds = CLOTHING_CATALOG.filter((item) => !item.unlockOnly)
    .map((item) => item.id)
    .filter((id) => !equippedSet.has(id));

  return {
    equipped,
    inventoryIds: [],
    closetIds,
    presets: cloneDefaultPresets(),
  };
}

export function createIntroWakeupWardrobe(): WardrobeState {
  const equipped: Record<ClothingCategory, string | null> = {
    ...INTRO_WAKEUP_OUTFIT,
  };
  const equippedSet = new Set(
    Object.values(equipped).filter((id): id is string => Boolean(id))
  );
  const closetIds = CLOTHING_CATALOG.filter((item) => !item.unlockOnly)
    .map((item) => item.id)
    .filter((id) => !equippedSet.has(id));

  return {
    equipped,
    inventoryIds: [],
    closetIds,
    presets: cloneDefaultPresets(),
  };
}

/**
 * Grants a specific clothing item (gift, purchase, or unlocked work uniform) directly
 * into Lily's carried Inventory so she can equip it anywhere immediately.
 */
export function grantWardrobeItemToInventory(
  wardrobe: WardrobeState,
  itemId: string
): WardrobeState {
  if (!getClothingItemById(itemId)) return wardrobe;
  const alreadyEquipped = Object.values(wardrobe.equipped).includes(itemId);
  if (alreadyEquipped) return wardrobe;
  return {
    ...wardrobe,
    inventoryIds: Array.from(new Set([itemId, ...wardrobe.inventoryIds])),
    closetIds: wardrobe.closetIds.filter((id) => id !== itemId),
  };
}

/**
 * Normalizes a loaded WardrobeState so saves from earlier versions or after
 * catalog updates keep every clothing item in exactly one place:
 * worn (equipped), carried (inventoryIds), or stored at home (closetIds).
 */
export function normalizeWardrobeState(
  saved?: WardrobeState | null
): WardrobeState {
  if (!saved) return createInitialWardrobe();

  const base = createInitialWardrobe();
  const equipped: Record<ClothingCategory, string | null> = {
    jackets: null,
    dresses: null,
    tops: null,
    bottoms: null,
    bras: null,
    panties: null,
    shoes: null,
    accessories: null,
  };

  let keptAnySavedItem = false;
  let hadSavedEquippedIds = false;

  for (const cat of CLOTHING_CATEGORIES) {
    const savedId = saved.equipped?.[cat.id] ?? null;
    if (savedId) {
      hadSavedEquippedIds = true;
      if (getClothingItemById(savedId)) {
        equipped[cat.id] = savedId;
        keptAnySavedItem = true;
      }
    }
  }

  // If a previous save only held obsolete pre-V7 placeholder IDs, migrate to the V7 starter outfit.
  const finalEquipped =
    hadSavedEquippedIds && !keptAnySavedItem ? { ...base.equipped } : equipped;

  const equippedSet = new Set(
    Object.values(finalEquipped).filter((id): id is string => Boolean(id))
  );

  const normalizedPresets = normalizePresets(saved.presets);

  // Pre-closet saves stored every unworn item in inventoryIds with no closetIds array.
  // Migrate those unworn items into Lily's Closet so Lily starts carrying only what she wears.
  if (!Array.isArray(saved.closetIds)) {
    const closetIds = CLOTHING_CATALOG.map((item) => item.id).filter(
      (id) => !equippedSet.has(id)
    );
    return {
      equipped: finalEquipped,
      inventoryIds: [],
      closetIds,
      presets: normalizedPresets,
    };
  }

  const validInventory = Array.from(
    new Set(
      (saved.inventoryIds ?? []).filter(
        (id) => Boolean(getClothingItemById(id)) && !equippedSet.has(id)
      )
    )
  );
  const carriedSet = new Set(validInventory);

  const validCloset = Array.from(
    new Set(
      saved.closetIds.filter(
        (id) =>
          Boolean(getClothingItemById(id)) &&
          !equippedSet.has(id) &&
          !carriedSet.has(id)
      )
    )
  );

  // Backfill any newly added non-unlockOnly catalog items into Lily's Closet
  const knownIds = new Set([...equippedSet, ...validInventory, ...validCloset]);
  const newlyAddedIds = CLOTHING_CATALOG.filter((item) => !item.unlockOnly)
    .map((item) => item.id)
    .filter((id) => !knownIds.has(id));

  return {
    equipped: finalEquipped,
    inventoryIds: validInventory,
    closetIds: Array.from(new Set([...validCloset, ...newlyAddedIds])),
    presets: normalizedPresets,
  };
}

/**
 * Equips an item onto Lily from either her carried Inventory or Lily's Closet
 * using V7 layering rules:
 * - [OVERLAY] (jackets): wears over any combination without unequipping inner pieces.
 * - [REPLACES_TOP] (e.g., Floral Sundress, Denim Overalls): replaces Tops, keeps Bottoms.
 * - [REPLACES_SET] (full-body sets): replaces both Tops and Bottoms.
 * - Displaced items return to the same container the new item came from (inventory or closet).
 */
export function equipClothingItem(
  wardrobe: WardrobeState,
  itemId: string
): WardrobeState {
  const item = getClothingItemById(itemId);
  if (!item) return wardrobe;

  const isFromCloset =
    wardrobe.closetIds.includes(itemId) && !wardrobe.inventoryIds.includes(itemId);

  const nextEquipped = { ...wardrobe.equipped };
  const displaced: string[] = [];

  const existingInSlot = nextEquipped[item.category];
  if (existingInSlot && existingInSlot !== itemId) {
    displaced.push(existingInSlot);
  }

  if (item.category === 'dresses') {
    const mode = item.layering ?? 'replaces_set';
    if (mode === 'replaces_set' || mode === 'replaces_top') {
      if (nextEquipped.tops) {
        displaced.push(nextEquipped.tops);
        nextEquipped.tops = null;
      }
    }
    if (mode === 'replaces_set') {
      if (nextEquipped.bottoms) {
        displaced.push(nextEquipped.bottoms);
        nextEquipped.bottoms = null;
      }
    }
  } else if (item.category === 'tops') {
    if (nextEquipped.dresses) {
      displaced.push(nextEquipped.dresses);
      nextEquipped.dresses = null;
    }
  } else if (item.category === 'bottoms') {
    const currentDress = getClothingItemById(nextEquipped.dresses);
    if (
      currentDress &&
      (currentDress.layering ?? 'replaces_set') === 'replaces_set'
    ) {
      displaced.push(currentDress.id);
      nextEquipped.dresses = null;
    }
  }

  nextEquipped[item.category] = itemId;

  const displacedClean = displaced.filter((id) => id !== itemId);
  const baseInventory = wardrobe.inventoryIds.filter((id) => id !== itemId);
  const baseCloset = wardrobe.closetIds.filter((id) => id !== itemId);

  return {
    ...wardrobe,
    equipped: nextEquipped,
    inventoryIds: isFromCloset
      ? baseInventory
      : Array.from(new Set([...baseInventory, ...displacedClean])),
    closetIds: isFromCloset
      ? Array.from(new Set([...displacedClean, ...baseCloset]))
      : baseCloset,
  };
}

/**
 * Removes the worn item from a clothing slot and places it into either carried
 * Inventory (default) or Lily's Closet.
 */
export function unequipClothingSlot(
  wardrobe: WardrobeState,
  category: ClothingCategory,
  destination: 'inventory' | 'closet' = 'inventory'
): WardrobeState {
  const currentId = wardrobe.equipped[category];
  if (!currentId) return wardrobe;

  return {
    ...wardrobe,
    equipped: {
      ...wardrobe.equipped,
      [category]: null,
    },
    inventoryIds:
      destination === 'inventory'
        ? Array.from(new Set([currentId, ...wardrobe.inventoryIds]))
        : wardrobe.inventoryIds.filter((id) => id !== currentId),
    closetIds:
      destination === 'closet'
        ? Array.from(new Set([currentId, ...wardrobe.closetIds]))
        : wardrobe.closetIds.filter((id) => id !== currentId),
  };
}

/**
 * Moves a clothing item from Lily's Closet into her carried Inventory.
 */
export function moveClosetItemToInventory(
  wardrobe: WardrobeState,
  itemId: string
): WardrobeState {
  if (!wardrobe.closetIds.includes(itemId)) return wardrobe;
  return {
    ...wardrobe,
    inventoryIds: Array.from(new Set([itemId, ...wardrobe.inventoryIds])),
    closetIds: wardrobe.closetIds.filter((id) => id !== itemId),
  };
}

/**
 * Moves a clothing item from carried Inventory into Lily's Closet.
 */
export function moveInventoryItemToCloset(
  wardrobe: WardrobeState,
  itemId: string
): WardrobeState {
  if (!wardrobe.inventoryIds.includes(itemId)) return wardrobe;
  return {
    ...wardrobe,
    inventoryIds: wardrobe.inventoryIds.filter((id) => id !== itemId),
    closetIds: Array.from(new Set([itemId, ...wardrobe.closetIds])),
  };
}

/**
 * Cheat Mode helper: moves all clothes currently in Lily's Closet into her carried Inventory.
 */
export function cheatAddAllClosetToInventory(
  wardrobe: WardrobeState
): WardrobeState {
  if (wardrobe.closetIds.length === 0) return wardrobe;
  return {
    ...wardrobe,
    inventoryIds: Array.from(
      new Set([...wardrobe.inventoryIds, ...wardrobe.closetIds])
    ),
    closetIds: [],
  };
}

/**
 * Cheat Mode / Closet helper: returns all carried unworn clothes in Inventory back to Lily's Closet.
 */
export function returnAllInventoryToCloset(
  wardrobe: WardrobeState
): WardrobeState {
  if (wardrobe.inventoryIds.length === 0) return wardrobe;
  return {
    ...wardrobe,
    inventoryIds: [],
    closetIds: Array.from(
      new Set([...wardrobe.inventoryIds, ...wardrobe.closetIds])
    ),
  };
}

/**
 * Applies a saved OutfitPreset in Lily's Closet: equips all owned pieces from
 * the preset and hangs any previously worn items neatly back in Lily's Closet.
 */
export function applyOutfitPreset(
  wardrobe: WardrobeState,
  preset: OutfitPreset
): WardrobeState {
  const ownedIds = new Set<string>([
    ...Object.values(wardrobe.equipped).filter((id): id is string => Boolean(id)),
    ...wardrobe.inventoryIds,
    ...wardrobe.closetIds,
  ]);

  const nextEquipped: Record<ClothingCategory, string | null> = {
    jackets: null,
    dresses: null,
    tops: null,
    bottoms: null,
    bras: null,
    panties: null,
    shoes: null,
    accessories: null,
  };

  for (const cat of CLOTHING_CATEGORIES) {
    const candidateId = preset.equipped[cat.id];
    if (candidateId && ownedIds.has(candidateId) && getClothingItemById(candidateId)) {
      nextEquipped[cat.id] = candidateId;
    }
  }

  const nextEquippedSet = new Set(
    Object.values(nextEquipped).filter((id): id is string => Boolean(id))
  );

  // Previously worn items not in the new outfit return to Lily's Closet
  const removedFromBody = Object.values(wardrobe.equipped).filter(
    (id): id is string => typeof id === 'string' && !nextEquippedSet.has(id)
  );

  const nextInventory = wardrobe.inventoryIds.filter(
    (id) => !nextEquippedSet.has(id)
  );
  const nextInventorySet = new Set(nextInventory);

  const nextCloset = Array.from(
    new Set([
      ...removedFromBody.filter((id) => !nextInventorySet.has(id)),
      ...wardrobe.closetIds.filter((id) => !nextEquippedSet.has(id)),
    ])
  );

  return {
    ...wardrobe,
    equipped: nextEquipped,
    inventoryIds: nextInventory,
    closetIds: nextCloset,
  };
}

/**
 * Saves Lily's currently worn outfit as a custom named preset.
 */
export function saveOutfitPreset(
  wardrobe: WardrobeState,
  name: string
): WardrobeState {
  const trimmed = name.trim();
  if (!trimmed) return wardrobe;

  const existingPresets = normalizePresets(wardrobe.presets);
  const newPreset: OutfitPreset = {
    id: `preset-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: trimmed,
    equipped: { ...wardrobe.equipped },
    isDefault: false,
  };

  return {
    ...wardrobe,
    presets: [...existingPresets, newPreset],
  };
}

/**
 * Deletes a user-created custom outfit preset (default presets remain protected).
 */
export function deleteOutfitPreset(
  wardrobe: WardrobeState,
  presetId: string
): WardrobeState {
  const existingPresets = normalizePresets(wardrobe.presets);
  return {
    ...wardrobe,
    presets: existingPresets.filter(
      (preset) => preset.id !== presetId || preset.isDefault
    ),
  };
}


