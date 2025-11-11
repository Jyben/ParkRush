import Phaser from 'phaser';
import { GameConfig } from '../config/GameConfig';

/**
 * Gestionnaire de l'interface utilisateur
 */
export class UIManager {
  private scene: Phaser.Scene;
  private levelText!: Phaser.GameObjects.Text;
  private messageText?: Phaser.GameObjects.Text;

  private leftPressed: boolean = false;
  private rightPressed: boolean = false;
  private brakePressed: boolean = false;

  private leftPressCallback?: () => void;
  private leftReleaseCallback?: () => void;
  private rightPressCallback?: () => void;
  private rightReleaseCallback?: () => void;
  private brakePressCallback?: () => void;
  private brakeReleaseCallback?: () => void;

  constructor(scene: Phaser.Scene, currentLevel: number) {
    this.scene = scene;
    this.createUI(currentLevel);
    this.setupKeyboardControls();
  }

  private createUI(currentLevel: number): void {
    const width = this.scene.cameras.main.width;

    // Texte du niveau (en haut)
    this.levelText = this.scene.add.text(
      width / 2,
      40,
      `Niveau ${currentLevel}/3`,
      {
        fontSize: '28px',
        fontFamily: 'Baloo 2, Arial, sans-serif',
        color: '#ffffff',
        fontStyle: 'bold',
      }
    );
    this.levelText.setOrigin(0.5);
    this.levelText.setScrollFactor(0);
    this.levelText.setDepth(1000);

    // Créer les boutons mobiles
    this.createMobileButtons();
  }

  private createMobileButtons(): void {
    const width = this.scene.cameras.main.width;
    const height = this.scene.cameras.main.height;
    const buttonSize = GameConfig.ui.buttonSize;
    const margin = GameConfig.ui.buttonMargin;

    // Bouton Gauche
    this.createButton(
      margin + buttonSize / 2,
      height - margin - buttonSize / 2,
      '◀',
      () => {
        this.leftPressed = true;
        if (this.leftPressCallback) this.leftPressCallback();
      },
      () => {
        this.leftPressed = false;
        if (this.leftReleaseCallback) this.leftReleaseCallback();
      }
    );

    // Bouton Droite
    this.createButton(
      margin * 2 + buttonSize * 1.5,
      height - margin - buttonSize / 2,
      '▶',
      () => {
        this.rightPressed = true;
        if (this.rightPressCallback) this.rightPressCallback();
      },
      () => {
        this.rightPressed = false;
        if (this.rightReleaseCallback) this.rightReleaseCallback();
      }
    );

    // Bouton Frein (à droite)
    this.createButton(
      width - margin - buttonSize / 2,
      height - margin - buttonSize / 2,
      '■',
      () => {
        this.brakePressed = true;
        if (this.brakePressCallback) this.brakePressCallback();
      },
      () => {
        this.brakePressed = false;
        if (this.brakeReleaseCallback) this.brakeReleaseCallback();
      }
    );
  }

  private createButton(
    x: number,
    y: number,
    symbol: string,
    onPress: () => void,
    onRelease: () => void
  ): Phaser.GameObjects.Container {
    const buttonSize = GameConfig.ui.buttonSize;
    const radius = buttonSize / 2;

    const graphics = this.scene.add.graphics();

    // Halo clair
    graphics.lineStyle(6, 0xFFFFFF, 0.08);
    graphics.strokeCircle(0, 0, radius);

    // Fond semi-transparent
    graphics.fillStyle(GameConfig.ui.buttonColor, GameConfig.ui.buttonAlpha);
    graphics.fillCircle(0, 0, radius);

    // Ombre interne
    graphics.lineStyle(2, 0x000000, 0.25);
    graphics.strokeCircle(0, 0, radius - 4);

    graphics.setPosition(x, y);

    // Zone interactive
    const hitArea = this.scene.add.circle(0, 0, radius, 0x000000, 0);
    hitArea.setInteractive({ useHandCursor: true });

    // Texte
    const text = this.scene.add.text(0, 0, symbol, {
      fontSize: '32px',
      fontFamily: 'Baloo 2, Arial, sans-serif',
      color: '#FFFFFF',
    });
    text.setOrigin(0.5);

    const container = this.scene.add.container(x, y, [hitArea, text]);
    container.setScrollFactor(0);
    container.setDepth(1000);

    hitArea.on('pointerdown', () => {
      graphics.setScale(0.9);
      container.setScale(0.9);
      onPress();
    });

    hitArea.on('pointerup', () => {
      graphics.setScale(1);
      container.setScale(1);
      onRelease();
    });

    hitArea.on('pointerout', () => {
      graphics.setScale(1);
      container.setScale(1);
      onRelease();
    });

    return container;
  }

