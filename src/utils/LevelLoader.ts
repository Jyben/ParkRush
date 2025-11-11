import Phaser from 'phaser';
import { SimpleGraphics } from './SimpleGraphics';
import { AssetManager } from './AssetManager';
import { GameConfig } from '../config/GameConfig';

type CardinalDirection = 'north' | 'south' | 'east' | 'west';

type ObstacleHitbox =
  | { shape: 'circle'; radius: number }
  | { shape: 'rectangle'; width: number; height: number }
  | { shape: 'polygon'; points: Array<{ x: number; y: number }> };

interface ObstacleData {
  x: number;
  y: number;
  radius?: number;
  hitbox?: ObstacleHitbox;
  sprite?: string;
  zIndex?: number;
}

interface RampData {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
  elevationStart: number;
  elevationEnd: number;
  direction: CardinalDirection;
  sprite?: string;
}

interface LevelData {
  walls: Array<{ x: number; y: number; width: number; height: number; rotation?: number; sprite?: string; zIndex?: number }>;
  obstacles: ObstacleData[];
  parking: { x: number; y: number; width: number; height: number; zIndex?: number };
  start: { x: number; y: number };
  ramps?: Array<RampData & { zIndex?: number }>;
  bridges?: Array<{ x: number; y: number; width: number; height: number; elevation: number; rotation?: number; sprite?: string; zIndex?: number }>;
  platforms?: Array<{ x: number; y: number; width: number; height: number; elevation: number; rotation?: number; sprite?: string; zIndex?: number }>;
  decorations?: Array<{ type: string; x: number; y: number; scale: number; rotation: number; sprite: string; zIndex?: number }>;
  roadTiles?: Array<{ x: number; y: number; tileKey: string; zIndex?: number }>;
  grassTiles?: Array<{ x: number; y: number; tileKey: string; zIndex?: number }>;
}

interface LoadedLevel {
  walls: MatterJS.BodyType[];
  obstacles: MatterJS.BodyType[];
  ramps: Array<{
    body: MatterJS.BodyType;
    width: number;
    height: number;
    elevationStart: number;
    elevationEnd: number;
    direction: CardinalDirection;
    length: number;
  }>;
  bridges: Array<{ body: MatterJS.BodyType; elevation: number }>;
  platforms: Array<{ body: MatterJS.BodyType; elevation: number }>;
  parkingZone: { x: number; y: number; width: number; height: number };
  startPosition: { x: number; y: number };
  decorations?: Array<{ type: string; x: number; y: number; scale: number; rotation: number; sprite: string; zIndex?: number }>;
  roadTiles?: Array<{ x: number; y: number; tileKey: string; zIndex?: number }>;
  grassTiles?: Array<{ x: number; y: number; tileKey: string; zIndex?: number }>;
}

/**
 * Utilitaire pour charger et parser les niveaux
 */
