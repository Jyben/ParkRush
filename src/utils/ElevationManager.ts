import Phaser from 'phaser';
import { GameConfig } from '../config/GameConfig';

type CardinalDirection = 'north' | 'south' | 'east' | 'west';

interface SurfaceDefinition {
  body: MatterJS.BodyType;
  elevation: number;
  originalMask: number;
}

interface RampDefinition {
  body: MatterJS.BodyType;
  width: number;
  height: number;
  elevationStart: number;
  elevationEnd: number;
  direction: CardinalDirection;
  length: number;
}

/**
 * Gestionnaire d'élévation pour simuler la hauteur en 2D
 * Gère les ponts, rampes et plateformes
 */
export class ElevationManager {
  private carElevation: number = 0;
  private targetElevation: number = 0;
  private bridges: SurfaceDefinition[] = [];
  private platforms: SurfaceDefinition[] = [];
  private ramps: RampDefinition[] = [];
  private transitionSpeed: number = 6; // vitesse d'ajustement hors rampes (px par frame)
  private activeSurface: 'ground' | 'ramp' | 'bridge' | 'platform' | null = null;

  constructor(_scene: Phaser.Scene) {
    // Scene pourrait être utilisée plus tard (fx visuels)
  }

  registerBridges(bridges: Array<{ body: MatterJS.BodyType; elevation: number }>): void {
    this.restoreSurfaceMask(this.bridges);
    this.bridges = bridges.map((bridge) => {
      const originalMask = bridge.body.collisionFilter?.mask ?? 0xFFFFFFFF;
      if (bridge.body.collisionFilter) {
        bridge.body.collisionFilter.mask = originalMask;
      }
      return {
        body: bridge.body,
        elevation: bridge.elevation,
        originalMask,
      };
    });
  }

  registerPlatforms(platforms: Array<{ body: MatterJS.BodyType; elevation: number }>): void {
    this.restoreSurfaceMask(this.platforms);
    this.platforms = platforms.map((platform) => {
      const originalMask = platform.body.collisionFilter?.mask ?? 0xFFFFFFFF;
      if (platform.body.collisionFilter) {
        platform.body.collisionFilter.mask = originalMask;
      }
      return {
        body: platform.body,
        elevation: platform.elevation,
        originalMask,
      };
    });
  }

  registerRamps(ramps: RampDefinition[]): void {
    this.ramps = ramps;
  }

  /**
   * Met à jour l'élévation de la voiture en fonction de sa position
   */
  update(carBody: MatterJS.BodyType): void {
    const rampElevation = this.computeRampElevation(carBody);

    if (rampElevation !== null) {
      this.carElevation = rampElevation;
      this.targetElevation = rampElevation;
      this.activeSurface = 'ramp';
      return;
    }

    const bridgeElevation = this.findSurfaceElevation(carBody, this.bridges);
    if (bridgeElevation !== null) {
      this.setTargetElevation(bridgeElevation, 'bridge');
      return;
    }

    const platformElevation = this.findSurfaceElevation(carBody, this.platforms);
    if (platformElevation !== null) {
      this.setTargetElevation(platformElevation, 'platform');
      return;
    }

    // Aucun élément surélevé
    this.setTargetElevation(0, 'ground');
  }

  /**
   * Vérifie si la voiture peut interagir avec un élément en fonction de l'élévation
   */
  canCollideWith(element: { body: MatterJS.BodyType; elevation?: number }): boolean {
    if (typeof element.elevation !== 'number') return true;
    return Math.abs(this.carElevation - element.elevation) < 15;
  }

  /**
   * Gère les collisions en fonction de l'élévation
   */
  handleCollisions(): void {
    this.toggleSurfaceCollisions(this.bridges);
    this.toggleSurfaceCollisions(this.platforms);
  }

  getCarElevation(): number {
    return this.carElevation;
  }

  getActiveSurface(): 'ground' | 'ramp' | 'bridge' | 'platform' | null {
    return this.activeSurface;
  }

  isAirborne(): boolean {
    return this.carElevation > 0 && this.activeSurface !== 'ground';
  }

  isAbove(elevation: number): boolean {
    return this.carElevation >= elevation;
  }

  reset(): void {
    this.restoreSurfaceMask(this.bridges);
    this.restoreSurfaceMask(this.platforms);
    this.carElevation = 0;
    this.targetElevation = 0;
    this.bridges = [];
    this.platforms = [];
    this.ramps = [];
    this.activeSurface = null;
  }

  private setTargetElevation(elevation: number, surface: typeof this.activeSurface): void {
    this.targetElevation = elevation;
    this.activeSurface = surface;

    if (Math.abs(this.carElevation - this.targetElevation) <= this.transitionSpeed) {
      this.carElevation = this.targetElevation;
      return;
    }

    if (this.carElevation < this.targetElevation) {
      this.carElevation = Math.min(this.carElevation + this.transitionSpeed, this.targetElevation);
    } else if (this.carElevation > this.targetElevation) {
      this.carElevation = Math.max(this.carElevation - this.transitionSpeed, this.targetElevation);
    }
  }

