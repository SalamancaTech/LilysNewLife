import type { ClothingCategory, ClothingItem, WardrobeState } from '../types/game';
import { assetUrl } from '../utils/assetUrl';

export interface ClothingCategoryMeta {
  id: ClothingCategory;
  label: string;
  pluralLabel: string;
  folderUrl: string;
  /** Visual z-index order when rendering layered outfit PNGs over Lily's portrait */
  layerOrder: number;
}

export const CLOTHING_CATEGORIES: ReadonlyArray<ClothingCategoryMeta> = [
  {
    id: 'jackets',
    label: 'Jacket',
    pluralLabel: 'Jackets',
    folderUrl: assetUrl('assets/character/outfit-layers/jackets'),
    layerOrder: 60,
  },
  {
    id: 'dresses',
    label: 'Dress',
    pluralLabel: 'Dresses',
    folderUrl: assetUrl('assets/character/outfit-layers/dresses'),
    layerOrder: 50,
  },
  {
    id: 'tops',
    label: 'Top',
    pluralLabel: 'Tops',
    folderUrl: assetUrl('assets/character/outfit-layers/tops'),
    layerOrder: 40,
  },
  {
    id: 'bottoms',
    label: 'Bottoms',
    pluralLabel: 'Bottoms',
    folderUrl: assetUrl('assets/character/outfit-layers/bottoms'),
    layerOrder: 30,
  },
  {
    id: 'bras',
    label: 'Bra',
    pluralLabel: 'Bras',
    folderUrl: assetUrl('assets/character/outfit-layers/bras'),
    layerOrder: 20,
  },
  {
    id: 'panties',
    label: 'Panties',
    pluralLabel: 'Panties',
    folderUrl: assetUrl('assets/character/outfit-layers/panties'),
    layerOrder: 10,
  },
  {
    id: 'shoes',
    label: 'Shoes',
    pluralLabel: 'Shoes',
    folderUrl: assetUrl('assets/character/outfit-layers/shoes'),
    layerOrder: 35,
  },
  {
    id: 'accessories',
    label: 'Accessory',
    pluralLabel: 'Accessories',
    folderUrl: assetUrl('assets/character/outfit-layers/accessories'),
    layerOrder: 70,
  },
];

/**
 * Starter scaffolding catalog covering all 8 outfit layer categories.
 * Ready to be expanded or replaced with the full clothing list.
 */
export const CLOTHING_CATALOG: ReadonlyArray<ClothingItem> = [
  // Tops
  {
    id: 'top-ribbed-tank',
    name: 'Soft Ribbed Tank Top',
    category: 'tops',
    description: 'Fitted pastel cotton tank for casual everyday wear.',
  },
  {
    id: 'top-cropped-tee',
    name: 'Cropped Graphic Tee',
    category: 'tops',
    description: 'Relaxed-fit cropped t-shirt.',
  },

  // Bottoms
  {
    id: 'bottom-denim-skirt',
    name: 'High-Waist Denim Skirt',
    category: 'bottoms',
    description: 'Classic A-line light-wash denim mini skirt.',
  },
  {
    id: 'bottom-leggings',
    name: 'Stretch Lounge Leggings',
    category: 'bottoms',
    description: 'Soft high-rise black leggings.',
  },

  // Dresses
  {
    id: 'dress-floral-sun',
    name: 'Floral Sundress',
    category: 'dresses',
    description: 'Breezy knee-length patterned sundress.',
  },
  {
    id: 'dress-knit-midi',
    name: 'Black Knit Midi Dress',
    category: 'dresses',
    description: 'Sleek fitted ribbed dress.',
  },

  // Jackets
  {
    id: 'jacket-denim-crop',
    name: 'Cropped Denim Jacket',
    category: 'jackets',
    description: 'Lightweight denim layer for cool mornings.',
  },
  {
    id: 'jacket-zip-hoodie',
    name: 'Oversized Zip Hoodie',
    category: 'jackets',
    description: 'Cozy fleece zip-up hoodie.',
  },

  // Bras
  {
    id: 'bra-cotton-bralette',
    name: 'Cotton Bralette',
    category: 'bras',
    description: 'Comfortable everyday seamless bralette.',
  },
  {
    id: 'bra-lace-pushup',
    name: 'Lace Underwire Bra',
    category: 'bras',
    description: 'Scalloped floral lace bra.',
  },

  // Panties
  {
    id: 'panties-cotton-bikini',
    name: 'Cotton Bikini Panties',
    category: 'panties',
    description: 'Soft breathable everyday bikini cut.',
  },
  {
    id: 'panties-satin-hipster',
    name: 'Satin Hipster Panties',
    category: 'panties',
    description: 'Smooth satin-finish hipster cut.',
  },

  // Shoes
  {
    id: 'shoes-canvas-sneakers',
    name: 'White Canvas Sneakers',
    category: 'shoes',
    description: 'Low-top everyday sneakers.',
  },
  {
    id: 'shoes-block-heels',
    name: 'Strappy Block Heels',
    category: 'shoes',
    description: 'Ankle-strap heels for dressier outfits.',
  },

  // Accessories
  {
    id: 'acc-heart-pendant',
    name: 'Silver Heart Pendant',
    category: 'accessories',
    description: 'Delicate silver chain necklace.',
  },
  {
    id: 'acc-sunglasses',
    name: 'Tortoiseshell Sunglasses',
    category: 'accessories',
    description: 'Retro cat-eye sunglasses.',
  },
];

