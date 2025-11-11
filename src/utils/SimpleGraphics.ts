import Phaser from 'phaser';

/**
 * Utilitaire pour créer des graphismes simples et élégants
 * Inspiré du style minimaliste de You Suck at Parking
 * 
 * NOTE: Ces fonctions servent maintenant principalement de fallback
 * lorsque les sprites du Racing Pack ne sont pas disponibles.
 */
export class SimpleGraphics {
  /**
   * Crée une voiture simple vue de dessus
   * @deprecated Utilisé comme fallback uniquement. Préférer les sprites du Racing Pack.
   */
  static createSimpleCar(scene: Phaser.Scene, width: number, height: number): string {
    const key = `simple-car-${width}x${height}`;
    if (scene.textures.exists(key)) return key;

    const graphics = scene.make.graphics({});
    const cx = width / 2;
    const cy = height / 2;

    // Carrosserie principale (turquoise, proportions cartoon: plus large visuellement)
    const bodyW = width * 0.92;
    const bodyH = height * 0.9;
    graphics.fillStyle(0x26C6DA);
    graphics.fillRoundedRect(cx - bodyW / 2, cy - bodyH / 2, bodyW, bodyH, 4);

    // Toit brillant (reflet)
    graphics.fillStyle(0x81D4FA);
    graphics.fillRoundedRect(cx - bodyW * 0.38, cy - bodyH * 0.32, bodyW * 0.76, bodyH * 0.22, 3);

    // Pare-brise arrière
    graphics.fillStyle(0x81D4FA);
    graphics.fillRoundedRect(cx - bodyW * 0.38, cy + bodyH * 0.12, bodyW * 0.76, bodyH * 0.22, 3);

    // Phares avant (blanc)
    graphics.fillStyle(0xFFFFFF);
    graphics.fillCircle(cx - bodyW * 0.25, cy - bodyH * 0.45, 2.8);
    graphics.fillCircle(cx + bodyW * 0.25, cy - bodyH * 0.45, 2.8);

    // Feux arrière (rouge)
    graphics.fillStyle(0xFF5252);
    graphics.fillCircle(cx - bodyW * 0.25, cy + bodyH * 0.45, 2.2);
    graphics.fillCircle(cx + bodyW * 0.25, cy + bodyH * 0.45, 2.2);

    // Contour subtil
    graphics.lineStyle(1, 0x0277BD, 0.5);
    graphics.strokeRoundedRect(cx - bodyW / 2, cy - bodyH / 2, bodyW, bodyH, 4);

    graphics.generateTexture(key, width + 4, height + 4);
    graphics.destroy();
    return key;
  }

