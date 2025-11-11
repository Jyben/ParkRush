# Guide de migration vers le système d'assets

## Vue d'ensemble

Ce document explique les changements apportés au code pour supporter les sprites du Racing Pack.

## Fichiers modifiés

### 1. Configuration (`src/config/GameConfig.ts`)

**Ajouts** :
- Section `assets` avec options `useSprites` et `fallbackToProcedural`
- Propriétés `spriteScale` pour chaque type d'élément
- Section `environment` pour la configuration du fond

### 2. Scène de démarrage (`src/scenes/BootScene.ts`)

**Changements** :
- Import de `AssetManager` et `GameConfig`
- Appel à `AssetManager.loadAssets(this)` dans `preload()`
- Gestion des erreurs de chargement avec messages informatifs
- Logs de diagnostic dans `create()`

### 3. Entité Voiture (`src/entities/Car.ts`)

**Changements** :
- `sprite` : `Phaser.GameObjects.Rectangle` → `Phaser.GameObjects.Image`
- Nouvelle propriété `isUsingSprite` pour tracking
- Logique conditionnelle : sprite ou fallback procédural
- Nouvelle méthode `isUsingSpriteAsset()`

**Comportement** :
```typescript
if (sprites activés ET sprite existe) {
  → Charger sprite Racing Pack
} else if (fallback activé) {
  → Utiliser graphique procédural
} else {
  → Placeholder simple
}
```

### 4. Zone de parking (`src/entities/ParkingZone.ts`)

**Changements** :
- Nouvelle propriété `visual` pour le rendu (sprite ou graphics)
- Séparation entre visuel et zone interactive
- Animation de brillance appliquée au bon objet selon le type
- Nouvelle méthode `isUsingSpriteAsset()`

### 5. Chargeur de niveau (`src/utils/LevelLoader.ts`)

**Changements** :
- Nouveaux arrays `wallVisuals` et `obstacleVisuals` pour tracking
- Méthodes `createWall()` et `createObstacle()` reécrites
- Logique sprite/fallback pour chaque obstacle
- Nettoyage des visuels dans `clearLevel()`

### 6. Scène de jeu (`src/scenes/GameScene.ts`)

**Changements** :
- Nouvelle méthode `createRoadBackground()`
- Support des tuiles répétées (TileSprite) pour la route
- Tracking des tuiles dans `roadTiles` array
- Nouvelle méthode `shutdown()` pour le nettoyage

### 7. Graphiques procéduraux (`src/utils/SimpleGraphics.ts`)

**Changements** :
- Ajout d'annotations `@deprecated` sur les fonctions principales
- Note en en-tête expliquant le rôle de fallback
- **Aucune modification fonctionnelle** - tout reste compatible

## Nouveaux fichiers

### 1. `src/utils/AssetManager.ts`

**Responsabilités** :
- Configuration centralisée des assets
- Chargement automatique des sprites
- Méthodes helper pour récupérer les clés d'assets
- Fonction `createSprite()` avec fallback automatique

**API principale** :
```typescript
AssetManager.loadAssets(scene)           // Charger tous les assets
AssetManager.getPlayerCarKey()           // Obtenir la clé du sprite voiture
AssetManager.createSprite(...)           // Créer un sprite avec fallback
```

### 2. `public/assets/sprites/README.md`

Instructions pour organiser les fichiers du Racing Pack.

### 3. `ASSETS_GUIDE.md`

Documentation complète pour l'utilisateur final.

### 4. `docs/VISUAL_ADJUSTMENTS.md`

Guide technique des ajustements visuels.

### 5. `scripts/create-placeholder-assets.js`

Script Node.js pour créer la structure de dossiers.

## Rétrocompatibilité

✅ **Le code reste 100% compatible** avec l'ancienne version :

- Si `useSprites: false` → Comportement identique à avant
- Si `useSprites: true` mais assets manquants → Fallback automatique
- Les graphiques procéduraux sont toujours disponibles

## Migration d'un projet existant

### Étape 1 : Mettre à jour la configuration

```typescript
// Dans GameConfig.ts
assets: {
  useSprites: false,  // ← Commencer par false pour tester
  fallbackToProcedural: true,
}
```

### Étape 2 : Tester sans assets

Lancez le jeu. Il devrait fonctionner exactement comme avant.

### Étape 3 : Activer les sprites

```typescript
assets: {
  useSprites: true,  // ← Activer
  fallbackToProcedural: true,
}
```

### Étape 4 : Ajouter les assets progressivement

1. Commencez par la voiture
2. Ajoutez les obstacles
3. Ajoutez la zone de parking
4. Ajoutez les tuiles de route

À chaque étape, vérifiez les logs de la console pour confirmer le chargement.

## Points d'attention

### Types TypeScript

Si vous avez des extensions personnalisées de `Car` ou `ParkingZone`, notez les changements de types :

```typescript
// Ancien
private sprite: Phaser.GameObjects.Rectangle;

// Nouveau
private sprite: Phaser.GameObjects.Image;
```

### Hitbox physiques

Les hitbox Matter.js **n'ont pas changé**. Seul le visuel est affecté par les sprites.

### Profondeur des objets

L'ordre de rendu (z-index) peut nécessiter des ajustements si vos sprites ont des tailles différentes.

## Rollback

Pour revenir à l'ancien système :

```typescript
// GameConfig.ts
assets: {
  useSprites: false,
  fallbackToProcedural: true,
}
```

Tout redevient comme avant, sans aucune modification de code nécessaire.

## Support

Pour toute question ou problème :

1. Vérifiez `ASSETS_GUIDE.md` pour l'utilisation
2. Vérifiez `VISUAL_ADJUSTMENTS.md` pour les ajustements
3. Consultez les logs de la console du navigateur
4. Activez le mode debug physique si nécessaire

