import Phaser from 'phaser';
import { GameConfig } from '../config/GameConfig';
import { Car } from './Car';
import { SimpleGraphics } from '../utils/SimpleGraphics';
import { AssetManager } from '../utils/AssetManager';

/**
 * Classe représentant la zone de parking
 */
export class ParkingZone {
  private scene: Phaser.Scene;
  private zone: Phaser.GameObjects.Rectangle;
  private visual?: Phaser.GameObjects.Image | Phaser.GameObjects.Graphics | Phaser.GameObjects.Rectangle;
  private x: number;
  private y: number;
  private width: number;
  private height: number;
  private glowTween?: Phaser.Tweens.Tween;
  private isUsingSprite: boolean = false;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    width: number,
    height: number
  ) {
    this.scene = scene;
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;

    // Tenter de charger le sprite ou utiliser le fallback procédural
    const parkingAssetKey = AssetManager.getParkingZoneKey();
    
    if (GameConfig.assets.useSprites && scene.textures.exists(parkingAssetKey)) {
      // Utiliser le sprite du Racing Pack
      this.visual = scene.add.image(x, y, parkingAssetKey);
      this.visual.setScale(GameConfig.parking.spriteScale);
      this.visual.setAlpha(GameConfig.parking.alpha);
      this.visual.setDepth(1);
      this.isUsingSprite = true;
      console.log('✓ Zone de parking chargée avec sprite Racing Pack');
    } else {
      // Fallback : créer le graphique procédural
      if (GameConfig.assets.fallbackToProcedural) {
        this.visual = SimpleGraphics.createSimpleParking(scene, x, y, width, height);
        this.isUsingSprite = false;
        console.log('→ Zone de parking rendue avec graphique procédural (fallback)');
      } else {
        // Créer un rectangle simple
        this.visual = scene.add.rectangle(x, y, width, height, GameConfig.parking.color, GameConfig.parking.alpha);
        this.visual.setDepth(1);
        console.warn('⚠️ Sprite de parking non disponible et fallback désactivé');
      }
    }
    
    // Zone invisible pour référence et animation
    this.zone = scene.add.rectangle(x, y, width, height, 0x000000, 0);
    this.zone.setDepth(1);

    // Ajouter un effet de brillance
    this.createGlowEffect();
  }

  private createGlowEffect(): void {
    // Animation de pulsation pour attirer l'attention
    // Appliquer l'effet sur le visuel si c'est un sprite
    const target = this.isUsingSprite && this.visual ? this.visual : this.zone;
    
    this.glowTween = this.scene.tweens.add({
      targets: target,
      alpha: { from: this.isUsingSprite ? 0.7 : 0.5, to: this.isUsingSprite ? 1.0 : 0.9 },
      duration: 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  /**
   * Vérifie si la voiture est correctement garée
   */
  checkParked(car: Car): boolean {
    const carPos = car.getPosition();
    const carSpeed = car.getSpeed();

    // Vérifier si le centre de la voiture est dans la zone
    const isInZone =
      carPos.x >= this.x - this.width / 2 &&
      carPos.x <= this.x + this.width / 2 &&
      carPos.y >= this.y - this.height / 2 &&
      carPos.y <= this.y + this.height / 2;

    // Vérifier si la vitesse est suffisamment faible
    const isSlowEnough = carSpeed < GameConfig.parking.successThreshold;

    // Les deux conditions doivent être vraies
    if (isInZone && isSlowEnough) {
      this.onSuccess();
      return true;
    }

    return false;
  }

  private onSuccess(): void {
    // Arrêter l'animation de brillance
    if (this.glowTween) {
      this.glowTween.stop();
    }

    // Flash de succès sur le visuel
    const target = this.isUsingSprite && this.visual ? this.visual : this.zone;
    
    this.scene.tweens.add({
      targets: target,
      alpha: 1,
      scaleX: 1.1,
      scaleY: 1.1,
      duration: 200,
      yoyo: true,
      ease: 'Back.easeOut',
    });
  }

  destroy(): void {
    if (this.glowTween) {
      this.glowTween.stop();
    }
    if (this.visual) {
      this.visual.destroy();
    }
    this.zone.destroy();
  }

  /**
   * Vérifie si le sprite du Racing Pack est utilisé
   */
  isUsingSpriteAsset(): boolean {
    return this.isUsingSprite;
  }
}