  private computeRampElevation(carBody: MatterJS.BodyType): number | null {
    for (const ramp of this.ramps) {
      const local = this.worldToLocal(ramp.body, carBody.position);
      const halfWidth = ramp.width / 2;
      const halfHeight = ramp.height / 2;

      const isVertical = ramp.direction === 'north' || ramp.direction === 'south';
      const longitudinalPadding = ramp.length; // large marge pour couvrir la transition avec le pont
      const lateralPadding = 40;

      const xLimit = halfWidth + (isVertical ? lateralPadding : longitudinalPadding);
      const yLimit = halfHeight + (isVertical ? longitudinalPadding : lateralPadding);

      const overlaps = this.isBodiesOverlapping(carBody, ramp.body);
      const withinExpandedBounds = Math.abs(local.x) <= xLimit && Math.abs(local.y) <= yLimit;

      if (!overlaps && !withinExpandedBounds) {
        if (GameConfig.debug.altitude) {
          const dx = Math.abs(carBody.position.x - ramp.body.position.x);
          const dy = Math.abs(carBody.position.y - ramp.body.position.y);

          if (dx <= xLimit * 1.2 && dy <= yLimit * 1.2) {
            console.debug(
              `[Altitude][RampMiss] id=${ramp.body.id} local=(${local.x.toFixed(1)}, ${local.y.toFixed(
                1
              )}) limits=(${xLimit.toFixed(1)}, ${yLimit.toFixed(1)})`
            );
            console.debug('  car bounds:', carBody.bounds);
            console.debug('  ramp bounds:', ramp.body.bounds);
          }
        }
        continue;
      }

      // Vérifier la proximité latérale (perpendiculaire) à la rampe
      if (isVertical) {
        if (Math.abs(local.x) > halfWidth + lateralPadding) {
          continue;
        }
      } else {
        if (Math.abs(local.y) > halfHeight + lateralPadding) {
          continue;
        }
      }

      const progress = this.computeRampProgress(ramp, local, halfWidth, halfHeight);
      if (progress === null) continue;

      const elevation =
        ramp.elevationStart + (ramp.elevationEnd - ramp.elevationStart) * Phaser.Math.Clamp(progress, 0, 1);

      if (GameConfig.debug.altitude) {
        console.debug(
          `[Altitude][RampHit] id=${ramp.body.id} progress=${progress.toFixed(2)} local=(${local.x.toFixed(
            1
          )}, ${local.y.toFixed(1)}) -> z=${elevation.toFixed(1)}`
        );
      }
      return elevation;
    }

    return null;
  }

  private computeRampProgress(
    ramp: RampDefinition,
    local: { x: number; y: number },
    halfWidth: number,
    halfHeight: number
  ): number | null {
    switch (ramp.direction) {
      case 'north':
        return (halfHeight - local.y) / (halfHeight * 2);
      case 'south':
        return (local.y + halfHeight) / (halfHeight * 2);
      case 'east':
        return (local.x + halfWidth) / (halfWidth * 2);
      case 'west':
        return (halfWidth - local.x) / (halfWidth * 2);
      default:
        return null;
    }
  }

  private findSurfaceElevation(carBody: MatterJS.BodyType, surfaces: SurfaceDefinition[]): number | null {
    for (const surface of surfaces) {
      if (this.isBodiesOverlapping(carBody, surface.body)) {
        // Se maintenir sur un pont uniquement si on est déjà proche de l'altitude
        if (this.activeSurface === 'ramp' || Math.abs(this.carElevation - surface.elevation) <= 20) {
          return surface.elevation;
        }
      }
    }
    return null;
  }

  private toggleSurfaceCollisions(surfaces: SurfaceDefinition[]): void {
    const keepDisabled =
      // Lorsque la voiture est encore sur une rampe (transition) ou déjà à la bonne hauteur,
      // on laisse les collisions désactivées pour éviter d'être expulsé du pont/plateforme.
      this.activeSurface === 'ramp' ||
      this.activeSurface === 'bridge' ||
      this.activeSurface === 'platform';

    for (const surface of surfaces) {
      if (keepDisabled) {
        this.disableCollision(surface);
        continue;
      }

      if (Math.abs(this.carElevation - surface.elevation) >= 15) {
        this.disableCollision(surface);
      } else {
        this.enableCollision(surface);
      }
    }
  }

  private disableCollision(surface: SurfaceDefinition): void {
    if (surface.body.collisionFilter) {
      surface.body.collisionFilter.mask = 0;
    }
  }

  private enableCollision(surface: SurfaceDefinition): void {
    if (surface.body.collisionFilter) {
      surface.body.collisionFilter.mask = surface.originalMask;
    }
  }

  private isBodiesOverlapping(body1: MatterJS.BodyType, body2: MatterJS.BodyType): boolean {
    const bounds1 = body1.bounds;
    const bounds2 = body2.bounds;

    return !(
      bounds1.max.x < bounds2.min.x ||
      bounds1.min.x > bounds2.max.x ||
      bounds1.max.y < bounds2.min.y ||
      bounds1.min.y > bounds2.max.y
    );
  }

  private worldToLocal(body: MatterJS.BodyType, point: MatterJS.Vector): { x: number; y: number } {
    const dx = point.x - body.position.x;
    const dy = point.y - body.position.y;
    const angle = body.angle;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    return {
      x: cos * dx + sin * dy,
      y: -sin * dx + cos * dy,
    };
  }

  private restoreSurfaceMask(surfaces: SurfaceDefinition[]): void {
    surfaces.forEach((surface) => {
      if (surface.body.collisionFilter) {
        surface.body.collisionFilter.mask = surface.originalMask;
      }
    });
  }
}