  private setupKeyboardControls(): void {
    const cursors = this.scene.input.keyboard?.createCursorKeys();
    const aKey = this.scene.input.keyboard?.addKey('A');
    const dKey = this.scene.input.keyboard?.addKey('D');
    const spaceKey = this.scene.input.keyboard?.addKey('SPACE');

    // Gauche (ArrowLeft ou A)
    cursors?.left.on('down', () => {
      if (!this.leftPressed && this.leftPressCallback) {
        this.leftPressed = true;
        this.leftPressCallback();
      }
    });

    cursors?.left.on('up', () => {
      if (this.leftPressed && this.leftReleaseCallback) {
        this.leftPressed = false;
        this.leftReleaseCallback();
      }
    });

    aKey?.on('down', () => {
      if (!this.leftPressed && this.leftPressCallback) {
        this.leftPressed = true;
        this.leftPressCallback();
      }
    });

    aKey?.on('up', () => {
      if (this.leftPressed && this.leftReleaseCallback) {
        this.leftPressed = false;
        this.leftReleaseCallback();
      }
    });

    // Droite (ArrowRight ou D)
    cursors?.right.on('down', () => {
      if (!this.rightPressed && this.rightPressCallback) {
        this.rightPressed = true;
        this.rightPressCallback();
      }
    });

    cursors?.right.on('up', () => {
      if (this.rightPressed && this.rightReleaseCallback) {
        this.rightPressed = false;
        this.rightReleaseCallback();
      }
    });

    dKey?.on('down', () => {
      if (!this.rightPressed && this.rightPressCallback) {
        this.rightPressed = true;
        this.rightPressCallback();
      }
    });

    dKey?.on('up', () => {
      if (this.rightPressed && this.rightReleaseCallback) {
        this.rightPressed = false;
        this.rightReleaseCallback();
      }
    });

    // Frein (Space)
    spaceKey?.on('down', () => {
      if (!this.brakePressed && this.brakePressCallback) {
        this.brakePressed = true;
        this.brakePressCallback();
      }
    });

    spaceKey?.on('up', () => {
      if (this.brakePressed && this.brakeReleaseCallback) {
        this.brakePressed = false;
        this.brakeReleaseCallback();
      }
    });
  }

  showMessage(text: string, color: number): void {
    const width = this.scene.cameras.main.width;
    const height = this.scene.cameras.main.height;

    // Supprimer le message précédent s'il existe
    if (this.messageText) {
      this.messageText.destroy();
    }

    // Créer le nouveau message
    this.messageText = this.scene.add.text(width / 2, height / 2, text, {
      fontSize: '48px',
      fontFamily: 'Baloo 2, Arial, sans-serif',
      color: `#${color.toString(16).padStart(6, '0')}`,
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 6,
    });
    this.messageText.setOrigin(0.5);
    this.messageText.setScrollFactor(0);
    this.messageText.setDepth(2000);

    // Animation d'apparition
    this.messageText.setScale(0);
    this.scene.tweens.add({
      targets: this.messageText,
      scale: 1,
      duration: 300,
      ease: 'Back.easeOut',
    });
  }

  // Callbacks pour les contrôles
  onLeftPress(callback: () => void): void {
    this.leftPressCallback = callback;
  }

  onLeftRelease(callback: () => void): void {
    this.leftReleaseCallback = callback;
  }

  onRightPress(callback: () => void): void {
    this.rightPressCallback = callback;
  }

  onRightRelease(callback: () => void): void {
    this.rightReleaseCallback = callback;
  }

  onBrakePress(callback: () => void): void {
    this.brakePressCallback = callback;
  }

  onBrakeRelease(callback: () => void): void {
    this.brakeReleaseCallback = callback;
  }
}

