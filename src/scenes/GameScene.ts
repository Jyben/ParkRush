import Phaser from 'phaser';
import { Car } from '../entities/Car';
import { ParkingZone } from '../entities/ParkingZone';
import { LevelLoader } from '../utils/LevelLoader';
import { UIManager } from '../utils/UIManager';
import { SoundManager } from '../utils/SoundManager';
import { SimpleGraphics } from '../utils/SimpleGraphics';
import { DecorationManager } from '../utils/DecorationManager';
import { ElevationManager } from '../utils/ElevationManager';
import { GameConfig } from '../config/GameConfig';

/**
 * Scène principale du jeu
 */
export class GameScene extends Phaser.Scene {
  private car!: Car;
  private parkingZone!: ParkingZone;
  private levelLoader!: LevelLoader;
  private uiManager!: UIManager;
  private soundManager!: SoundManager;
  private decorationManager!: DecorationManager;
  private elevationManager!: ElevationManager;
  private currentLevel: number = 1;
  private isGameOver: boolean = false;
  private startPosition: { x: number; y: number } = { x: 360, y: 1100 };
  private roadTiles: Phaser.GameObjects.TileSprite[] = [];
  private levelObjects: any;
  private grassBackground?: Phaser.GameObjects.TileSprite;
  private lastAltitudeLog: { elevation: number; surface: string | null } = { elevation: 0, surface: null };

  constructor() {
    super({ key: 'GameScene' });
  }

  init(data: { level: number }): void {
    this.currentLevel = data.level || 1;
    this.isGameOver = false;
  }

  create(): void {
    // Initialiser les gestionnaires
    this.levelLoader = new LevelLoader(this);
    this.soundManager = new SoundManager(this);
    this.decorationManager = new DecorationManager(this);
    this.elevationManager = new ElevationManager(this);

    // Charger le niveau actuel (mapping logique → id de fichier)
    const levelKey = this.resolveLevelKey(this.currentLevel);
    const levelData = this.cache.json.get(levelKey);
    if (!levelData) {
      throw new Error(`Niveau introuvable: ${levelKey}`);
    }
    this.levelObjects = this.levelLoader.loadLevel(levelData);

    // Créer le fond de tuiles depuis le niveau
    this.createTiledBackground(this.levelObjects.roadTiles, this.levelObjects.grassTiles);

    // Ajouter les décorations depuis le niveau
    this.decorationManager.addDecorationsFromLevel(this.levelObjects.decorations);

    // Enregistrer les éléments avec élévation dans le gestionnaire
    if (this.levelObjects.ramps) {
      this.elevationManager.registerRamps(this.levelObjects.ramps);
    }
    if (this.levelObjects.bridges) {
      this.elevationManager.registerBridges(this.levelObjects.bridges);
    }
    if (this.levelObjects.platforms) {
      this.elevationManager.registerPlatforms(this.levelObjects.platforms);
    }

    // Récupérer la position de départ et la zone de parking
    this.startPosition = this.levelObjects.startPosition;
    const parkingData = this.levelObjects.parkingZone;

    // Créer la zone de parking
    this.parkingZone = new ParkingZone(
      this,
      parkingData.x,
      parkingData.y,
      parkingData.width,
      parkingData.height
    );

    // Créer la voiture
    this.car = new Car(this, this.startPosition.x, this.startPosition.y);

    // Configurer les collisions
    this.setupCollisions();

    // Créer l'interface utilisateur
    this.uiManager = new UIManager(this, this.currentLevel);

    // Connecter les contrôles de l'UI au car
    this.connectUIControls();

    // Configurer la caméra
    this.cameras.main.startFollow(this.car.getCameraTarget(), true, 0.1, 0.1);
    this.cameras.main.setZoom(0.8);
  }

