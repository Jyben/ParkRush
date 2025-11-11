/**
 * Configuration globale du jeu
 */
export const GameConfig = {
  // Paramètres de la voiture
  car: {
    // Dimensions
    width: 30,
    height: 50,
    
    // Physique de base (valeurs conçues pour 60 FPS, ajustées automatiquement avec le delta)
    acceleration: 0.18,            // Incrément d'accélération par frame (à 60 FPS)
    maxSpeed: 12.5,                // Vitesse maximale (en px/frame à 60 FPS)
    drag: 0.018,                   // Taux de traînée linéaire
    
    // Direction
    turnSpeed: 0.13,               // Vitesse de rotation maximale (60 FPS)
    turnDamping: 0.83,             // Amortissement de la rotation (quand on relâche)
    
    // Adhérence
    lateralGrip: 0.8,              // Adhérence latérale normale (0-1, 1=pas de glisse)
    
    // Frein à main
    handbrake: {
      enabled: true,
      rearGripLoss: 0.32,          // Adhérence arrière quand frein activé (0-1)
      forwardDeceleration: 0.95,   // Multiplicateur vitesse avant par frame
      driftBoost: 1.4,             // Amplification de la rotation en drift
    },
    
    // Visuel
    color: 0x26C6DA,               // bleu turquoise
    spriteScale: 0.5,              // Échelle du sprite (ajustera la taille du sprite chargé)
    altitude: {
      visualLiftMultiplier: 0.65,  // Amplification visuelle de la hauteur (1 = 1px)
      scaleFactor: 0.0012,         // Réduction de l'échelle par pixel d'altitude
      minScaleMultiplier: 0.9,     // Échelle minimale relative du sprite
      shadowScaleFactor: 0.0025,   // Réduction de la taille de l'ombre par pixel d'altitude
      shadowMinScale: 0.55,        // Échelle minimale relative de l'ombre
      shadowAlphaFactor: 0.006,    // Diminution d'alpha par pixel d'altitude
      shadowAlphaMin: 0.3,         // Alpha minimum de l'ombre
      shadowAlphaMax: 0.6,         // Alpha maximum de l'ombre
    },
  },

  // Paramètres de la zone de parking
  parking: {
    color: 0x66BB6A, // vert doux
    successThreshold: 0.5, // Vitesse max pour valider le parking
    alpha: 0.7,
    // Échelle du sprite de parking
    spriteScale: 0.8,
  },

  // Paramètres des obstacles
  obstacle: {
    wallColor: 0xBDBDBD, // gris chaud clair
    coneColor: 0xFF9800, // orange saturé
    // Échelles des sprites d'obstacles
    coneScale: 0.4,
    barrierScale: 0.6,
    wallScale: 0.5,
  },

  // Paramètres de l'environnement
  environment: {
    roadTileSize: 128, // Taille des tuiles de route
    grassColor: 0xA5D6A7, // Couleur de l'herbe de fond
  },

  // Paramètres de l'interface
  ui: {
    buttonSize: 80,
    buttonMargin: 40,
    buttonAlpha: 0.6,
    buttonColor: 0x263238, // fond sombre bleuté
    buttonTextColor: '#ffffff',
  },

  // Niveaux
  levels: {
    count: 4,
    sequence: [1, 2, 3, 4] as const,
    maxTime: 60, // secondes par niveau (optionnel)
  },

  // Assets (chemins et clés)
  assets: {
    useSprites: true, // false = utiliser les graphiques procéduraux
    fallbackToProcedural: true, // Utiliser les graphiques procéduraux si sprites non disponibles
  },

  debug: {
    altitude: true,
  },
};

