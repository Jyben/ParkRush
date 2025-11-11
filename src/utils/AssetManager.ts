/**
 * Gestionnaire centralisé des assets du jeu
 * Mappe les sprites du Racing Pack aux éléments du jeu
 */
const ROAD_TILE_MODULES = import.meta.glob('../../public/assets/sprites/tiles/road_asphalt*.png', {
  eager: true,
  as: 'url',
}) as Record<string, string>;

interface DynamicAsset {
  key: string;
  url: string;
}

function createRoadTileManifest(modules: Record<string, string>): DynamicAsset[] {
  return Object.entries(modules)
    .map(([path, url]) => {
      const filename = path.split('/').pop() ?? '';
      const base = filename.replace(/\.png$/i, '');
      const match = base.match(/^road_asphalt(\d+)$/);

      const key = match ? `road-asphalt-${match[1]}` : base.replace(/_/g, '-');

      if (!key) {
        console.warn(`Clé ignorée pour la tuile de route: ${path}`);
        return null;
      }

      return {
        key,
        url,
      };
    })
    .filter((entry): entry is DynamicAsset => entry !== null)
    .sort((a, b) => a.key.localeCompare(b.key, 'fr', { numeric: true }));
}

const DYNAMIC_ROAD_TILES: DynamicAsset[] = createRoadTileManifest(ROAD_TILE_MODULES);

export class AssetManager {
  /**
   * Configuration des assets à charger
   */
  static readonly ASSETS = {
    // Véhicules
    vehicles: {
      playerCar: { key: 'player-car', path: '/assets/sprites/vehicles/car_blue_1.png' },
      carBlue2: { key: 'car-blue-2', path: '/assets/sprites/vehicles/car_blue_2.png' },
      carRed1: { key: 'car-red-1', path: '/assets/sprites/vehicles/car_red_1.png' },
      carGreen1: { key: 'car-green-1', path: '/assets/sprites/vehicles/car_green_1.png' },
      carYellow1: { key: 'car-yellow-1', path: '/assets/sprites/vehicles/car_yellow_1.png' },
    },

    // Tuiles d'herbe
    grassTiles: {
      grass1: { key: 'grass-tile-1', path: '/assets/sprites/tiles/land_grass01.png' },
      grass2: { key: 'grass-tile-2', path: '/assets/sprites/tiles/land_grass02.png' },
      grass3: { key: 'grass-tile-3', path: '/assets/sprites/tiles/land_grass03.png' },
      grass4: { key: 'grass-tile-4', path: '/assets/sprites/tiles/land_grass04.png' },
      grass5: { key: 'grass-tile-5', path: '/assets/sprites/tiles/land_grass05.png' },
      grass6: { key: 'grass-tile-6', path: '/assets/sprites/tiles/land_grass06.png' },
      grass7: { key: 'grass-tile-7', path: '/assets/sprites/tiles/land_grass07.png' },
      grass8: { key: 'grass-tile-8', path: '/assets/sprites/tiles/land_grass08.png' },
      grass9: { key: 'grass-tile-9', path: '/assets/sprites/tiles/land_grass09.png' },
      grass10: { key: 'grass-tile-10', path: '/assets/sprites/tiles/land_grass10.png' },
      grass11: { key: 'grass-tile-11', path: '/assets/sprites/tiles/land_grass11.png' },
      grass12: { key: 'grass-tile-12', path: '/assets/sprites/tiles/land_grass12.png' },
      grass13: { key: 'grass-tile-13', path: '/assets/sprites/tiles/land_grass13.png' },
      grass14: { key: 'grass-tile-14', path: '/assets/sprites/tiles/land_grass14.png' },
    },

    // Objets de décoration
    decorations: {
      treeSmall: { key: 'tree-small', path: '/assets/sprites/objects/tree_small.png' },
      treeLarge: { key: 'tree-large', path: '/assets/sprites/objects/tree_large.png' },
      rock1: { key: 'rock-1', path: '/assets/sprites/objects/rock1.png' },
      rock2: { key: 'rock-2', path: '/assets/sprites/objects/rock2.png' },
      rock3: { key: 'rock-3', path: '/assets/sprites/objects/rock3.png' },
      tiresWhite: { key: 'tires-white', path: '/assets/sprites/objects/tires_white.png' },
      tiresRed: { key: 'tires-red', path: '/assets/sprites/objects/tires_red.png' },
      barrelBlue: { key: 'barrel-blue', path: '/assets/sprites/objects/barrel_blue.png' },
      barrelRed: { key: 'barrel-red', path: '/assets/sprites/objects/barrel_red.png' },
      tentBlue: { key: 'tent-blue', path: '/assets/sprites/objects/tent_blue_large.png' },
      tentRed: { key: 'tent-red', path: '/assets/sprites/objects/tent_red_large.png' },
    },

    // Obstacles
    obstacles: {
      coneStraight: { key: 'cone-straight', path: '/assets/sprites/objects/cone_straight.png' },
      coneDown: { key: 'cone-down', path: '/assets/sprites/objects/cone_down.png' },
      barrierRed: { key: 'barrier-red', path: '/assets/sprites/objects/barrier_red.png' },
      barrierWhite: { key: 'barrier-white', path: '/assets/sprites/objects/barrier_white.png' },
      barrierRedRace: { key: 'barrier-red-race', path: '/assets/sprites/objects/barrier_red_race.png' },
      barrierWhiteRace: { key: 'barrier-white-race', path: '/assets/sprites/objects/barrier_white_race.png' },
    },

    // Marquages et détails
    markings: {
      oil: { key: 'oil', path: '/assets/sprites/objects/oil.png' },
      skidmark1: { key: 'skidmark-1', path: '/assets/sprites/objects/skidmark_long_1.png' },
      skidmark2: { key: 'skidmark-2', path: '/assets/sprites/objects/skidmark_long_2.png' },
      arrowWhite: { key: 'arrow-white', path: '/assets/sprites/objects/arrow_white.png' },
      arrowYellow: { key: 'arrow-yellow', path: '/assets/sprites/objects/arrow_yellow.png' },
    },

    // Parking
    parking: {
      zone: { key: 'parking-zone', path: '/assets/sprites/parking/parking_spot.png' },
    },
  };

