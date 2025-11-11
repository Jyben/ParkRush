# 🚗 ParkRush

Un jeu de parking arcade 2D inspiré de "You Suck at Parking", développé avec TypeScript, Phaser 3 et Matter.js.

## 🎮 Gameplay

Garez votre voiture dans la zone verte sans percuter les murs ! La voiture accélère automatiquement, vous contrôlez uniquement la direction et le freinage.

### Contrôles

**Desktop:**
- `←` / `→` ou `A` / `D` : Tourner à gauche/droite
- `Espace` : Freiner

**Mobile:**
- Boutons tactiles `◀` `▶` : Tourner
- Bouton `■` : Freiner

## 🚀 Installation et lancement

### Prérequis

- Node.js 18+ (recommandé)
- npm ou yarn

### Installation

```bash
npm install
```

### Développement

```bash
npm run dev
```

Le jeu sera accessible sur `http://localhost:3000`

### Build de production

```bash
npm run build
```

Les fichiers optimisés seront générés dans le dossier `dist/`.

### Preview de production

```bash
npm run preview
```

## 📁 Structure du projet

```
ParkRush/
├── public/                      # Fichiers statiques
│   ├── assets/
│   │   ├── levels/             # Fichiers JSON des niveaux
│   │   │   ├── level1.json
│   │   │   ├── level2.json
│   │   │   └── level3.json
│   │   └── sprites/            # Sprites du Racing Pack (optionnel)
│   │       ├── vehicles/
│   │       ├── environment/
│   │       ├── obstacles/
│   │       └── parking/
│   ├── manifest.json           # Manifest PWA
│   ├── service-worker.js       # Service Worker pour PWA
│   └── icon*.png               # Icônes PWA
├── src/
│   ├── config/
│   │   └── GameConfig.ts       # Configuration globale du jeu
│   ├── entities/
│   │   ├── Car.ts              # Classe de la voiture
│   │   └── ParkingZone.ts      # Classe de la zone de parking
│   ├── scenes/
│   │   ├── BootScene.ts        # Scène de chargement
│   │   ├── MenuScene.ts        # Menu principal
│   │   └── GameScene.ts        # Scène de jeu principale
│   ├── utils/
│   │   ├── AssetManager.ts     # Gestionnaire d'assets
│   │   ├── LevelLoader.ts      # Chargeur de niveaux
│   │   ├── SimpleGraphics.ts   # Graphiques procéduraux
│   │   ├── SoundManager.ts     # Gestionnaire de sons
│   │   └── UIManager.ts        # Gestionnaire d'interface
│   └── main.ts                 # Point d'entrée
├── docs/                        # Documentation
│   ├── README.md               # Vue d’ensemble
│   ├── Editor.md               # Guide éditeur de niveaux
│   ├── Assets.md               # Sprites & assets (Kenney)
│   ├── VISUAL_ADJUSTMENTS.md   # Guide des ajustements visuels
│   └── MIGRATION_GUIDE.md      # Guide de migration
├── scripts/
│   └── create-placeholder-assets.js  # Script d'aide assets
├── index.html                  # Page HTML principale
├── (docs/Assets.md)            # Guide d'utilisation des assets
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 🛠️ Éditeur de niveaux

**Nouvelle fonctionnalité !** ParkRush dispose maintenant d'un éditeur de niveaux visuel intégré.

### Lancement de l'éditeur

```bash
npm run dev:editor
```

Ou accédez à `http://localhost:3000/editor/` après avoir lancé `npm run dev`.

### Fonctionnalités de l'éditeur

- ✅ Interface drag & drop intuitive
- ✅ Éléments de base : murs, obstacles, parking, point de départ
- ✅ Éléments avancés : rampes, ponts, plateformes surélevées
- ✅ Propriétés éditables (position, taille, rotation, élévation)
- ✅ Grille magnétique et zoom
- ✅ Undo/Redo, copier/coller
- ✅ Export/Import JSON
- ✅ Support des sprites Kenney Racing Pack

