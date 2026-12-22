# Outfit Layer Image Assets (V7 Wardrobe)

Every wearable clothing item in `src/data/wardrobe.ts` (79 items across 8 categories) declares its own `assetFolder` path and has a matching directory under `public/assets/character/outfit-layers/<category>/<item_id>/`.

## Folder Structure

```text
public/assets/character/outfit-layers/
├── jackets/        (3 Outer Shell [OVERLAY] items)
├── dresses/        (10 Full Body [REPLACES_TOP] / [REPLACES_SET] items)
├── tops/           (13 Tops)
├── bottoms/        (15 Bottoms)
├── bras/           (11 Bras — empty slot represents "The Void / No Bra")
├── panties/        (8 Undies — empty slot represents "The Void / Commando")
├── shoes/          (11 Footwear — empty slot represents "The Raw / Bare Feet")
└── accessories/    (8 Accessories)
```

## Adding Clothing Art Later

1. Place the transparent PNG layer inside the matching item's folder, using the canonical filename:
   - `public/assets/character/outfit-layers/<category>/<item_id>/layer.png`
   - Optional inventory thumbnail: `icon.png`
   - Example: `public/assets/character/outfit-layers/tops/item_top_tank/layer.png`
2. Set `layerImage: 'layer.png'` on that item in `src/data/wardrobe.ts` so Cell 12 composites it over Lily's base portrait in layer order (`panties` → `bras` → `bottoms` → `shoes` → `tops` → `dresses` → `jackets` → `accessories`).
3. You can also place state variants (e.g., `wet.png`, `open.png`, `damaged.png`) inside the same `<item_id>/` folder as those mechanics are wired in.
