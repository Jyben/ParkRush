import Phaser from 'phaser';
import { GameConfig } from '../config/GameConfig';

export interface DecorationData {
  type: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  sprite: string;
  zIndex?: number;
}

/**
 * Gestionnaire des décorations pour enrichir visuellement les niveaux
 */
export class DecorationManager {
  private scene: Phaser.Scene;
  private decorations: Phaser.GameObjects.Image[] = [];

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  /**
   * Ajoute des décorations depuis les données du niveau
   */
  addDecorationsFromLevel(decorations?: DecorationData[]): void {
    if (!GameConfig.assets.useSprites || !decorations) return;

    decorations.forEach((decoData) => {
      this.addDecoration(
        decoData.sprite,
        decoData.x,
        decoData.y,
        decoData.scale,
        decoData.rotation,
        decoData.zIndex
      );
    });

    console.log(`✓ ${decorations.length} décorations chargées depuis le niveau`);
  }

  /**
   * Ajoute une décoration spécifique
   */
  addDecoration(
    spriteKey: string,
    x: number,
    y: number,
    scale: number = 1,
    rotation: number = 0,
    zIndex?: number
  ): void {
    if (!this.scene.textures.exists(spriteKey)) {
      console.warn(`Sprite de décoration non trouvé: ${spriteKey}`);
      return;
    }

    const decoration = this.scene.add.image(x, y, spriteKey);
    decoration.setScale(scale);
    decoration.setRotation(rotation);
    decoration.setDepth(zIndex !== undefined ? zIndex : 3); // Au-dessus des obstacles par défaut
    this.decorations.push(decoration);
  }

  /**
   * Nettoie toutes les décorations
   */
  clear(): void {
    this.decorations.forEach((deco) => deco.destroy());
    this.decorations = [];
  }
}