Consultez le [guide complet de l'éditeur](docs/Editor.md) pour plus de détails.

## 🗺️ Créer un nouveau niveau

### Méthode 1 : Utiliser l'éditeur (recommandé)

1. Lancez l'éditeur : `npm run dev:editor`
2. Créez votre niveau visuellement
3. Exportez en JSON
4. Placez le fichier dans `public/assets/levels/`
5. Intégrez-le dans le jeu (voir section Intégration ci-dessous)

### Méthode 2 : Édition manuelle JSON

Les niveaux sont définis dans des fichiers JSON dans `public/assets/levels/`.

### Format d'un niveau

```json
{
  "name": "Nom du niveau",
  "start": {
    "x": 360,
    "y": 1100
  },
  "parking": {
    "x": 360,
    "y": 300,
    "width": 120,
    "height": 160
  },
  "walls": [
    {
      "x": 180,
      "y": 640,
      "width": 40,
      "height": 1280
    }
  ],
  "obstacles": [
    {
      "x": 280,
      "y": 950,
      "radius": 25
    }
  ]
}
```

### Propriétés

- **start**: Position de départ de la voiture (x, y)
- **parking**: Zone de parking (x, y, width, height)
- **walls**: Tableau de murs rectangulaires
- **obstacles**: Tableau d'obstacles circulaires (cônes)
- **ramps**: Rampes inclinées (angle: 0-45°)
- **bridges**: Ponts surélevés (elevation: hauteur au-dessus du sol)
- **platforms**: Plateformes surélevées

### Intégration dans le jeu

1. Placez le fichier JSON dans `public/assets/levels/levelX.json`
2. Chargez le niveau dans `src/scenes/BootScene.ts`:

```typescript
this.load.json('levelX', '/assets/levels/levelX.json');
```

3. Mettez à jour le nombre de niveaux dans `src/config/GameConfig.ts`:

```typescript
levels: {
  count: X, // Nouveau nombre total
}
```

## ⚙️ Configuration

Modifiez `src/config/GameConfig.ts` pour ajuster:

- Vitesse et accélération de la voiture
- Taille des boutons mobiles
- Couleurs des éléments
- Seuil de vitesse pour valider le parking

## 📱 PWA (Progressive Web App)

Le jeu est installable comme une application:

1. Ouvrez le jeu dans Chrome/Edge sur mobile ou desktop
2. Utilisez l'option "Installer l'application" ou "Ajouter à l'écran d'accueil"
3. Lancez l'application depuis votre écran d'accueil

### Service Worker

Le service worker cache automatiquement:
- Les fichiers HTML, CSS et JS
- Les niveaux JSON
- Les assets statiques

## 📦 Build natif avec Capacitor (optionnel)

Pour créer une application native iOS/Android:

### Installation de Capacitor

```bash
npm install @capacitor/core @capacitor/cli
npm install @capacitor/android @capacitor/ios
npx cap init
```

### Configuration

```bash
# Build le projet
npm run build

# Ajouter les plateformes
npx cap add android
npx cap add ios

# Synchroniser les fichiers
npx cap sync

# Ouvrir dans l'IDE natif
npx cap open android
npx cap open ios
```

### Build Android

Nécessite Android Studio installé:

```bash
npx cap open android
# Puis Build > Generate Signed Bundle / APK dans Android Studio
```

### Build iOS

Nécessite Xcode (macOS uniquement):

```bash
npx cap open ios
# Puis utilisez Xcode pour build et signer l'app
```

## 🎨 Assets

### Mode par défaut (Graphiques procéduraux)

Le jeu utilise des formes géométriques simples générées programmatiquement:
- Rectangle bleu pour la voiture
- Rectangle vert pour la zone de parking
- Rectangles gris pour les murs
- Triangles orange pour les cônes

Aucun asset externe n'est requis, gardant le bundle léger (<5MB).

### Mode Sprites (Racing Pack de Kenney) - **NOUVEAU** ✨

Le jeu supporte maintenant les sprites professionnels du **Racing Pack de Kenney** !

#### Installation rapide

1. Téléchargez le [Racing Pack](https://kenney.nl/assets/racing-pack) (gratuit, licence CC0)
2. Extrayez et placez les fichiers dans `public/assets/sprites/`
3. Activez les sprites dans `src/config/GameConfig.ts`:

```typescript
assets: {
  useSprites: true,              // Active les sprites
  fallbackToProcedural: true,    // Fallback automatique si sprite manquant
}
```

#### Documentation complète

- **[📖 Guide d'utilisation des assets](docs/Assets.md)** - Installation et configuration
- **[🎨 Guide des ajustements visuels](docs/VISUAL_ADJUSTMENTS.md)** - Échelles, ombres, couleurs
- **[🔄 Guide de migration](docs/MIGRATION_GUIDE.md)** - Changements techniques

#### Structure des assets

```
public/assets/sprites/
├── vehicles/       # Sprites de voitures
├── environment/    # Routes, herbe, marquages
├── obstacles/      # Cônes, barrières, murs
└── parking/        # Marquages de parking
```

#### Avantages des sprites

- ✅ Graphismes professionnels de qualité
- ✅ Fallback automatique vers le mode procédural
- ✅ 100% rétrocompatible
- ✅ Licence CC0 (utilisation libre)
- ✅ Facilement personnalisable

#### Script d'aide

Pour créer la structure de dossiers :

```bash
node scripts/create-placeholder-assets.js
```

## 🐛 Débogage

Pour activer le mode debug de Matter.js, modifiez `src/main.ts`:

```typescript
matter: {
  gravity: { x: 0, y: 0 },
  debug: true, // Affiche les corps physiques
}
```

## 🚀 Déploiement

### Netlify

1. Connectez votre repo GitHub
2. Configuration build:
   - Build command: `npm run build`
   - Publish directory: `dist`

### Vercel

```bash
npm install -g vercel
vercel
```

### GitHub Pages

```bash
# Ajoutez dans vite.config.ts:
base: '/nom-du-repo/'

# Build et déploiement
npm run build
# Uploadez le contenu de dist/ vers la branche gh-pages
```

## 🔧 Technologies utilisées

- **TypeScript**: Langage fortement typé
- **Phaser 3**: Framework de jeu 2D
- **Matter.js**: Moteur physique 2D (intégré à Phaser)
- **Vite**: Build tool moderne et rapide
- **PWA**: Service Worker et Manifest pour installation

## 📝 License

Ce projet est libre d'utilisation à des fins éducatives et personnelles.

## 🤝 Contribution

Les contributions sont les bienvenues ! N'hésitez pas à:
- Créer des nouveaux niveaux
- Améliorer les graphismes
- Ajouter de nouvelles fonctionnalités
- Corriger des bugs

## 🎯 Roadmap

- [x] Support des sprites du Racing Pack
- [x] Système d'assets avec fallback automatique
- [ ] Système de score et chronomètre
- [ ] Meilleurs temps/scores
- [ ] Plus de niveaux
- [ ] Power-ups (ralentissement temporaire, etc.)
- [ ] Mode multijoueur local
- [ ] Sons et musique améliorés
- [ ] Effets de particules avancés
- [ ] Éditeur de niveaux intégré

Amusez-vous bien ! 🚗💨

