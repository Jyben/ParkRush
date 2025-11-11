import Phaser from 'phaser';

/**
 * Scène du menu principal
 */
export class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
  }

  create(): void {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Titre du jeu
    const title = this.add.text(width / 2, height / 3, 'PARKRUSH', {
      fontSize: '72px',
      fontFamily: 'Baloo 2, Arial, sans-serif',
      color: '#26C6DA',
      fontStyle: 'bold',
      stroke: '#ffffff',
      strokeThickness: 6,
    });
    title.setOrigin(0.5);

    // Sous-titre
    const subtitle = this.add.text(
      width / 2,
      height / 3 + 80,
      'Garez-vous sans crash !',
      {
        fontSize: '26px',
        fontFamily: 'Baloo 2, Arial, sans-serif',
        color: '#e8faff',
      }
    );
    subtitle.setOrigin(0.5);

    // Bouton Jouer
    this.createButton(
      width / 2,
      height / 2 + 100,
      'JOUER',
      () => {
        this.scene.start('GameScene', { level: 1 });
      }
    );

    // Instructions
    const instructions = this.add.text(
      width / 2,
      height - 150,
      'Desktop: ← → ou A/D pour tourner\nMobile: Utilisez les boutons',
      {
        fontSize: '18px',
        fontFamily: 'Arial, sans-serif',
        color: '#999999',
        align: 'center',
      }
    );
    instructions.setOrigin(0.5);
  }

  private createButton(
    x: number,
    y: number,
    text: string,
    callback: () => void
  ): Phaser.GameObjects.Container {
    const w = 240;
    const h = 72;
    const radius = 16;

    const graphics = this.add.graphics();
    // Halo clair
    graphics.lineStyle(8, 0xFFFFFF, 0.08);
    graphics.strokeRoundedRect(x - w / 2, y - h / 2, w, h, radius);
    // Fond translucide
    graphics.fillStyle(0x263238, 0.6);
    graphics.fillRoundedRect(x - w / 2, y - h / 2, w, h, radius);
    // Ombre interne
    graphics.lineStyle(2, 0x000000, 0.25);
    graphics.strokeRoundedRect(x - w / 2 + 3, y - h / 2 + 3, w - 6, h - 6, radius - 6);

    const hit = this.add.rectangle(x, y, w, h, 0x000000, 0);
    hit.setInteractive({ useHandCursor: true });

    const buttonText = this.add.text(x, y, text, {
      fontSize: '30px',
      fontFamily: 'Baloo 2, Arial, sans-serif',
      color: '#ffffff',
    });
    buttonText.setOrigin(0.5);

    hit.on('pointerover', () => {
      graphics.clear();
      graphics.lineStyle(8, 0xFFFFFF, 0.12);
      graphics.strokeRoundedRect(x - w / 2, y - h / 2, w, h, radius);
      graphics.fillStyle(0x263238, 0.7);
      graphics.fillRoundedRect(x - w / 2, y - h / 2, w, h, radius);
      graphics.lineStyle(2, 0x000000, 0.3);
      graphics.strokeRoundedRect(x - w / 2 + 3, y - h / 2 + 3, w - 6, h - 6, radius - 6);
    });

    hit.on('pointerout', () => {
      graphics.clear();
      graphics.lineStyle(8, 0xFFFFFF, 0.08);
      graphics.strokeRoundedRect(x - w / 2, y - h / 2, w, h, radius);
      graphics.fillStyle(0x263238, 0.6);
      graphics.fillRoundedRect(x - w / 2, y - h / 2, w, h, radius);
      graphics.lineStyle(2, 0x000000, 0.25);
      graphics.strokeRoundedRect(x - w / 2 + 3, y - h / 2 + 3, w - 6, h - 6, radius - 6);
    });

    hit.on('pointerdown', () => {
      graphics.clear();
      graphics.lineStyle(8, 0xFFFFFF, 0.12);
      graphics.strokeRoundedRect(x - w / 2, y - h / 2, w, h, radius);
      graphics.fillStyle(0x1E272C, 0.75);
      graphics.fillRoundedRect(x - w / 2, y - h / 2, w, h, radius);
      graphics.lineStyle(2, 0x000000, 0.35);
      graphics.strokeRoundedRect(x - w / 2 + 3, y - h / 2 + 3, w - 6, h - 6, radius - 6);
    });

    hit.on('pointerup', () => {
      callback();
    });

    return this.add.container(0, 0, [graphics, hit, buttonText]);
  }
}

