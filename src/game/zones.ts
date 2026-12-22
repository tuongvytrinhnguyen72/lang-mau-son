import type { ZoneId } from './types';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface RectBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

/** Exact playable compound: 25m × 22m = 550 m² */
export const COMPOUND_BOUNDS: RectBounds = {
  minX: -12.5,
  maxX: 12.5,
  minZ: -11.0,
  maxZ: 11.0,
};

export const COMPOUND_AREA_M2 =
  (COMPOUND_BOUNDS.maxX - COMPOUND_BOUNDS.minX) *
  (COMPOUND_BOUNDS.maxZ - COMPOUND_BOUNDS.minZ);

/** Non-overlapping layout footprints inside 550 m² (meters) */
export const STRUCTURES = {
  /** Main rammed-earth house: 10m × 6m */
  house: { minX: -8.0, maxX: 2.0, minZ: -9.2, maxZ: -3.2 },
  /** Adjacent wood-stove kitchen: 5m × 4m */
  kitchen: { minX: 2.0, maxX: 7.0, minZ: -8.2, maxZ: -4.2 },
  /** Front rammed-earth/cement courtyard: 10m × 7m */
  courtyard: { minX: -10.0, maxX: 0.0, minZ: -2.2, maxZ: 4.8 },
  /** Timber livestock barn: 6m × 4m */
  barn: { minX: -11.8, maxX: -5.8, minZ: 5.6, maxZ: 9.6 },
  /** Highland peach & winter cabbage garden: 12m × 8m */
  garden: { minX: 0.2, maxX: 12.2, minZ: 2.0, maxZ: 10.0 },
  /** Thermometer post inside courtyard */
  thermometerPos: { x: -0.9, y: 0.04, z: 3.1 },
  /** NPC Minh standing beside the thermometer post in the front courtyard */
  npcMinhPos: { x: -1.85, y: 0.04, z: 2.12 },
  /** Frozen water basin / wood-chopping stump inside courtyard */
  frozenBasinPos: { x: -8.3, y: 0.04, z: 1.8 },
  /** Stone gate opening facing south slope */
  gateCenter: { x: -2.2, y: 0.0, z: 11.0 },
} as const;

export interface CameraPreset {
  id: ZoneId;
  label: string;
  position: Vec3;
  target: Vec3;
}

/**
 * Camera presets carefully framed so the hero building & student sit in the
 * upper-middle 55% of the viewport, leaving the bottom strip clear for the
 * compact question card / dock.
 */
export const CAMERA_PRESETS: Record<ZoneId, CameraPreset> = {
  overview: {
    id: 'overview',
    label: 'Toàn cảnh',
    position: { x: -13.5, y: 14.5, z: 22.8 },
    target: { x: 0.4, y: 0.8, z: -0.6 },
  },
  house: {
    id: 'house',
    label: 'Nhà trình tường',
    position: { x: -5.4, y: 4.1, z: 6.4 },
    target: { x: -3.0, y: 1.1, z: -2.4 },
  },
  'npc-minh': {
    id: 'npc-minh',
    label: 'Trò chuyện với Minh',
    position: { x: -2.85, y: 2.65, z: 6.85 },
    target: { x: -2.25, y: 0.65, z: 1.65 },
  },
  kitchen: {
    id: 'kitchen',
    label: 'Khu bếp củi',
    position: { x: 10.6, y: 4.4, z: 3.4 },
    target: { x: 4.2, y: 1.0, z: -4.2 },
  },
  courtyard: {
    id: 'courtyard',
    label: 'Sân & Nhiệt kế',
    position: { x: -4.6, y: 3.5, z: 9.2 },
    target: { x: -1.8, y: 1.2, z: 2.6 },
  },
  'garden-barn': {
    id: 'garden-barn',
    label: 'Chuồng & Vườn',
    position: { x: -0.8, y: 8.6, z: 21.8 },
    target: { x: -0.8, y: 0.4, z: 6.0 },
  },
};

/** Where the student stands and which way they face (radians around Y) per zone */
export const STUDENT_ANCHORS: Record<Exclude<ZoneId, 'overview'>, { pos: Vec3; rotY: number }> = {
  house: { pos: { x: -3.2, y: 0.04, z: -0.5 }, rotY: -0.22 },
  'npc-minh': { pos: { x: -3.05, y: 0.04, z: 1.75 }, rotY: 0.92 },
  kitchen: { pos: { x: 4.2, y: 0.0, z: -2.2 }, rotY: 0.65 },
  courtyard: { pos: { x: -2.8, y: 0.04, z: 2.7 }, rotY: -0.35 },
  'garden-barn': { pos: { x: -2.2, y: 0.0, z: 6.2 }, rotY: 0.05 },
};

export function rectsOverlap(a: RectBounds, b: RectBounds): boolean {
  return a.minX < b.maxX && a.maxX > b.minX && a.minZ < b.maxZ && a.maxZ > b.minZ;
}

export function isInsideCompound(rect: RectBounds): boolean {
  return (
    rect.minX >= COMPOUND_BOUNDS.minX &&
    rect.maxX <= COMPOUND_BOUNDS.maxX &&
    rect.minZ >= COMPOUND_BOUNDS.minZ &&
    rect.maxZ <= COMPOUND_BOUNDS.maxZ
  );
}