export class LevelLoader {
  private static readonly DEFAULT_OBSTACLE_RADIUS = 30;
  private static readonly MIN_OBSTACLE_RADIUS = 5;
  private static readonly MIN_OBSTACLE_SIZE = 10;
  private static readonly DEFAULT_OBSTACLE_POLYGON = [
    { x: -35, y: -30 },
    { x: 35, y: -30 },
    { x: 0, y: 40 },
  ];
  private scene: Phaser.Scene;
  private wallVisuals: Phaser.GameObjects.Image[] = [];
  private obstacleVisuals: Phaser.GameObjects.GameObject[] = [];
  private rampVisuals: Phaser.GameObjects.GameObject[] = [];
  private bridgeVisuals: Phaser.GameObjects.GameObject[] = [];
  private platformVisuals: Phaser.GameObjects.Container[] = [];

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  /**
   * Charge un niveau depuis les données JSON
   */
  loadLevel(levelData: LevelData): LoadedLevel {
    const walls: MatterJS.BodyType[] = [];
    const obstacles: MatterJS.BodyType[] = [];
    const ramps: Array<{
      body: MatterJS.BodyType;
      elevationStart: number;
      elevationEnd: number;
      direction: CardinalDirection;
      length: number;
    }> = [];
    const bridges: Array<{ body: MatterJS.BodyType; elevation: number }> = [];
    const platforms: Array<{ body: MatterJS.BodyType; elevation: number }> = [];

    // Créer les murs
    levelData.walls.forEach((wallData) => {
      const wall = this.createWall(
        wallData.x,
        wallData.y,
        wallData.width,
        wallData.height,
        wallData.rotation,
        wallData.sprite
      );
      walls.push(wall);
    });

    // Créer les obstacles (cônes)
    if (levelData.obstacles) {
      levelData.obstacles.forEach((obstacleData) => {
        const obstacle = this.createObstacle(obstacleData);
        if (obstacle) {
          obstacles.push(obstacle);
        }
      });
    }

    // Créer les rampes
    if (levelData.ramps) {
      levelData.ramps.forEach((rampData) => {
        const ramp = this.createRamp(rampData);
        ramps.push(ramp);
      });
    }

    // Créer les ponts
    if (levelData.bridges) {
      levelData.bridges.forEach((bridgeData) => {
        const bridge = this.createBridge(
          bridgeData.x,
          bridgeData.y,
          bridgeData.width,
          bridgeData.height,
          bridgeData.elevation,
          bridgeData.rotation,
          bridgeData.sprite
        );
        bridges.push(bridge);
      });
    }

    // Créer les plateformes
    if (levelData.platforms) {
      levelData.platforms.forEach((platformData) => {
        const platform = this.createPlatform(
          platformData.x,
          platformData.y,
          platformData.width,
          platformData.height,
          platformData.elevation,
          platformData.rotation,
          platformData.sprite
        );
        platforms.push(platform);
      });
    }

    return {
      walls,
      obstacles,
      ramps,
      bridges,
      platforms,
      parkingZone: levelData.parking,
      startPosition: levelData.start,
      decorations: levelData.decorations,
      roadTiles: levelData.roadTiles,
      grassTiles: levelData.grassTiles,
    };
  }

  /**
   * Crée un mur physique
   */
  private createWall(
    x: number,
    y: number,
    width: number,
    height: number,
    rotation?: number,
    sprite?: string
  ): MatterJS.BodyType {
    // Créer le corps physique statique
    const wallBody = this.scene.matter.add.rectangle(x, y, width, height, {
      isStatic: true,
      label: 'wall',
      friction: 0,
      restitution: 0.3,
      angle: rotation ? Phaser.Math.DegToRad(rotation) : 0,
    }) as MatterJS.BodyType;

    return wallBody;
  }

  private normalizeObstacleHitbox(data: ObstacleData): ObstacleHitbox {
    const fallbackRadius = Math.max(
      LevelLoader.MIN_OBSTACLE_RADIUS,
      data.radius ?? LevelLoader.DEFAULT_OBSTACLE_RADIUS
    );

    if (!data.hitbox) {
      return { shape: 'circle', radius: fallbackRadius };
    }

    switch (data.hitbox.shape) {
      case 'circle': {
        const radius = Math.max(
          LevelLoader.MIN_OBSTACLE_RADIUS,
          Number.isFinite(data.hitbox.radius) ? data.hitbox.radius : fallbackRadius
        );
        return { shape: 'circle', radius };
      }
      case 'rectangle': {
        const width = Math.max(
          LevelLoader.MIN_OBSTACLE_SIZE,
          Number.isFinite(data.hitbox.width) ? data.hitbox.width : fallbackRadius * 2
        );
        const height = Math.max(
          LevelLoader.MIN_OBSTACLE_SIZE,
          Number.isFinite(data.hitbox.height) ? data.hitbox.height : fallbackRadius * 2
        );
        return { shape: 'rectangle', width, height };
      }
      case 'polygon': {
        const points = (data.hitbox.points ?? [])
          .map(point => ({
            x: Number.isFinite(point.x) ? point.x : 0,
            y: Number.isFinite(point.y) ? point.y : 0,
          }))
          .filter(point => Number.isFinite(point.x) && Number.isFinite(point.y));

        if (points.length >= 3) {
          return { shape: 'polygon', points };
        }

        return {
          shape: 'polygon',
          points: LevelLoader.DEFAULT_OBSTACLE_POLYGON.map(point => ({ ...point })),
        };
      }
      default:
        return { shape: 'circle', radius: fallbackRadius };
    }
  }

