import Phaser from 'phaser';
import { GameConfig } from '../config/GameConfig';
import { SimpleGraphics } from '../utils/SimpleGraphics';
import { AssetManager } from '../utils/AssetManager';

/**
 * Classe représentant la voiture du joueur
 */
export class Car {
  private scene: Phaser.Scene;
  private sprite: Phaser.GameObjects.Image;
  private body: MatterJS.BodyType;
  private shadow: Phaser.GameObjects.Ellipse;
  private elevation: number = 0;
  private cameraTarget: Phaser.GameObjects.Zone;
  private baseSpriteScaleX: number;
  private baseSpriteScaleY: number;
  private baseShadowScaleX: number;
  private baseShadowScaleY: number;
  private turningLeft: boolean = false;
  private turningRight: boolean = false;
  private braking: boolean = false;
  private speedLines: Phaser.GameObjects.Graphics;
  private brakeLight?: Phaser.GameObjects.Rectangle;
  private isUsingSprite: boolean = false;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.scene = scene;

    // Tenter de charger le sprite ou utiliser le fallback procédural
    const carAssetKey = AssetManager.getPlayerCarKey();
    
    if (GameConfig.assets.useSprites && scene.textures.exists(carAssetKey)) {
      // Utiliser le sprite du Racing Pack
      this.sprite = scene.add.image(x, y, carAssetKey);
      this.sprite.setScale(GameConfig.car.spriteScale);
      this.isUsingSprite = true;
      this.baseSpriteScaleX = this.sprite.scaleX;
      this.baseSpriteScaleY = this.sprite.scaleY;
      console.log('✓ Voiture chargée avec sprite Racing Pack');
    } else {
      // Fallback : créer la texture procédurale
      if (GameConfig.assets.fallbackToProcedural) {
        const carKey = SimpleGraphics.createSimpleCar(scene, GameConfig.car.width, GameConfig.car.height);
        this.sprite = scene.add.image(x, y, carKey);
        this.sprite.setDisplaySize(GameConfig.car.width, GameConfig.car.height);
        this.isUsingSprite = false;
        this.baseSpriteScaleX = this.sprite.scaleX;
        this.baseSpriteScaleY = this.sprite.scaleY;
        console.log('→ Voiture rendue avec graphique procédural (fallback)');
      } else {
        // Créer un placeholder simple
        this.sprite = scene.add.rectangle(x, y, GameConfig.car.width, GameConfig.car.height, 0x26C6DA) as any;
        this.baseSpriteScaleX = 1;
        this.baseSpriteScaleY = 1;
        console.warn('⚠️ Sprite de voiture non disponible et fallback désactivé');
      }
    }

    // Ombre sous la carrosserie (lumière haut-gauche => ombre bas-droite)
    this.shadow = scene.add.ellipse(x + 8, y + 10, GameConfig.car.width * 0.9, GameConfig.car.height * 0.35, 0x000000, 0.2);
    this.shadow.setDepth((this.sprite.depth || 0) - 1);
    this.baseShadowScaleX = this.shadow.scaleX;
    this.baseShadowScaleY = this.shadow.scaleY;

    // Créer le corps physique avec Matter.js
    this.body = scene.matter.add.rectangle(
      x,
      y,
      GameConfig.car.width,
      GameConfig.car.height,
      {
        label: 'car',
        friction: 0.1,        // Friction au sol minimale
        frictionAir: 0,       // Désactiver (on gère manuellement)
        restitution: 0.1,     // Rebond minimal
      }
    ) as MatterJS.BodyType;

    // Lier le sprite au corps physique
    this.sprite.setData('body', this.body);

    this.cameraTarget = scene.add.zone(x, y, 10, 10);
    this.cameraTarget.setData('type', 'camera-target');
    this.cameraTarget.setVisible(false);

    // Créer les feux de freinage
    this.brakeLight = scene.add.rectangle(
      x,
      y + GameConfig.car.height / 2 - 5,
      GameConfig.car.width - 10,
      5,
      0xFF5252,
      0
    );

    // Créer les lignes de vitesse
    this.speedLines = scene.add.graphics();