  /**
   * Crée un fond de route simple et propre
   * @deprecated Utilisé comme fallback uniquement. Préférer les sprites du Racing Pack.
   */
  static createSimpleRoad(scene: Phaser.Scene, width: number, height: number): void {
    const g = scene.add.graphics();

    // Herbe de fond (vert doux) avec légères variations
    g.fillStyle(0xA5D6A7);
    g.fillRect(0, 0, width, height);
    // Taches subtiles pour texture (performant: quelques grands disques à faible alpha)
    g.fillStyle(0x9CCC65, 0.08);
    for (let i = 0; i < 12; i++) {
      const rx = Math.random() * width;
      const ry = Math.random() * height;
      const rr = 80 + Math.random() * 160;
      g.fillCircle(rx, ry, rr);
    }

    // Route style 2.5D: trapèze pour simuler l'inclinaison (haut plus étroit)
    const roadBottomWidth = Math.min(520, Math.floor(width * 0.72));
    const roadTopWidth = Math.floor(roadBottomWidth * 0.82);
    const roadCenterX = Math.floor(width / 2);
    const roadTopY = 0;
    const roadBottomY = height;

    // Ombre douce sous le bord droit (lumière haut-gauche => ombre bas-droite)
    g.fillStyle(0x000000, 0.08);
    g.beginPath();
    g.moveTo(roadCenterX + roadTopWidth / 2 + 8, roadTopY + 10);
    g.lineTo(roadCenterX + roadBottomWidth / 2 + 16, roadBottomY + 10);
    g.lineTo(roadCenterX + roadBottomWidth / 2 + 28, roadBottomY + 30);
    g.lineTo(roadCenterX + roadTopWidth / 2 + 20, roadTopY + 30);
    g.closePath();
    g.fillPath();

    // Corps de la route (béton chaud)
    g.fillStyle(0x8D8D8D);
    g.beginPath();
    g.moveTo(roadCenterX - roadTopWidth / 2, roadTopY);
    g.lineTo(roadCenterX + roadTopWidth / 2, roadTopY);
    g.lineTo(roadCenterX + roadBottomWidth / 2, roadBottomY);
    g.lineTo(roadCenterX - roadBottomWidth / 2, roadBottomY);
    g.closePath();
    g.fillPath();

    // Légère texture béton (points très dilués)
    g.fillStyle(0xFFFFFF, 0.03);
    for (let i = 0; i < 80; i++) {
      const tx = roadCenterX + (Math.random() - 0.5) * roadBottomWidth;
      const ty = Math.random() * height;
      g.fillCircle(tx, ty, Math.random() * 2 + 0.5);
    }

    // Bordures blanches nettes (légèrement surélevées)
    // Bord gauche
    g.lineStyle(3, 0xFFFFFF, 0.95);
    g.beginPath();
    g.moveTo(roadCenterX - roadTopWidth / 2, roadTopY);
    g.lineTo(roadCenterX - roadBottomWidth / 2, roadBottomY);
    g.strokePath();
    // Bord droit
    g.lineStyle(3, 0xFFFFFF, 0.95);
    g.beginPath();
    g.moveTo(roadCenterX + roadTopWidth / 2, roadTopY);
    g.lineTo(roadCenterX + roadBottomWidth / 2, roadBottomY);
    g.strokePath();

    // Ligne centrale jaune légèrement usée (pointillés)
    const segments = Math.ceil(height / 40);
    g.lineStyle(6, 0xFFC107, 0.9);
    for (let i = 0; i < segments; i++) {
      const y1 = i * 40 + 10;
      const y2 = y1 + 18;
      // Variation d'opacité pour effet usé
      g.lineStyle(6, 0xFFC107, 0.75 + Math.random() * 0.2);
      const x1 = Phaser.Math.Linear(roadCenterX, roadCenterX, 1); // centré
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x1, y2);
      g.strokePath();
    }