const CLOTHING_BY_ID: Readonly<Record<string, ClothingItem>> = Object.fromEntries(
  CLOTHING_CATALOG.map((item) => [item.id, item])
);

const CATEGORY_META_BY_ID: Readonly<Record<ClothingCategory, ClothingCategoryMeta>> =
  Object.fromEntries(CLOTHING_CATEGORIES.map((c) => [c.id, c])) as Record<
    ClothingCategory,
    ClothingCategoryMeta
  >;

export function getClothingItemById(id: string | null | undefined): ClothingItem | null {
  if (!id) return null;
  return CLOTHING_BY_ID[id] ?? null;
}

export function getClothingCategoryMeta(category: ClothingCategory): ClothingCategoryMeta {
  return CATEGORY_META_BY_ID[category];
}

export function getClothingLayerUrl(item: ClothingItem): string | null {
  if (!item.layerImage?.trim()) return null;
  const meta = getClothingCategoryMeta(item.category);
  return `${meta.folderUrl}/${item.layerImage.trim()}`;
}

export function createInitialWardrobe(): WardrobeState {
  const equipped: Record<ClothingCategory, string | null> = {
    jackets: null,
    dresses: null,
    tops: 'top-ribbed-tank',
    bottoms: 'bottom-denim-skirt',
    bras: 'bra-cotton-bralette',
    panties: 'panties-cotton-bikini',
    shoes: 'shoes-canvas-sneakers',
    accessories: 'acc-heart-pendant',
  };

  const equippedSet = new Set(
    Object.values(equipped).filter((id): id is string => Boolean(id))
  );

  const inventoryIds = CLOTHING_CATALOG.map((item) => item.id).filter(
    (id) => !equippedSet.has(id)
  );

  return { equipped, inventoryIds };
}

/**
 * Normalizes a loaded WardrobeState so saves from earlier versions or after
 * catalog updates always include all 8 slots cleanly.
 */
export function normalizeWardrobeState(saved?: WardrobeState | null): WardrobeState {
  if (!saved) return createInitialWardrobe();
  const base = createInitialWardrobe();
  const equipped: Record<ClothingCategory, string | null> = {
    ...base.equipped,
    ...saved.equipped,
  };
  for (const cat of CLOTHING_CATEGORIES) {
    const id = equipped[cat.id];
    if (id && !getClothingItemById(id)) {
      equipped[cat.id] = null;
    }
  }
  const equippedSet = new Set(
    Object.values(equipped).filter((id): id is string => Boolean(id))
  );
  const validInventory = (saved.inventoryIds ?? []).filter(
    (id) => Boolean(getClothingItemById(id)) && !equippedSet.has(id)
  );
  return {
    equipped,
    inventoryIds: Array.from(new Set(validInventory)),
  };
}

/**
 * Equips an item from inventory onto Lily.
 * - Swaps any item currently in that slot back into inventory.
 * - Handles Dress <-> Top/Bottoms mutual exclusion automatically.
 */
export function equipClothingItem(
  wardrobe: WardrobeState,
  itemId: string
): WardrobeState {
  const item = getClothingItemById(itemId);
  if (!item) return wardrobe;

  const nextEquipped = { ...wardrobe.equipped };
  const returnedToInventory: string[] = [];

  // Return currently worn item in the target slot
  const existingInSlot = nextEquipped[item.category];
  if (existingInSlot && existingInSlot !== itemId) {
    returnedToInventory.push(existingInSlot);
  }

  // Mutual exclusion: Dress replaces Top & Bottoms, and vice versa
  if (item.category === 'dresses') {
    if (nextEquipped.tops) {
      returnedToInventory.push(nextEquipped.tops);
      nextEquipped.tops = null;
    }
    if (nextEquipped.bottoms) {
      returnedToInventory.push(nextEquipped.bottoms);
      nextEquipped.bottoms = null;
    }
  } else if (item.category === 'tops' || item.category === 'bottoms') {
    if (nextEquipped.dresses) {
      returnedToInventory.push(nextEquipped.dresses);
      nextEquipped.dresses = null;
    }
  }

  nextEquipped[item.category] = itemId;

  const nextInventory = [
    ...wardrobe.inventoryIds.filter((id) => id !== itemId),
    ...returnedToInventory.filter((id) => id !== itemId),
  ];

  return {
    equipped: nextEquipped,
    inventoryIds: Array.from(new Set(nextInventory)),
  };
}

/**
 * Removes the worn item from a clothing slot and stores it in inventory.
 */
export function unequipClothingSlot(
  wardrobe: WardrobeState,
  category: ClothingCategory
): WardrobeState {
  const currentId = wardrobe.equipped[category];
  if (!currentId) return wardrobe;

  return {
    equipped: {
      ...wardrobe.equipped,
      [category]: null,
    },
    inventoryIds: Array.from(new Set([currentId, ...wardrobe.inventoryIds])),
  };
}
