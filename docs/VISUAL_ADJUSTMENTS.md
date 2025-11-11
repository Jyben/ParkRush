# Guide des ajustements visuels

## Échelles des sprites

Les sprites du Racing Pack peuvent avoir des tailles différentes. Voici comment ajuster leur échelle :

### Dans GameConfig.ts

```typescript
car: {
  spriteScale: 0.5,    // Ajuster entre 0.1 et 2.0
}

parking: {
  spriteScale: 0.8,    // Ajuster pour correspondre à la taille de la zone
}

obstacle: {
  coneScale: 0.4,      // Cônes de signalisation
  barrierScale: 0.6,   // Barrières
  wallScale: 0.5,      // Murs
}
```

### Dimensions physiques

Les dimensions physiques (hitbox) sont définies dans `GameConfig.ts` :

```typescript
car: {
  width: 30,   // Largeur de la hitbox
  height: 50,  // Hauteur de la hitbox
}
```

**Important** : Les dimensions physiques sont indépendantes de l'échelle visuelle du sprite !

## Ombres portées

### Voiture

L'ombre de la voiture est créée dans `src/entities/Car.ts` :

```typescript
this.shadow = scene.add.ellipse(
  x + 8,                        // Décalage X (lumière venant du haut-gauche)
  y + 10,                       // Décalage Y
  GameConfig.car.width * 0.9,   // Largeur de l'ombre
  GameConfig.car.height * 0.35, // Hauteur de l'ombre
  0x000000,                     // Noir
  0.2                           // Opacité (20%)
);
```

**Ajustements recommandés** :
- Sprites plus grands → Augmenter les dimensions de l'ombre
- Lumière différente → Modifier les décalages X/Y
- Ombre plus marquée → Augmenter l'opacité (0.3-0.4)

### Obstacles

Les ombres des obstacles sont intégrées dans les graphiques procéduraux. Si vous utilisez des sprites, les ombres peuvent être ajoutées manuellement dans `LevelLoader.ts`.

## Profondeur (Z-Index)

Les objets sont empilés selon leur profondeur :

```
Profondeur -2: Fond (herbe/terrain)
Profondeur -1: Route
Profondeur 0:  Par défaut
Profondeur 1:  Zone de parking
Profondeur 2:  Obstacles (murs, cônes)
Profondeur 3:  Voiture
Profondeur 1000: UI (boutons)
```

Modifiez avec `.setDepth(valeur)` si nécessaire.

## Cohérence des couleurs

### Teintes des sprites

Pour harmoniser les couleurs des sprites avec votre palette :

```typescript
sprite.setTint(0xFF0000);  // Teinte rouge
sprite.setAlpha(0.8);       // Opacité 80%
```

### Palette actuelle

```typescript
// Voiture (procédural)
color: 0x26C6DA,  // Bleu turquoise

// Parking (procédural)
color: 0x66BB6A,  // Vert doux

// Obstacles (procédural)
wallColor: 0xBDBDBD,  // Gris chaud clair
coneColor: 0xFF9800,  // Orange saturé

// Environnement
grassColor: 0xA5D6A7,  // Vert herbe
```

## Effets visuels

### Lignes de vitesse

Les lignes de vitesse s'affichent automatiquement au-delà d'une certaine vitesse. Pour ajuster :

Dans `src/entities/Car.ts` :

```typescript
if (speed > 3) {  // Seuil de vitesse (modifier ici)
  // Dessin des lignes...
}
```

### Feux de freinage

Position et taille dans `src/entities/Car.ts` :

```typescript
this.brakeLight = scene.add.rectangle(
  x,
  y + GameConfig.car.height / 2 - 5,  // Position arrière
  GameConfig.car.width - 10,           // Largeur
  5,                                   // Hauteur
  0xFF5252,                            // Couleur rouge
  0                                    // Alpha initial (invisible)
);
```

### Animation de pulsation (parking)

Dans `src/entities/ParkingZone.ts` :

```typescript
this.glowTween = this.scene.tweens.add({
  targets: target,
  alpha: { from: 0.7, to: 1.0 },  // Opacité min/max
  duration: 1000,                  // Durée (ms)
  yoyo: true,                      // Aller-retour
  repeat: -1,                      // Infini
  ease: 'Sine.easeInOut',
});
```

## Optimisation des performances

### Utiliser des spritesheets

Pour de meilleures performances, combinez plusieurs sprites en une seule image (spritesheet) :

```typescript
this.load.spritesheet('vehicles', 'assets/vehicles.png', {
  frameWidth: 64,
  frameHeight: 64
});
```

### Limiter les effets

Si le jeu est lent :
- Réduisez les lignes de vitesse
- Désactivez les ombres portées
- Utilisez moins de particules

## Exemples d'ajustement

### Sprite de voiture trop grand

```typescript
// Dans GameConfig.ts
car: {
  spriteScale: 0.3,  // Réduire à 30%
}
```

### Ombre de voiture mal positionnée

```typescript
// Dans Car.ts, modifier les décalages
this.shadow = scene.add.ellipse(
  x + 12,  // Décalage horizontal augmenté
  y + 15,  // Décalage vertical augmenté
  // ...
);
```

### Zone de parking trop claire

```typescript
// Dans GameConfig.ts
parking: {
  alpha: 0.5,  // Réduire l'opacité
}

// Ou dans ParkingZone.ts, modifier la teinte
this.visual.setTint(0x44AA44);  // Plus foncé
```

## Outils de debug

Pour afficher les hitbox physiques :

Dans `src/main.ts` :

```typescript
physics: {
  default: 'matter',
  matter: {
    debug: true,  // ← Activer ici
  },
},
```

Cela affiche les corps physiques en overlay pour vérifier l'alignement avec les sprites.