    g.setDepth(0);
  }

  /**
   * Crée une zone de parking simple avec marquage "P"
   * @deprecated Utilisé comme fallback uniquement. Préférer les sprites du Racing Pack.
   */
  static createSimpleParking(
    scene: Phaser.Scene,
    x: number,
    y: number,
    width: number,
    height: number
  ): Phaser.GameObjects.Graphics {
    const graphics = scene.add.graphics();

    // Ombre portée (bas-droite)
    graphics.fillStyle(0x000000, 0.15);
    graphics.fillRoundedRect(x - width / 2 + 8, y - height / 2 + 8, width, height, 6);

    // Rectangle vert doux
    graphics.fillStyle(0x66BB6A, 0.85);
    graphics.fillRoundedRect(x - width / 2, y - height / 2, width, height, 6);

    // Bordure blanche nette + liseré intérieur
    graphics.lineStyle(3, 0xFFFFFF, 0.95);
    graphics.strokeRoundedRect(x - width / 2 + 2, y - height / 2 + 2, width - 4, height - 4, 6);
    graphics.lineStyle(1, 0xFFFFFF, 0.35);
    graphics.strokeRoundedRect(x - width / 2 + 6, y - height / 2 + 6, width - 12, height - 12, 4);

    // Lettre "P" au centre (arrondie)
    const fontSize = Math.min(width, height) * 0.5;
    const pX = x - fontSize * 0.15;
    const pY = y - fontSize * 0.3;

    graphics.fillStyle(0xFFFFFF, 0.95);
    // Barre verticale du P
    graphics.fillRoundedRect(pX, pY, fontSize * 0.12, fontSize * 0.6, 3);
    // Partie ronde du P
    graphics.fillCircle(pX + fontSize * 0.22, pY + fontSize * 0.16, fontSize * 0.16);
    // Trou dans le P
    graphics.fillStyle(0x66BB6A);
    graphics.fillCircle(pX + fontSize * 0.22, pY + fontSize * 0.16, fontSize * 0.09);

    graphics.setDepth(1);
    return graphics;
  }

  /**
   * Crée un mur simple
   * @deprecated Utilisé comme fallback uniquement. Préférer les sprites du Racing Pack.
   */
  static createSimpleWall(
    scene: Phaser.Scene,
    x: number,
    y: number,
    width: number,
    height: number
  ): void {
    const graphics = scene.add.graphics();

    // Ombre portée vers bas-droite
    graphics.fillStyle(0x000000, 0.15);
    graphics.fillRoundedRect(x - width / 2 + 4, y - height / 2 + 4, width, height, 3);

    // Mur gris clair chaud
    graphics.fillStyle(0xBDBDBD);
    graphics.fillRoundedRect(x - width / 2, y - height / 2, width, height, 3);

    // Bord supérieur plus clair (bisel)
    graphics.lineStyle(2, 0xE0E0E0, 0.9);
    graphics.beginPath();
    graphics.moveTo(x - width / 2 + 1, y - height / 2 + 1);
    graphics.lineTo(x + width / 2 - 1, y - height / 2 + 1);
    graphics.strokePath();

    // Contour subtil
    graphics.lineStyle(1, 0x757575, 0.6);
    graphics.strokeRoundedRect(x - width / 2, y - height / 2, width, height, 3);

    graphics.setDepth(2);
  }

  /**
   * Crée un cône simple
   * @deprecated Utilisé comme fallback uniquement. Préférer les sprites du Racing Pack.
   */
  static createSimpleCone(scene: Phaser.Scene, x: number, y: number, radius: number): void {
    const graphics = scene.add.graphics();
    const height = radius * 2;

    // Ombre portée
    graphics.fillStyle(0x000000, 0.18);
    graphics.fillEllipse(x + radius * 0.25, y + height * 0.35, radius * 1.6, radius * 0.8);

    // Corps orange
    graphics.fillStyle(0xFF9800);
    graphics.beginPath();
    graphics.moveTo(x, y - height * 0.55);
    graphics.lineTo(x - radius, y + height * 0.35);
    graphics.lineTo(x + radius, y + height * 0.35);
    graphics.closePath();
    graphics.fillPath();

    // Bandes blanches
    graphics.fillStyle(0xFFFFFF);
    const stripeY = y - height * 0.1;
    const stripeW = radius * 0.7;
    graphics.beginPath();
    graphics.moveTo(x, stripeY - 2);
    graphics.lineTo(x - stripeW, stripeY + 4);
    graphics.lineTo(x + stripeW, stripeY + 4);
    graphics.closePath();
    graphics.fillPath();

    // Contour
    graphics.lineStyle(1, 0xE65100, 0.6);
    graphics.beginPath();
    graphics.moveTo(x, y - height * 0.55);
    graphics.lineTo(x - radius, y + height * 0.35);
    graphics.lineTo(x + radius, y + height * 0.35);
    graphics.closePath();
    graphics.strokePath();

    graphics.setDepth(2);
  }

  /**
   * Crée un bouton de contrôle semi-transparent
   */
  static createControlButton(
    scene: Phaser.Scene,
    x: number,
    y: number,
    radius: number,
    symbol: string
  ): Phaser.GameObjects.Container {
    const graphics = scene.add.graphics();

    // Fond semi-transparent
    graphics.fillStyle(0x263238, 0.7);
    graphics.fillCircle(0, 0, radius);

    // Bordure
    graphics.lineStyle(2, 0x78909C, 0.6);
    graphics.strokeCircle(0, 0, radius);

    graphics.setPosition(x, y);

    // Zone interactive
    const hitArea = scene.add.circle(0, 0, radius, 0x000000, 0);
    hitArea.setInteractive({ useHandCursor: true });

    // Texte
    const text = scene.add.text(0, 0, symbol, {
      fontSize: '32px',
      fontFamily: 'Arial, sans-serif',
      color: '#FFFFFF',
      fontStyle: 'bold',
    });
    text.setOrigin(0.5);

    const container = scene.add.container(x, y, [hitArea, text]);
    container.setScrollFactor(0);
    container.setDepth(1000);

    return container;
  }

  /**
   * Crée une rampe inclinée
   */
  static createRamp(
    scene: Phaser.Scene,
    x: number,
    y: number,
    width: number,
    height: number,
    elevationStart: number,
    elevationEnd: number,
    direction: 'north' | 'south' | 'east' | 'west',
    rotation: number
  ): Phaser.GameObjects.Container {
    const container = scene.add.container(x, y);
    const graphics = scene.add.graphics();

    // Base de la rampe (violet/magenta)
    graphics.fillStyle(0x9C27B0);
    graphics.fillRect(-width / 2, -height / 2, width, height);

    // Bandes diagonales pour indiquer l'inclinaison
    graphics.lineStyle(3, 0xFFFFFF, 0.4);
    const stripeCount = Math.floor(width / 20);
    for (let i = 0; i < stripeCount; i++) {
      const sx = -width / 2 + i * 20;
      graphics.beginPath();
      graphics.moveTo(sx, -height / 2);
      graphics.lineTo(sx + 10, height / 2);
      graphics.strokePath();
    }

    // Bordure
    graphics.lineStyle(2, 0x6A1B9A, 0.8);
    graphics.strokeRect(-width / 2, -height / 2, width, height);

    // Flèche montante pour indiquer la direction (par défaut vers le haut)
    const arrow = scene.add.graphics();
    arrow.fillStyle(0xFFFFFF, 0.8);
    arrow.beginPath();
    arrow.moveTo(0, -height / 4);
    arrow.lineTo(-10, height / 4);
    arrow.lineTo(10, height / 4);
    arrow.closePath();
    arrow.fillPath();

    // Ajuster l'orientation de la flèche selon la direction logique
    switch (direction) {
      case 'north':
        arrow.setRotation(0);
        break;
      case 'south':
        arrow.setRotation(Math.PI);
        break;
      case 'east':
        arrow.setRotation(Math.PI / 2);
        break;
      case 'west':
        arrow.setRotation(-Math.PI / 2);
        break;
    }

    const deltaElevation = elevationEnd - elevationStart;
    const label = deltaElevation >= 0 ? `+${deltaElevation}` : `${deltaElevation}`;
    const angleText = scene.add.text(0, height / 2 + 15, `${label}px`, {
      fontSize: '12px',
      color: '#FFFFFF',
      fontStyle: 'bold',
      align: 'center',
    });
    angleText.setOrigin(0.5);

    container.add([graphics, arrow, angleText]);
    container.setRotation(Phaser.Math.DegToRad(rotation));
    container.setDepth(2);

    return container;
  }

  /**
   * Crée un pont surélevé avec effet de hauteur
   */
  static createBridge(
    scene: Phaser.Scene,
    x: number,
    y: number,
    width: number,
    height: number,
    elevation: number,
    rotation: number
  ): Phaser.GameObjects.Container {
    const container = scene.add.container(x, y);
    const graphics = scene.add.graphics();

    // Offset basé sur l'élévation pour effet 3D
    const shadowOffset = Math.min(elevation / 5, 10);

    // Ombre portée
    graphics.fillStyle(0x000000, 0.3);
    graphics.fillRect(-width / 2 + shadowOffset, -height / 2 + shadowOffset, width, height);

    // Piliers sous le pont (si élévation significative)
    if (elevation > 20) {
      graphics.fillStyle(0x757575);
      const pillarWidth = 8;
      const pillarSpacing = width / 4;
      for (let i = -1; i <= 1; i++) {
        const px = i * pillarSpacing;
        graphics.fillRect(px - pillarWidth / 2, -height / 2, pillarWidth, shadowOffset * 2);
      }
    }

    // Surface du pont (bleu foncé)
    graphics.fillStyle(0x3F51B5);
    graphics.fillRect(-width / 2, -height / 2, width, height);

    // Lignes de route sur le pont
    graphics.lineStyle(2, 0xFFFFFF, 0.6);
    graphics.beginPath();
    graphics.moveTo(-width / 2, 0);
    graphics.lineTo(width / 2, 0);
    graphics.strokePath();

    // Bordures du pont
    graphics.lineStyle(2, 0x1A237E, 0.8);
    graphics.strokeRect(-width / 2, -height / 2, width, height);

    // Garde-fous
    graphics.lineStyle(3, 0x9FA8DA, 0.7);
    graphics.beginPath();
    graphics.moveTo(-width / 2, -height / 2);
    graphics.lineTo(width / 2, -height / 2);
    graphics.strokePath();
    graphics.beginPath();
    graphics.moveTo(-width / 2, height / 2);
    graphics.lineTo(width / 2, height / 2);
    graphics.strokePath();

    // Indicateur d'élévation
    const elevText = scene.add.text(0, 0, `↑${elevation}`, {
      fontSize: '14px',
      color: '#FFFFFF',
      fontStyle: 'bold'
    });
    elevText.setOrigin(0.5);

    container.add([graphics, elevText]);
    container.setRotation(Phaser.Math.DegToRad(rotation));
    container.setDepth(3);

    return container;
  }

  /**
   * Crée une plateforme surélevée
   */
  static createPlatform(
    scene: Phaser.Scene,
    x: number,
    y: number,
    width: number,
    height: number,
    elevation: number,
    rotation: number
  ): Phaser.GameObjects.Container {
    const container = scene.add.container(x, y);
    const graphics = scene.add.graphics();

    // Offset basé sur l'élévation pour effet 3D
    const shadowOffset = Math.min(elevation / 5, 10);

    // Ombre portée
    graphics.fillStyle(0x000000, 0.25);
    graphics.fillRect(-width / 2 + shadowOffset, -height / 2 + shadowOffset, width, height);

    // Côtés de la plateforme (effet 3D)
    if (elevation > 10) {
      // Côté droit
      graphics.fillStyle(0x5D4037);
      graphics.beginPath();
      graphics.moveTo(width / 2, -height / 2);
      graphics.lineTo(width / 2 + shadowOffset, -height / 2 + shadowOffset);
      graphics.lineTo(width / 2 + shadowOffset, height / 2 + shadowOffset);
      graphics.lineTo(width / 2, height / 2);
      graphics.closePath();
      graphics.fillPath();

      // Côté bas
      graphics.fillStyle(0x4E342E);
      graphics.beginPath();
      graphics.moveTo(-width / 2, height / 2);
      graphics.lineTo(-width / 2 + shadowOffset, height / 2 + shadowOffset);
      graphics.lineTo(width / 2 + shadowOffset, height / 2 + shadowOffset);
      graphics.lineTo(width / 2, height / 2);
      graphics.closePath();
      graphics.fillPath();
    }

    // Surface de la plateforme (marron)
    graphics.fillStyle(0x795548);
    graphics.fillRect(-width / 2, -height / 2, width, height);

    // Texture bois (lignes)
    graphics.lineStyle(1, 0x6D4C41, 0.5);
    const lineCount = Math.floor(height / 15);
    for (let i = 0; i < lineCount; i++) {
      const ly = -height / 2 + i * 15;
      graphics.beginPath();
      graphics.moveTo(-width / 2, ly);
      graphics.lineTo(width / 2, ly);
      graphics.strokePath();
    }

    // Bordure
    graphics.lineStyle(2, 0x3E2723, 0.8);
    graphics.strokeRect(-width / 2, -height / 2, width, height);

    // Indicateur d'élévation
    const elevText = scene.add.text(0, 0, `↑${elevation}`, {
      fontSize: '12px',
      color: '#FFFFFF',
      fontStyle: 'bold',
      backgroundColor: '#00000080'
    });
    elevText.setOrigin(0.5);
    elevText.setPadding(2, 2, 2, 2);

    container.add([graphics, elevText]);
    container.setRotation(Phaser.Math.DegToRad(rotation));
    container.setDepth(2);

    return container;
  }
}

