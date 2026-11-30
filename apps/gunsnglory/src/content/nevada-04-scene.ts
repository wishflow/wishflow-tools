import type { MapDecoration } from '../game';
import { createDakotaBackgroundCollisionCodes } from './dakota-background-collision';
import map from './nevada-04.json';

const decorationByCode: Readonly<Record<number, Omit<MapDecoration, 'cell'>>> = Object.freeze({
  68: { asset: 'e_1x1_cactus_a' },
  69: { asset: 'e_1x1_rocks_a' },
  70: { asset: 'e_1x1_rocks_b' },
  71: { asset: 'e_1x1_tree' },
  72: { asset: 'b_1x1_stake' },
  73: { asset: 'e_1x1_cactus_b' },
  74: { asset: 'b_1x1_windmill' },
  76: { asset: 'e_1x1_bush' },
  77: {
    asset: 'e_1x2_bones',
    fieldBlockBounds: { left: 0, right: 0, top: -1, bottom: 0 },
  },
  113: { asset: 'b_3x2_fort', anchorOffsetY: -0.3 },
  114: { asset: 'b_2x1_tipi', anchorOffsetX: -0.5, anchorOffsetY: -0.3 },
  116: {
    asset: 'b_2x1_shack',
    anchorOffsetX: -0.5,
    fieldBlockBounds: { left: -1, right: 1, top: 0, bottom: 0 },
  },
  117: { asset: 'b_1x1_tipi_small' },
  118: { asset: 'e_1x1_tree_stump' },
  126: { asset: 'e_1x1_rocks_water' },
});

/** Builds Hoover Valley's APK-derived Nevada scenery and its source-grid collision layer. */
export function createNevada04MapScene() {
  const decorations = map.originalTileGrid.flatMap((row, y) => row.flatMap((code, x) => {
    const decoration = decorationByCode[code];
    return decoration ? [{ ...decoration, cell: { x, y } }] : [];
  }));

  return {
    ...map.map,
    decorations,
    backgroundCollisionCodes: createDakotaBackgroundCollisionCodes(map.map),
    originalTileGrid: map.originalTileGrid,
  };
}