  /**
   * Charge tous les assets dans une scène Phaser
   */
  static loadAssets(scene: Phaser.Scene): void {
    console.log('🎨 Chargement des assets Racing Pack...');

    // Charger les catégories statiques
    const categories = ['vehicles', 'grassTiles', 'decorations', 'obstacles', 'markings', 'parking'];
    
    categories.forEach((category) => {
      const assets = (this.ASSETS as any)[category];
      if (assets) {
        Object.values(assets).forEach((asset: any) => {
          this.loadAsset(scene, asset);
        });
      }
    });

    // Charger dynamiquement les tuiles de route
    this.loadDynamicRoadTiles(scene);

    console.log(`✓ ${Object.keys(this.ASSETS.vehicles).length} véhicules`);
    console.log(`✓ ${DYNAMIC_ROAD_TILES.length} tuiles de route`);
    console.log(`✓ ${Object.keys(this.ASSETS.decorations).length} décorations`);
    console.log(`✓ ${Object.keys(this.ASSETS.obstacles).length} obstacles`);
  }

  /**
   * Charge dynamiquement toutes les tuiles de route disponibles
   */
  private static loadDynamicRoadTiles(scene: Phaser.Scene): void {
    if (DYNAMIC_ROAD_TILES.length === 0) {
      console.warn('⚠️ Aucune tuile de route dynamique détectée.');
      return;
    }

    DYNAMIC_ROAD_TILES.forEach((asset) => {
      scene.load.image(asset.key, asset.url);
    });
  }

  /**
   * Charge un asset individuel avec gestion des erreurs
   */
  private static loadAsset(
    scene: Phaser.Scene,
    asset: { key: string; path: string }
  ): void {
    scene.load.image(asset.key, asset.path);
  }

  /**
   * Vérifie si un asset est chargé, sinon retourne null
   */
  static getAssetKey(scene: Phaser.Scene, key: string): string | null {
    return scene.textures.exists(key) ? key : null;
  }