  update(): void {
    if (this.isGameOver) return;

    // Mettre à jour l'offset de la texture d'herbe pour qu'elle reste "ancrée" dans le monde
    if (this.grassBackground) {
      const cam = this.cameras.main;
      this.grassBackground.tilePositionX = cam.scrollX;
      this.grassBackground.tilePositionY = cam.scrollY;
    }

    const carBody = this.car.getBody();
    if (carBody) {
      this.elevationManager.update(carBody);
      this.elevationManager.handleCollisions();
      this.car.setElevation(this.elevationManager.getCarElevation());
      this.logAltitudeDebug();
    }

    // Mettre à jour la voiture après l'altitude pour refléter immédiatement le changement
    this.car.update();

    // Vérifier si la voiture est dans la zone de parking
    if (this.parkingZone.checkParked(this.car)) {
      this.handleWin();
    }
  }

  private setupCollisions(): void {
    // Gérer les collisions avec les murs
    this.matter.world.on('collisionstart', (event: Phaser.Physics.Matter.Events.CollisionStartEvent) => {
      event.pairs.forEach((pair) => {
        const bodyA = pair.bodyA as MatterJS.BodyType;
        const bodyB = pair.bodyB as MatterJS.BodyType;

        // Gérer les collisions avec les rampes (pas de crash)
        if (
          (bodyA.label === 'car' && bodyB.label === 'ramp') ||
          (bodyB.label === 'car' && bodyA.label === 'ramp')
        ) {
          // Les rampes permettent de passer sans crash
          // L'élévation est gérée par ElevationManager
        }
      });
    });
  }

  private handleCrash(): void {
    if (this.isGameOver) return;
    this.isGameOver = true;

    // Son de crash
    this.soundManager.playCrash();

    // Vibration mobile
    if (navigator.vibrate) {
      navigator.vibrate(200);
    }

    // Effet visuel
    this.cameras.main.shake(300, 0.01);

    // Flash rouge
    this.cameras.main.flash(200, 255, 0, 0);

    // Afficher le message de crash
    this.uiManager.showMessage('💥 Crash !', 0xFF5252);

    // Redémarrer après un délai
    this.time.delayedCall(1500, () => {
      this.scene.restart({ level: this.currentLevel });
    });
  }

  private handleWin(): void {
    if (this.isGameOver) return;
    this.isGameOver = true;

    // Arrêter la voiture
    this.car.stop();

    // Son de succès
    this.soundManager.playSuccess();

    // Vibration mobile de succès
    if (navigator.vibrate) {
      navigator.vibrate([100, 50, 100]);
    }

    // Flash vert
    this.cameras.main.flash(300, 0, 255, 0);

    // Afficher le message de succès
    this.uiManager.showMessage('✅ Garé !', 0x4CAF50);

    // Passer au niveau suivant ou revenir au menu
    this.time.delayedCall(2000, () => {
      if (this.currentLevel < GameConfig.levels.count) {
        this.scene.restart({ level: this.currentLevel + 1 });
      } else {
        // Jeu terminé, retour au menu
        this.uiManager.showMessage('🎉 Tous les niveaux terminés !', 0xFFD700);
        this.time.delayedCall(2000, () => {
          this.scene.start('MenuScene');
        });
      }
    });
  }

  private connectUIControls(): void {
    // Les contrôles seront gérés par UIManager et transmis au car
    this.uiManager.onLeftPress(() => this.car.turnLeft(true));
    this.uiManager.onLeftRelease(() => this.car.turnLeft(false));
    this.uiManager.onRightPress(() => this.car.turnRight(true));
    this.uiManager.onRightRelease(() => this.car.turnRight(false));
    this.uiManager.onBrakePress(() => this.car.brake(true));
    this.uiManager.onBrakeRelease(() => this.car.brake(false));
  }

  public restartLevel(): void {
    this.scene.restart({ level: this.currentLevel });
  }

  private resolveLevelKey(levelNumber: number): string {
    const sequence = GameConfig.levels.sequence ?? [];
    const index = levelNumber - 1;
    const mappedId =
      sequence[index] ??
      // fallback logique si la séquence est plus courte que count
      levelNumber;
    return `level${mappedId}`;
  }

  private logAltitudeDebug(): void {
    if (!GameConfig.debug.altitude) return;

    const currentElevation = this.elevationManager.getCarElevation();
    const currentSurface = this.elevationManager.getActiveSurface();

    const elevationDelta = Math.abs(currentElevation - this.lastAltitudeLog.elevation);
    const surfaceChanged = currentSurface !== this.lastAltitudeLog.surface;

    if (elevationDelta >= 1 || surfaceChanged) {
      console.debug(
        `[Altitude] z=${currentElevation.toFixed(1)} | surface=${currentSurface ?? 'none'}`
      );
      this.lastAltitudeLog = {
        elevation: currentElevation,
        surface: currentSurface,
      };
    }
  }

