/**
 * Catalogue de tous les sprites disponibles pour l'éditeur
 */

export interface SpriteCategory {
  name: string;
  sprites: SpriteCatalogItem[];
}

export interface SpriteCatalogItem {
  key: string;
  name: string;
  path: string;
  thumbnail?: string;
}

export const SPRITE_CATALOG: SpriteCategory[] = [
  {
    name: 'Tuiles de route',
    sprites: [
      { key: 'road-asphalt-01', name: 'Route 01', path: '/editor/assets/sprites/tiles/road_asphalt01.png' },
      { key: 'road-asphalt-02', name: 'Route 02', path: '/editor/assets/sprites/tiles/road_asphalt02.png' },
      { key: 'road-asphalt-03', name: 'Route 03', path: '/editor/assets/sprites/tiles/road_asphalt03.png' },
      { key: 'road-asphalt-04', name: 'Route 04', path: '/editor/assets/sprites/tiles/road_asphalt04.png' },
      { key: 'road-asphalt-05', name: 'Route 05', path: '/editor/assets/sprites/tiles/road_asphalt05.png' },
      { key: 'road-asphalt-06', name: 'Route 06', path: '/editor/assets/sprites/tiles/road_asphalt06.png' },
      { key: 'road-asphalt-07', name: 'Route 07', path: '/editor/assets/sprites/tiles/road_asphalt07.png' },
      { key: 'road-asphalt-08', name: 'Route 08', path: '/editor/assets/sprites/tiles/road_asphalt08.png' },
      { key: 'road-asphalt-09', name: 'Route 09', path: '/editor/assets/sprites/tiles/road_asphalt09.png' },
      { key: 'road-asphalt-10', name: 'Route 10', path: '/editor/assets/sprites/tiles/road_asphalt10.png' },
      { key: 'road-asphalt-11', name: 'Route 11', path: '/editor/assets/sprites/tiles/road_asphalt11.png' },
      { key: 'road-asphalt-12', name: 'Route 12', path: '/editor/assets/sprites/tiles/road_asphalt12.png' },
      { key: 'road-asphalt-13', name: 'Route 13', path: '/editor/assets/sprites/tiles/road_asphalt13.png' },
      { key: 'road-asphalt-14', name: 'Route 14', path: '/editor/assets/sprites/tiles/road_asphalt14.png' },
      { key: 'road-asphalt-15', name: 'Route 15', path: '/editor/assets/sprites/tiles/road_asphalt15.png' },
      { key: 'road-asphalt-16', name: 'Route 16', path: '/editor/assets/sprites/tiles/road_asphalt16.png' },
      { key: 'road-asphalt-17', name: 'Route 17', path: '/editor/assets/sprites/tiles/road_asphalt17.png' },
      { key: 'road-asphalt-18', name: 'Route 18', path: '/editor/assets/sprites/tiles/road_asphalt18.png' },
      { key: 'road-asphalt-19', name: 'Route 19', path: '/editor/assets/sprites/tiles/road_asphalt19.png' },
      { key: 'road-asphalt-20', name: 'Route 20', path: '/editor/assets/sprites/tiles/road_asphalt20.png' },
      { key: 'road-asphalt-21', name: 'Route 21', path: '/editor/assets/sprites/tiles/road_asphalt21.png' },
      { key: 'road-asphalt-22', name: 'Route 22', path: '/editor/assets/sprites/tiles/road_asphalt22.png' },
      { key: 'road-asphalt-23', name: 'Route 23', path: '/editor/assets/sprites/tiles/road_asphalt23.png' },
      { key: 'road-asphalt-24', name: 'Route 24', path: '/editor/assets/sprites/tiles/road_asphalt24.png' },
      { key: 'road-asphalt-25', name: 'Route 25', path: '/editor/assets/sprites/tiles/road_asphalt25.png' },
      { key: 'road-asphalt-26', name: 'Route 26', path: '/editor/assets/sprites/tiles/road_asphalt26.png' },
      { key: 'road-asphalt-27', name: 'Route 27', path: '/editor/assets/sprites/tiles/road_asphalt27.png' },
      { key: 'road-asphalt-28', name: 'Route 28', path: '/editor/assets/sprites/tiles/road_asphalt28.png' },
      { key: 'road-asphalt-29', name: 'Route 29', path: '/editor/assets/sprites/tiles/road_asphalt29.png' },
      { key: 'road-asphalt-30', name: 'Route 30', path: '/editor/assets/sprites/tiles/road_asphalt30.png' },
      { key: 'road-asphalt-31', name: 'Route 31', path: '/editor/assets/sprites/tiles/road_asphalt31.png' },
      { key: 'road-asphalt-32', name: 'Route 32', path: '/editor/assets/sprites/tiles/road_asphalt32.png' },
      { key: 'road-asphalt-33', name: 'Route 33', path: '/editor/assets/sprites/tiles/road_asphalt33.png' },
      { key: 'road-asphalt-34', name: 'Route 34', path: '/editor/assets/sprites/tiles/road_asphalt34.png' },
      { key: 'road-asphalt-35', name: 'Route 35', path: '/editor/assets/sprites/tiles/road_asphalt35.png' },
      { key: 'road-asphalt-36', name: 'Route 36', path: '/editor/assets/sprites/tiles/road_asphalt36.png' },
      { key: 'road-asphalt-37', name: 'Route 37', path: '/editor/assets/sprites/tiles/road_asphalt37.png' },
      { key: 'road-asphalt-38', name: 'Route 38', path: '/editor/assets/sprites/tiles/road_asphalt38.png' },
      { key: 'road-asphalt-39', name: 'Route 39', path: '/editor/assets/sprites/tiles/road_asphalt39.png' },
      { key: 'road-asphalt-40', name: 'Route 40', path: '/editor/assets/sprites/tiles/road_asphalt40.png' },
      { key: 'road-asphalt-41', name: 'Route 41', path: '/editor/assets/sprites/tiles/road_asphalt41.png' },
      { key: 'road-asphalt-42', name: 'Route 42', path: '/editor/assets/sprites/tiles/road_asphalt42.png' },
      { key: 'road-asphalt-43', name: 'Route 43', path: '/editor/assets/sprites/tiles/road_asphalt43.png' },
      { key: 'road-asphalt-44', name: 'Route 44', path: '/editor/assets/sprites/tiles/road_asphalt44.png' },
      { key: 'road-asphalt-45', name: 'Route 45', path: '/editor/assets/sprites/tiles/road_asphalt45.png' },
      { key: 'road-asphalt-46', name: 'Route 46', path: '/editor/assets/sprites/tiles/road_asphalt46.png' },
      { key: 'road-asphalt-47', name: 'Route 47', path: '/editor/assets/sprites/tiles/road_asphalt47.png' },
      { key: 'road-asphalt-48', name: 'Route 48', path: '/editor/assets/sprites/tiles/road_asphalt48.png' },
      { key: 'road-asphalt-49', name: 'Route 49', path: '/editor/assets/sprites/tiles/road_asphalt49.png' },
      { key: 'road-asphalt-50', name: 'Route 50', path: '/editor/assets/sprites/tiles/road_asphalt50.png' },
      { key: 'road-asphalt-51', name: 'Route 51', path: '/editor/assets/sprites/tiles/road_asphalt51.png' },
      { key: 'road-asphalt-52', name: 'Route 52', path: '/editor/assets/sprites/tiles/road_asphalt52.png' },
      { key: 'road-asphalt-53', name: 'Route 53', path: '/editor/assets/sprites/tiles/road_asphalt53.png' },
      { key: 'road-asphalt-54', name: 'Route 54', path: '/editor/assets/sprites/tiles/road_asphalt54.png' },
      { key: 'road-asphalt-55', name: 'Route 55', path: '/editor/assets/sprites/tiles/road_asphalt55.png' },
      { key: 'road-asphalt-56', name: 'Route 56', path: '/editor/assets/sprites/tiles/road_asphalt56.png' },
      { key: 'road-asphalt-57', name: 'Route 57', path: '/editor/assets/sprites/tiles/road_asphalt57.png' },
      { key: 'road-asphalt-58', name: 'Route 58', path: '/editor/assets/sprites/tiles/road_asphalt58.png' },
      { key: 'road-asphalt-59', name: 'Route 59', path: '/editor/assets/sprites/tiles/road_asphalt59.png' },
      { key: 'road-asphalt-60', name: 'Route 60', path: '/editor/assets/sprites/tiles/road_asphalt60.png' },
      { key: 'road-asphalt-61', name: 'Route 61', path: '/editor/assets/sprites/tiles/road_asphalt61.png' },
      { key: 'road-asphalt-62', name: 'Route 62', path: '/editor/assets/sprites/tiles/road_asphalt62.png' },
      { key: 'road-asphalt-63', name: 'Route 63', path: '/editor/assets/sprites/tiles/road_asphalt63.png' },
      { key: 'road-asphalt-64', name: 'Route 64', path: '/editor/assets/sprites/tiles/road_asphalt64.png' },
      { key: 'road-asphalt-65', name: 'Route 65', path: '/editor/assets/sprites/tiles/road_asphalt65.png' },
      { key: 'road-asphalt-66', name: 'Route 66', path: '/editor/assets/sprites/tiles/road_asphalt66.png' },
      { key: 'road-asphalt-67', name: 'Route 67', path: '/editor/assets/sprites/tiles/road_asphalt67.png' },
      { key: 'road-asphalt-68', name: 'Route 68', path: '/editor/assets/sprites/tiles/road_asphalt68.png' },
      { key: 'road-asphalt-69', name: 'Route 69', path: '/editor/assets/sprites/tiles/road_asphalt69.png' },
      { key: 'road-asphalt-70', name: 'Route 70', path: '/editor/assets/sprites/tiles/road_asphalt70.png' },
      { key: 'road-asphalt-71', name: 'Route 71', path: '/editor/assets/sprites/tiles/road_asphalt71.png' },
      { key: 'road-asphalt-72', name: 'Route 72', path: '/editor/assets/sprites/tiles/road_asphalt72.png' },
      { key: 'road-asphalt-73', name: 'Route 73', path: '/editor/assets/sprites/tiles/road_asphalt73.png' },
      { key: 'road-asphalt-74', name: 'Route 74', path: '/editor/assets/sprites/tiles/road_asphalt74.png' },
      { key: 'road-asphalt-75', name: 'Route 75', path: '/editor/assets/sprites/tiles/road_asphalt75.png' },
      { key: 'road-asphalt-76', name: 'Route 76', path: '/editor/assets/sprites/tiles/road_asphalt76.png' },
      { key: 'road-asphalt-77', name: 'Route 77', path: '/editor/assets/sprites/tiles/road_asphalt77.png' },
      { key: 'road-asphalt-78', name: 'Route 78', path: '/editor/assets/sprites/tiles/road_asphalt78.png' },
      { key: 'road-asphalt-79', name: 'Route 79', path: '/editor/assets/sprites/tiles/road_asphalt79.png' },
      { key: 'road-asphalt-80', name: 'Route 80', path: '/editor/assets/sprites/tiles/road_asphalt80.png' },
      { key: 'road-asphalt-81', name: 'Route 81', path: '/editor/assets/sprites/tiles/road_asphalt81.png' },
      { key: 'road-asphalt-82', name: 'Route 82', path: '/editor/assets/sprites/tiles/road_asphalt82.png' },
      { key: 'road-asphalt-83', name: 'Route 83', path: '/editor/assets/sprites/tiles/road_asphalt83.png' },
      { key: 'road-asphalt-84', name: 'Route 84', path: '/editor/assets/sprites/tiles/road_asphalt84.png' },
      { key: 'road-asphalt-85', name: 'Route 85', path: '/editor/assets/sprites/tiles/road_asphalt85.png' },
      { key: 'road-asphalt-86', name: 'Route 86', path: '/editor/assets/sprites/tiles/road_asphalt86.png' },
      { key: 'road-asphalt-87', name: 'Route 87', path: '/editor/assets/sprites/tiles/road_asphalt87.png' },
      { key: 'road-asphalt-88', name: 'Route 88', path: '/editor/assets/sprites/tiles/road_asphalt88.png' },
      { key: 'road-asphalt-89', name: 'Route 89', path: '/editor/assets/sprites/tiles/road_asphalt89.png' },
      { key: 'road-asphalt-90', name: 'Route 90', path: '/editor/assets/sprites/tiles/road_asphalt90.png' },
      { key: 'ramp-left', name: 'Rampe gauche', path: '/editor/assets/sprites/tiles/ramp_left.png' },
      { key: 'ramp-right', name: 'Rampe droite', path: '/editor/assets/sprites/tiles/ramp_right.png' },
    ],
  },
  {
    name: 'Tuiles d\'herbe',
    sprites: [
      { key: 'grass-tile-1', name: 'Herbe 1', path: '/editor/assets/sprites/tiles/land_grass01.png' },
      { key: 'grass-tile-2', name: 'Herbe 2', path: '/editor/assets/sprites/tiles/land_grass02.png' },
      { key: 'grass-tile-3', name: 'Herbe 3', path: '/editor/assets/sprites/tiles/land_grass03.png' },
      { key: 'grass-tile-4', name: 'Herbe 4', path: '/editor/assets/sprites/tiles/land_grass04.png' },
      { key: 'grass-tile-5', name: 'Herbe 5', path: '/editor/assets/sprites/tiles/land_grass05.png' },
      { key: 'grass-tile-6', name: 'Herbe 6', path: '/editor/assets/sprites/tiles/land_grass06.png' },
      { key: 'grass-tile-7', name: 'Herbe 7', path: '/editor/assets/sprites/tiles/land_grass07.png' },
      { key: 'grass-tile-8', name: 'Herbe 8', path: '/editor/assets/sprites/tiles/land_grass08.png' },
      { key: 'grass-tile-9', name: 'Herbe 9', path: '/editor/assets/sprites/tiles/land_grass09.png' },
      { key: 'grass-tile-10', name: 'Herbe 10', path: '/editor/assets/sprites/tiles/land_grass10.png' },
      { key: 'grass-tile-11', name: 'Herbe 11', path: '/editor/assets/sprites/tiles/land_grass11.png' },
      { key: 'grass-tile-12', name: 'Herbe 12', path: '/editor/assets/sprites/tiles/land_grass12.png' },
      { key: 'grass-tile-13', name: 'Herbe 13', path: '/editor/assets/sprites/tiles/land_grass13.png' },
      { key: 'grass-tile-14', name: 'Herbe 14', path: '/editor/assets/sprites/tiles/land_grass14.png' },
    ],
  },
  {
    name: 'Décorations - Arbres',
    sprites: [
      { key: 'tree-small', name: 'Petit arbre', path: '/editor/assets/sprites/objects/tree_small.png' },
      { key: 'tree-large', name: 'Grand arbre', path: '/editor/assets/sprites/objects/tree_large.png' },
    ],
  },
  {
    name: 'Décorations - Rochers',
    sprites: [
      { key: 'rock-1', name: 'Rocher 1', path: '/editor/assets/sprites/objects/rock1.png' },
      { key: 'rock-2', name: 'Rocher 2', path: '/editor/assets/sprites/objects/rock2.png' },
      { key: 'rock-3', name: 'Rocher 3', path: '/editor/assets/sprites/objects/rock3.png' },
    ],
  },
  {
    name: 'Décorations - Pneus',
    sprites: [
      { key: 'tires-white', name: 'Pneus blancs', path: '/editor/assets/sprites/objects/tires_white.png' },
      { key: 'tires-white-alt', name: 'Pneus blancs (alt)', path: '/editor/assets/sprites/objects/tires_white_alt.png' },
      { key: 'tires-red', name: 'Pneus rouges', path: '/editor/assets/sprites/objects/tires_red.png' },
      { key: 'tires-red-alt', name: 'Pneus rouges (alt)', path: '/editor/assets/sprites/objects/tires_red_alt.png' },
    ],
  },
  {
    name: 'Décorations - Barils',
    sprites: [
      { key: 'barrel-blue', name: 'Baril bleu', path: '/editor/assets/sprites/objects/barrel_blue.png' },
      { key: 'barrel-blue-down', name: 'Baril bleu (renversé)', path: '/editor/assets/sprites/objects/barrel_blue_down.png' },
      { key: 'barrel-red', name: 'Baril rouge', path: '/editor/assets/sprites/objects/barrel_red.png' },
      { key: 'barrel-red-down', name: 'Baril rouge (renversé)', path: '/editor/assets/sprites/objects/barrel_red_down.png' },
    ],
  },
  {
    name: 'Décorations - Tentes',
    sprites: [
      { key: 'tent-blue', name: 'Tente bleue', path: '/editor/assets/sprites/objects/tent_blue_large.png' },
      { key: 'tent-red', name: 'Tente rouge', path: '/editor/assets/sprites/objects/tent_red_large.png' },
    ],
  },
  {
    name: 'Obstacles - Cônes',
    sprites: [
      { key: 'cone-straight', name: 'Cône droit', path: '/editor/assets/sprites/objects/cone_straight.png' },
      { key: 'cone-down', name: 'Cône renversé', path: '/editor/assets/sprites/objects/cone_down.png' },
    ],
  },
  {
    name: 'Obstacles - Barrières',
    sprites: [
      { key: 'barrier-red', name: 'Barrière rouge', path: '/editor/assets/sprites/objects/barrier_red.png' },
      { key: 'barrier-white', name: 'Barrière blanche', path: '/editor/assets/sprites/objects/barrier_white.png' },
      { key: 'barrier-red-race', name: 'Barrière course rouge', path: '/editor/assets/sprites/objects/barrier_red_race.png' },
      { key: 'barrier-white-race', name: 'Barrière course blanche', path: '/editor/assets/sprites/objects/barrier_white_race.png' },
    ],
  },
  {
    name: 'Marquages',
    sprites: [
      { key: 'oil', name: 'Tache d\'huile', path: '/editor/assets/sprites/objects/oil.png' },
      { key: 'skidmark-1', name: 'Trace de pneu 1', path: '/editor/assets/sprites/objects/skidmark_long_1.png' },
      { key: 'skidmark-2', name: 'Trace de pneu 2', path: '/editor/assets/sprites/objects/skidmark_long_2.png' },
      { key: 'skidmark-short-1', name: 'Trace courte 1', path: '/editor/assets/sprites/objects/skidmark_short_1.png' },
      { key: 'arrow-white', name: 'Flèche blanche', path: '/editor/assets/sprites/objects/arrow_white.png' },
      { key: 'arrow-yellow', name: 'Flèche jaune', path: '/editor/assets/sprites/objects/arrow_yellow.png' },
    ],
  },
  {
    name: 'Véhicules',
    sprites: [
      { key: 'car-blue-1', name: 'Voiture bleue 1', path: '/editor/assets/sprites/vehicles/car_blue_1.png' },
      { key: 'car-blue-2', name: 'Voiture bleue 2', path: '/editor/assets/sprites/vehicles/car_blue_2.png' },
      { key: 'car-red-1', name: 'Voiture rouge 1', path: '/editor/assets/sprites/vehicles/car_red_1.png' },
      { key: 'car-red-2', name: 'Voiture rouge 2', path: '/editor/assets/sprites/vehicles/car_red_2.png' },
      { key: 'car-green-1', name: 'Voiture verte 1', path: '/editor/assets/sprites/vehicles/car_green_1.png' },
      { key: 'car-green-2', name: 'Voiture verte 2', path: '/editor/assets/sprites/vehicles/car_green_2.png' },
      { key: 'car-yellow-1', name: 'Voiture jaune 1', path: '/editor/assets/sprites/vehicles/car_yellow_1.png' },
      { key: 'car-yellow-2', name: 'Voiture jaune 2', path: '/editor/assets/sprites/vehicles/car_yellow_2.png' },
      { key: 'car-black-1', name: 'Voiture noire 1', path: '/editor/assets/sprites/vehicles/car_black_1.png' },
    ],
  },
];

/**
 * Obtient un sprite par sa clé
 */
export function getSpriteByKey(key: string): SpriteCatalogItem | undefined {
  for (const category of SPRITE_CATALOG) {
    const sprite = category.sprites.find((s) => s.key === key);
    if (sprite) return sprite;
  }
  return undefined;
}

/**
 * Obtient une catégorie de sprites pour un type d'outil
 */
export function getSpritesForTool(tool: string): SpriteCatalogItem[] {
  switch (tool) {
    case 'roadTile':
      return SPRITE_CATALOG.find((c) => c.name === 'Tuiles de route')?.sprites || [];
    case 'grassTile':
      return SPRITE_CATALOG.find((c) => c.name === 'Tuiles d\'herbe')?.sprites || [];
    case 'decoration':
      return SPRITE_CATALOG.filter((c) => c.name.startsWith('Décorations')).flatMap((c) => c.sprites);
    case 'obstacle':
      return SPRITE_CATALOG.filter((c) => c.name.startsWith('Obstacles')).flatMap((c) => c.sprites);
    case 'wall':
      return SPRITE_CATALOG.find((c) => c.name === 'Obstacles - Barrières')?.sprites || [];
    default:
      return [];
  }
}

