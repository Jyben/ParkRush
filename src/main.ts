import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { MenuScene } from './scenes/MenuScene';
import { GameScene } from './scenes/GameScene';

// Configuration du jeu Phaser
const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: 720,
  height: 1280,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'matter',
    matter: {
      gravity: { x: 0, y: 0 }, // Pas de gravité pour une vue top-down
      debug: false,
    },
  },
  scene: [BootScene, MenuScene, GameScene],
  backgroundColor: '#424242',
};

// Initialisation du jeu
const game = new Phaser.Game(config);

// Register service worker pour PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/service-worker.js')
      .then((registration) => {
        console.log('✓ Service Worker enregistré:', registration);
      })
      .catch((error) => {
        console.log('⚠️ Échec de l\'enregistrement du Service Worker:', error);
      });
  });
}

export default game;