  /**
   * Crée un fond de tuiles depuis les données du niveau
   */
  private createTiledBackground(
    roadTiles?: Array<{ x: number; y: number; tileKey: string; zIndex?: number }>,
    grassTiles?: Array<{ x: number; y: number; tileKey: string; zIndex?: number }>
  ): void {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Dimensions suffisantes pour couvrir l'écran visible avec marge
    // Le TileSprite se déplacera avec la caméra pour donner un effet illimité
    const bgWidth = width * 2;
    const bgHeight = height * 2;

    if (!GameConfig.assets.useSprites) {
      // Fallback : fond procédural simple
      const grassGraphics = this.add.graphics();
      grassGraphics.fillStyle(GameConfig.environment.grassColor);
      grassGraphics.fillRect(0, 0, bgWidth, bgHeight);
      grassGraphics.setDepth(-2);
      
      SimpleGraphics.createSimpleRoad(this, width, height);
      console.log('→ Fond rendu avec graphiques procéduraux (fallback)');
      return;
    }

    // Créer le fond d'herbe par défaut avec land_grass11
    // Il restera attaché à la caméra et on ajustera le tile offset pour donner l'illusion d'un monde infini
    if (this.textures.exists('grass-tile-11')) {
      this.grassBackground = this.add.tileSprite(width / 2, height / 2, bgWidth, bgHeight, 'grass-tile-11');
      this.grassBackground.setOrigin(0.5, 0.5);
      this.grassBackground.setScrollFactor(0);
      this.grassBackground.setDepth(-3);
      console.log(`✓ Fond d'herbe illimité (land_grass11) créé - suit la caméra`);
    } else {
      // Fallback ultime si grass-tile-11 n'existe pas
      const grassGraphics = this.add.graphics();
      grassGraphics.fillStyle(GameConfig.environment.grassColor);
      grassGraphics.fillRect(0, 0, bgWidth, bgHeight);
      grassGraphics.setDepth(-3);
      console.warn('⚠️ Texture grass-tile-11 non disponible, utilisation d\'un fond uni');
    }

    // Créer les tuiles d'herbe supplémentaires par-dessus le fond
    if (grassTiles && grassTiles.length > 0) {
      grassTiles.forEach((tile) => {
        if (this.textures.exists(tile.tileKey)) {
          const grassSprite = this.add.image(tile.x, tile.y, tile.tileKey);
          grassSprite.setOrigin(0, 0);
          const depth = tile.zIndex !== undefined ? tile.zIndex : -2;
          grassSprite.setDepth(depth);
          this.roadTiles.push(grassSprite as any);
        }
      });
      console.log(`✓ ${grassTiles.length} tuiles d'herbe additionnelles chargées`);
    }

    // Créer les tuiles de route
    if (roadTiles && roadTiles.length > 0) {
      roadTiles.forEach((tile) => {
        if (this.textures.exists(tile.tileKey)) {
          const roadSprite = this.add.image(tile.x, tile.y, tile.tileKey);
          roadSprite.setOrigin(0, 0);
          const depth = tile.zIndex !== undefined ? tile.zIndex : -1;
          roadSprite.setDepth(depth);
          this.roadTiles.push(roadSprite as any);
        }
      });
      console.log(`✓ ${roadTiles.length} tuiles de route chargées`);
    } else {
      // Fallback : route simple
      SimpleGraphics.createSimpleRoad(this, width, height);
    }
  }

  /**
   * Nettoie les ressources de la scène
   */
  shutdown(): void {
    // Nettoyer les tuiles de route
    this.roadTiles.forEach((tile) => tile.destroy());
    this.roadTiles = [];

    if (this.grassBackground) {
      this.grassBackground.destroy();
      this.grassBackground = undefined;
    }

    // Nettoyer les décorations
    if (this.decorationManager) {
      this.decorationManager.clear();
    }
  }
}