  private createObstacleFallbackVisual(hitbox: ObstacleHitbox, x: number, y: number): void {
    const color = GameConfig.obstacle.coneColor;

    switch (hitbox.shape) {
      case 'circle': {
        const circle = this.scene.add.circle(x, y, hitbox.radius, color, 0.45);
        circle.setStrokeStyle(2, color, 0.9);
        circle.setDepth(2);
        this.obstacleVisuals.push(circle);
        break;
      }
      case 'rectangle': {
        const rect = this.scene.add.rectangle(x, y, hitbox.width, hitbox.height, color, 0.35);
        rect.setStrokeStyle(2, color, 0.9);
        rect.setDepth(2);
        this.obstacleVisuals.push(rect);
        break;
      }
      case 'polygon': {
        const flatPoints = hitbox.points.flatMap(point => [point.x, point.y]);
        const polygon = this.scene.add.polygon(x, y, flatPoints, color, 0.35);
        polygon.setStrokeStyle(2, color, 0.9);
        polygon.setDepth(2);
        this.obstacleVisuals.push(polygon);
        break;
      }
    }
  }

  /**
   * Crée un obstacle (sprite + corps physique)
   */
  private createObstacle(data: ObstacleData): MatterJS.BodyType | null {
    const { x, y } = data;
    const hitbox = this.normalizeObstacleHitbox(data);
    const assetKey = AssetManager.getConeKey(data.sprite);

    if (GameConfig.assets.useSprites && this.scene.textures.exists(assetKey)) {
      const visual = this.scene.add.image(x, y, assetKey);
      visual.setDepth(2);
      this.obstacleVisuals.push(visual);
    } else {
      this.createObstacleFallbackVisual(hitbox, x, y);
    }

    const bodyOptions: MatterJS.IBodyDefinition = {
      isStatic: true,
      label: 'wall',
      friction: 0,
      restitution: 0.5,
    };

    let body: MatterJS.BodyType | MatterJS.BodyType[] | null = null;

    switch (hitbox.shape) {
      case 'circle':
        body = this.scene.matter.add.circle(x, y, hitbox.radius, bodyOptions) as MatterJS.BodyType;
        break;
      case 'rectangle':
        body = this.scene.matter.add.rectangle(
          x,
          y,
          hitbox.width,
          hitbox.height,
          bodyOptions
        ) as MatterJS.BodyType;
        break;
      case 'polygon': {
        const vertices = hitbox.points.map(point => ({ x: point.x, y: point.y }));
        body = this.scene.matter.add.fromVertices(
          x,
          y,
          vertices,
          bodyOptions,
          true,
          0.01,
          0.01
        ) as MatterJS.BodyType | MatterJS.BodyType[];
        break;
      }
    }

    if (Array.isArray(body)) {
      return body[0] || this.scene.matter.add.circle(
        x,
        y,
        hitbox.shape === 'circle' ? hitbox.radius : LevelLoader.DEFAULT_OBSTACLE_RADIUS,
        bodyOptions
      ) as MatterJS.BodyType;
    }

    if (!body) {
      return this.scene.matter.add.circle(
        x,
        y,
        hitbox.shape === 'circle' ? hitbox.radius : LevelLoader.DEFAULT_OBSTACLE_RADIUS,
        bodyOptions
      ) as MatterJS.BodyType;
    }

    return body;
  }

