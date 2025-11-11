import Phaser from 'phaser';
import { AssetManager } from '../utils/AssetManager';
import { GameConfig } from '../config/GameConfig';

/**
 * Scène de démarrage - charge les assets de base
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    // Créer un écran de chargement simple
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    const progressBar = this.add.graphics();
    const progressBox = this.add.graphics();
    progressBox.fillStyle(0x222222, 0.8);
    progressBox.fillRect(width / 2 - 160, height / 2 - 25, 320, 50);

    const loadingText = this.make.text({
      x: width / 2,
      y: height / 2 - 50,
      text: 'Chargement...',
      style: {
        font: '20px monospace',
        color: '#ffffff',
      },
    });
    loadingText.setOrigin(0.5, 0.5);

    this.load.on('progress', (value: number) => {
      progressBar.clear();
      progressBar.fillStyle(0x2196F3, 1);
      progressBar.fillRect(width / 2 - 150, height / 2 - 15, 300 * value, 30);
    });

    this.load.on('complete', () => {
      progressBar.destroy();
      progressBox.destroy();
      loadingText.destroy();
    });

    // Charger les niveaux selon la séquence configurée
    const sequence = GameConfig.levels.sequence ?? Array.from(
      { length: GameConfig.levels.count },
      (_value, index) => index + 1
    );

    sequence.forEach((levelId) => {
      this.load.json(`level${levelId}`, `/assets/levels/level${levelId}.json`);
    });

    // Charger les sprites du Racing Pack si activé
    if (GameConfig.assets.useSprites) {
      console.log('Chargement des assets du Racing Pack...');
      AssetManager.loadAssets(this);

      // Gérer les erreurs de chargement avec des messages informatifs
      this.load.on('loaderror', (file: Phaser.Loader.File) => {
        console.warn(
          `⚠️ Asset non trouvé: ${file.key} (${file.src})`
        );
        if (GameConfig.assets.fallbackToProcedural) {
          console.log('→ Le rendu procédural sera utilisé comme fallback.');
        }
      });
    } else {
      console.log('Mode graphiques procéduraux activé.');
    }
  }

  create(): void {
    // Afficher un résumé des assets chargés
    console.log('=== Résumé du chargement ===');
    console.log(`Sprites activés: ${GameConfig.assets.useSprites}`);
    console.log(`Fallback procédural: ${GameConfig.assets.fallbackToProcedural}`);
    
    // Démarrer le menu principal
    this.scene.start('MenuScene');
  }
}