    // Créer l'effet de traînée de poussière
    this.createDustTrail();
  }

  private createDustTrail(): void {
    // Système de particules simplifié - à améliorer plus tard
    // Pour le moment, on utilise juste les lignes de vitesse
    // qui sont plus légères et suffisantes pour l'effet visuel
  }

  update(): void {
    // Synchroniser le sprite avec le corps physique
    const altitudeOffset = this.elevation;
    const visualLift = altitudeOffset * GameConfig.car.altitude.visualLiftMultiplier;
    const renderX = this.body.position.x;
    const renderY = this.body.position.y - visualLift;

    this.sprite.setPosition(renderX, renderY);
    this.sprite.setRotation(this.body.angle);
    this.sprite.setDepth(50 + altitudeOffset * 0.05);
    const scaleMultiplier = Phaser.Math.Clamp(
      1 - altitudeOffset * GameConfig.car.altitude.scaleFactor,
      GameConfig.car.altitude.minScaleMultiplier,
      1
    );
    this.sprite.setScale(this.baseSpriteScaleX * scaleMultiplier, this.baseSpriteScaleY * scaleMultiplier);

    this.cameraTarget.setPosition(this.body.position.x, this.body.position.y);

    // Ombre position/rotation
    const shadowOffsetX = 8;
    const shadowOffsetY = 10;
    this.shadow.setPosition(this.body.position.x + shadowOffsetX, this.body.position.y + shadowOffsetY);
    this.shadow.setRotation(this.body.angle);
    const shadowScale = Phaser.Math.Clamp(
      1 - altitudeOffset * GameConfig.car.altitude.shadowScaleFactor,
      GameConfig.car.altitude.shadowMinScale,
      1
    );
    this.shadow.setScale(
      this.baseShadowScaleX * shadowScale,
      this.baseShadowScaleY * shadowScale * 0.85
    );
    const shadowAlpha = Phaser.Math.Clamp(
      GameConfig.car.altitude.shadowAlphaMax -
        altitudeOffset * GameConfig.car.altitude.shadowAlphaFactor,
      GameConfig.car.altitude.shadowAlphaMin,
      GameConfig.car.altitude.shadowAlphaMax
    );
    this.shadow.setAlpha(shadowAlpha);
    this.shadow.setDepth(this.sprite.depth - 1);

    // Synchroniser les feux de freinage
    if (this.brakeLight) {
      const backAngle = this.body.angle + Math.PI / 2;
      const backX = this.body.position.x + Math.cos(backAngle) * (GameConfig.car.height / 2 - 5);
      const backY =
        this.body.position.y + Math.sin(backAngle) * (GameConfig.car.height / 2 - 5) - visualLift;
      this.brakeLight.setPosition(backX, backY);
      this.brakeLight.setRotation(this.body.angle);
      this.brakeLight.setAlpha(this.braking ? 1 : 0);
      this.brakeLight.setDepth(this.sprite.depth + 0.5);
    }

    // Calculer les vecteurs de déplacement
    const forwardAngle = this.body.angle - Math.PI / 2;
    const forwardVector = new Phaser.Math.Vector2(
      Math.cos(forwardAngle),
      Math.sin(forwardAngle)
    );
    const rightVector = new Phaser.Math.Vector2(-forwardVector.y, forwardVector.x);
    const velocityVector = new Phaser.Math.Vector2(
      this.body.velocity.x,
      this.body.velocity.y
    );

    // Normaliser le delta (1 = 60 FPS)
    const baseDelta = 1000 / 60;
    const deltaFactor = Phaser.Math.Clamp(this.scene.game.loop.delta / baseDelta, 0, 3);

    // Phase 2 : Accélération et traînée
    const isHandbrake = this.braking && GameConfig.car.handbrake.enabled;
    let forwardSpeed = velocityVector.dot(forwardVector);
    let lateralSpeed = velocityVector.dot(rightVector);

    if (!isHandbrake) {
      if (!this.braking) {
        forwardSpeed = Phaser.Math.Clamp(
          forwardSpeed + GameConfig.car.acceleration * deltaFactor,
          -GameConfig.car.maxSpeed,
          GameConfig.car.maxSpeed
        );
      }

      const dragRetention = Math.pow(1 - GameConfig.car.drag, deltaFactor);

      if (!this.braking && Math.abs(forwardSpeed) >= GameConfig.car.maxSpeed * 0.98) {
        forwardSpeed = Phaser.Math.Clamp(forwardSpeed, -GameConfig.car.maxSpeed, GameConfig.car.maxSpeed);
      } else {
        forwardSpeed *= dragRetention;
      }

      const lateralRetention = Math.pow(GameConfig.car.lateralGrip, deltaFactor);
      lateralSpeed *= lateralRetention;
    } else {
      const forwardRetention = Math.pow(GameConfig.car.handbrake.forwardDeceleration, deltaFactor);
      forwardSpeed *= forwardRetention;

      const handbrakeGrip = Math.pow(GameConfig.car.handbrake.rearGripLoss, deltaFactor);
      lateralSpeed *= handbrakeGrip;
    }

    // Phase 3 : Gestion de la direction avec effet handbrake
    const steerInput = (this.turningLeft ? -1 : 0) + (this.turningRight ? 1 : 0);

    if (steerInput !== 0) {
      let targetAngularVelocity = steerInput * GameConfig.car.turnSpeed * deltaFactor;

      if (isHandbrake) {
        targetAngularVelocity *= GameConfig.car.handbrake.driftBoost;
      }

      this.scene.matter.body.setAngularVelocity(this.body, targetAngularVelocity);
    } else {
      const angularRetention = Math.pow(GameConfig.car.turnDamping, deltaFactor);
      this.scene.matter.body.setAngularVelocity(
        this.body,
        this.body.angularVelocity * angularRetention
      );
    }

    // Phase 4 : Reconstruction de la vélocité et clamp
    let correctedVelocity = forwardVector
      .clone()
      .scale(forwardSpeed)
      .add(rightVector.clone().scale(lateralSpeed));

    const speed = correctedVelocity.length();
    if (speed > GameConfig.car.maxSpeed && speed > 0) {
      correctedVelocity = correctedVelocity.normalize().scale(GameConfig.car.maxSpeed);
    }

    this.scene.matter.body.setVelocity(this.body, {
      x: correctedVelocity.x,
      y: correctedVelocity.y,
    });

    // Mettre à jour la position de la traînée de poussière
    // (Désactivé temporairement - l'effet de lignes de vitesse suffit)

    // Dessiner les lignes de vitesse
    this.updateSpeedLines();
  }

  private updateSpeedLines(): void {
    const speed = this.getSpeed();
    this.speedLines.clear();
    this.speedLines.setDepth(this.sprite.depth - 2);

    const visualLift = this.elevation * GameConfig.car.altitude.visualLiftMultiplier;

    // Afficher les lignes uniquement à haute vitesse
    if (speed > 3) {
      const forwardAngle = this.body.angle - Math.PI / 2;
      const backAngle = forwardAngle + Math.PI;

      this.speedLines.lineStyle(2, 0xFFFFFF, 0.3 * (speed / GameConfig.car.maxSpeed));

      // Dessiner 3 lignes de chaque côté
      for (let i = 0; i < 3; i++) {
        const offset = (i + 1) * 15;
        const lineLength = 20 + i * 10;

        // Côté gauche
        const leftX = this.body.position.x + Math.cos(backAngle) * offset - Math.cos(forwardAngle) * 15;
        const leftY =
          this.body.position.y +
          Math.sin(backAngle) * offset -
          Math.sin(forwardAngle) * 15 -
          visualLift;
        this.speedLines.lineBetween(
          leftX,
          leftY,
          leftX + Math.cos(backAngle) * lineLength,
          leftY + Math.sin(backAngle) * lineLength
        );

        // Côté droit
        const rightX = this.body.position.x + Math.cos(backAngle) * offset + Math.cos(forwardAngle) * 15;
        const rightY =
          this.body.position.y +
          Math.sin(backAngle) * offset +
          Math.sin(forwardAngle) * 15 -
          visualLift;
        this.speedLines.lineBetween(
          rightX,
          rightY,
          rightX + Math.cos(backAngle) * lineLength,
          rightY + Math.sin(backAngle) * lineLength
        );
      }
    }
  }

  turnLeft(active: boolean): void {
    this.turningLeft = active;
  }

  turnRight(active: boolean): void {
    this.turningRight = active;
  }

  brake(active: boolean): void {
    this.braking = active;
  }

  stop(): void {
    this.scene.matter.body.setVelocity(this.body, { x: 0, y: 0 });
    this.scene.matter.body.setAngularVelocity(this.body, 0);
  }

  getSpeed(): number {
    return Math.sqrt(this.body.velocity.x ** 2 + this.body.velocity.y ** 2);
  }

  getPosition(): { x: number; y: number } {
    return { x: this.body.position.x, y: this.body.position.y };
  }

  setElevation(elevation: number): void {
    this.elevation = elevation;
  }

  getElevation(): number {
    return this.elevation;
  }

  getSprite(): Phaser.GameObjects.Image {
    return this.sprite;
  }

  getCameraTarget(): Phaser.GameObjects.Zone {
    return this.cameraTarget;
  }

  /**
   * Vérifie si le sprite du Racing Pack est utilisé
   */
  isUsingSpriteAsset(): boolean {
    return this.isUsingSprite;
  }

  getBody(): MatterJS.BodyType {
    return this.body;
  }

  destroy(): void {
    if (this.brakeLight) {
      this.brakeLight.destroy();
    }
    this.speedLines.destroy();
    this.shadow.destroy();
    this.sprite.destroy();
    this.cameraTarget.destroy();
  }
}