  /**
   * Crée une rampe
   */
  private createRamp(ramp: RampData): {
    body: MatterJS.BodyType;
    width: number;
    height: number;
    elevationStart: number;
    elevationEnd: number;
    direction: CardinalDirection;
    length: number;
  } {
    let visual: Phaser.GameObjects.GameObject;
    const resolvedKey = ramp.sprite ? AssetManager.getAssetKey(this.scene, ramp.sprite) : null;

    if (resolvedKey) {
      const image = this.scene.add.image(ramp.x, ramp.y, resolvedKey);
      image.setDisplaySize(ramp.width, ramp.height);
      image.setAngle(ramp.rotation ?? 0);
      image.setDepth(3);
      visual = image;
    } else {
      visual = SimpleGraphics.createRamp(
        this.scene,
        ramp.x,
        ramp.y,
        ramp.width,
        ramp.height,
        ramp.elevationStart,
        ramp.elevationEnd,
        ramp.direction,
        ramp.rotation || 0
      );
    }

    this.rampVisuals.push(visual);

    // Créer le corps physique avec inclinaison
    // Pour l'instant, on utilise un rectangle simple, mais on pourrait créer un corps plus complexe
    const rampBody = this.scene.matter.add.rectangle(ramp.x, ramp.y, ramp.width, ramp.height, {
      isStatic: true,
      isSensor: true,
      label: 'ramp',
      friction: 0.1,
      restitution: 0.2,
      angle: ramp.rotation ? Phaser.Math.DegToRad(ramp.rotation) : 0,
    }) as MatterJS.BodyType;

    const length =
      ramp.direction === 'north' || ramp.direction === 'south'
        ? ramp.height
        : ramp.width;

    return {
      body: rampBody,
      width: ramp.width,
      height: ramp.height,
      elevationStart: ramp.elevationStart,
      elevationEnd: ramp.elevationEnd,
      direction: ramp.direction,
      length,
    };
  }

  /**
   * Crée un pont (élément surélevé)
   */
  private createBridge(
    x: number,
    y: number,
    width: number,
    height: number,
    elevation: number,
    rotation?: number,
    sprite?: string
  ): { body: MatterJS.BodyType; elevation: number } {
    let visual: Phaser.GameObjects.GameObject;
    const resolvedKey = sprite ? AssetManager.getAssetKey(this.scene, sprite) : null;

    if (resolvedKey) {
      const image = this.scene.add.image(x, y, resolvedKey);
      image.setDisplaySize(width, height);
      image.setAngle(rotation ?? 0);
      image.setDepth(4);
      visual = image;
    } else {
      visual = SimpleGraphics.createBridge(this.scene, x, y, width, height, elevation, rotation || 0);
    }

    this.bridgeVisuals.push(visual);

    // Créer le corps physique
    const bridgeBody = this.scene.matter.add.rectangle(x, y, width, height, {
      isStatic: true,
      label: 'bridge',
      friction: 0,
      restitution: 0.3,
      angle: rotation ? Phaser.Math.DegToRad(rotation) : 0,
    }) as MatterJS.BodyType;

    return { body: bridgeBody, elevation };
  }

  /**
   * Crée une plateforme surélevée
   */
  private createPlatform(
    x: number,
    y: number,
    width: number,
    height: number,
    elevation: number,
    rotation?: number,
    _sprite?: string
  ): { body: MatterJS.BodyType; elevation: number } {
    // Créer le visuel
    const visual = SimpleGraphics.createPlatform(this.scene, x, y, width, height, elevation, rotation || 0);
    this.platformVisuals.push(visual);

    // Créer le corps physique
    const platformBody = this.scene.matter.add.rectangle(x, y, width, height, {
      isStatic: true,
      label: 'platform',
      friction: 0.1,
      restitution: 0.2,
      angle: rotation ? Phaser.Math.DegToRad(rotation) : 0,
    }) as MatterJS.BodyType;

    return { body: platformBody, elevation };
  }

  /**
   * Nettoie les objets du niveau
   */
  clearLevel(levelObjects: LoadedLevel): void {
    levelObjects.walls.forEach((wall) => {
      this.scene.matter.world.remove(wall);
    });

    levelObjects.obstacles.forEach((obstacle) => {
      this.scene.matter.world.remove(obstacle);
    });

    levelObjects.ramps.forEach((ramp) => {
      this.scene.matter.world.remove(ramp);
    });

    levelObjects.bridges.forEach((bridge) => {
      this.scene.matter.world.remove(bridge.body);
    });

    levelObjects.platforms.forEach((platform) => {
      this.scene.matter.world.remove(platform.body);
    });

    // Nettoyer les visuels sprites
    this.wallVisuals.forEach((sprite) => sprite.destroy());
    this.wallVisuals = [];

    this.obstacleVisuals.forEach((sprite) => sprite.destroy());
    this.obstacleVisuals = [];

    this.rampVisuals.forEach((visual) => visual.destroy());
    this.rampVisuals = [];

    this.bridgeVisuals.forEach((visual) => visual.destroy());
    this.bridgeVisuals = [];

    this.platformVisuals.forEach((visual) => visual.destroy());
    this.platformVisuals = [];
  }
}