  /**
   * Crée un sprite avec fallback automatique vers graphique procédural
   */
  static createSprite(
    scene: Phaser.Scene,
    x: number,
    y: number,
    assetKey: string,
    fallbackCallback?: (scene: Phaser.Scene, x: number, y: number) => Phaser.GameObjects.GameObject
  ): Phaser.GameObjects.Image | Phaser.GameObjects.GameObject {
    // Si l'asset existe, créer le sprite
    if (scene.textures.exists(assetKey)) {
      return scene.add.image(x, y, assetKey);
    }

    // Sinon, utiliser le fallback si fourni
    if (fallbackCallback) {
      console.warn(
        `Asset "${assetKey}" non disponible, utilisation du fallback procédural.`
      );
      return fallbackCallback(scene, x, y);
    }

    // Créer un rectangle placeholder par défaut
    console.warn(
      `Asset "${assetKey}" non disponible et aucun fallback fourni. Création d'un placeholder.`
    );
    return scene.add.rectangle(x, y, 50, 50, 0xff00ff, 0.5);
  }

  /**
   * Obtient les dimensions recommandées pour chaque type d'élément
   */
  static getDimensions(type: 'car' | 'cone' | 'barrier' | 'wall' | 'parking'): {
    width: number;
    height: number;
  } {
    const dimensions = {
      car: { width: 30, height: 50 },
      cone: { width: 20, height: 25 },
      barrier: { width: 60, height: 20 },
      wall: { width: 40, height: 40 },
      parking: { width: 80, height: 100 },
    };

    return dimensions[type];
  }

  /**
   * Obtient la clé d'asset pour la voiture du joueur
   */
  static getPlayerCarKey(): string {
    return this.ASSETS.vehicles.playerCar.key;
  }

  /**
   * Obtient une clé d'asset pour un cône spécifique
   */
  static getConeKey(key?: string): string {
    return key || this.ASSETS.obstacles.coneStraight.key;
  }

  /**
   * Obtient une clé d'asset pour une barrière spécifique
   */
  static getBarrierKey(key?: string): string {
    return key || this.ASSETS.obstacles.barrierRed.key;
  }

  /**
   * Obtient une clé d'asset pour un mur spécifique
   */
  static getWallKey(key?: string): string {
    return key || this.ASSETS.obstacles.barrierRed.key;
  }

  /**
   * Obtient toutes les clés de cônes disponibles (pour l'éditeur)
   */
  static getAllConeKeys(): string[] {
    return [this.ASSETS.obstacles.coneStraight.key, this.ASSETS.obstacles.coneDown.key];
  }

  /**
   * Obtient toutes les clés de barrières disponibles (pour l'éditeur)
   */
  static getAllBarrierKeys(): string[] {
    return [
      this.ASSETS.obstacles.barrierRed.key,
      this.ASSETS.obstacles.barrierWhite.key,
      this.ASSETS.obstacles.barrierRedRace.key,
      this.ASSETS.obstacles.barrierWhiteRace.key,
    ];
  }

  /**
   * Obtient toutes les clés de décorations disponibles (pour l'éditeur)
   */
  static getAllDecorationKeys(): string[] {
    return Object.values(this.ASSETS.decorations).map((d) => d.key);
  }

  /**
   * Obtient une clé de décoration spécifique
   */
  static getDecorationKey(key: string): string {
    return key;
  }

  /**
   * Obtient la clé d'asset pour la zone de parking
   */
  static getParkingZoneKey(): string {
    return this.ASSETS.parking.zone.key;
  }

  /**
   * Obtient une clé de tuile de route spécifique
   */
  static getRoadTileKey(key?: string): string {
    if (key) {
      return key;
    }

    return DYNAMIC_ROAD_TILES[0]?.key || 'road-asphalt-01';
  }

  /**
   * Obtient une clé de tuile d'herbe spécifique
   */
  static getGrassTileKey(key?: string): string {
    return key || this.ASSETS.grassTiles.grass1.key;
  }

  /**
   * Obtient toutes les clés de tuiles de route disponibles (pour l'éditeur)
   */
  static getAllRoadTileKeys(): string[] {
    return DYNAMIC_ROAD_TILES.map((t) => t.key);
  }

  /**
   * Obtient toutes les clés de tuiles d'herbe disponibles (pour l'éditeur)
   */
  static getAllGrassTileKeys(): string[] {
    return Object.values(this.ASSETS.grassTiles).map((t) => t.key);
  }

  /**
   * Obtient toutes les clés de marquages disponibles (pour l'éditeur)
   */
  static getAllMarkingKeys(): string[] {
    return Object.values(this.ASSETS.markings).map((m) => m.key);
  }
}

