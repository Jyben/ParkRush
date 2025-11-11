# Assets & Sprites (Kenney Racing Pack)

Le jeu peut afficher des sprites (Racing Pack de Kenney) avec fallback automatique vers des graphismes procéduraux si un sprite manque.

## Démarrage en 5 minutes

1) Télécharger: https://kenney.nl/assets/racing-pack

2) Organiser les fichiers

```bash
node scripts/create-placeholder-assets.js
```

Placez les fichiers dans `public/assets/sprites/` (extrait minimal recommandé):

```
public/assets/sprites/
├── vehicles/
│   └── car_blue_1.png          # voiture
├── obstacles/
│   ├── cone_traffic.png        # cône
│   └── barrier.png             # barrière (optionnel)
├── parking/
│   └── parking_spot.png        # marquage parking
└── environment/
    ├── road_asphalt.png        # route (optionnel)
    └── grass.png               # herbe (optionnel)
```

3) Activer dans `src/config/GameConfig.ts`

```ts
assets: {
  useSprites: true,
  fallbackToProcedural: true,
}
```

## Réglages d’échelle

Dans `GameConfig.ts`:

```ts
car: { spriteScale: 0.5 }
parking: { spriteScale: 0.8 }
obstacle: { coneScale: 0.4, barrierScale: 0.6, wallScale: 0.5 }
```

## Diagnostic & fallback

Console:

```
✓ Sprite chargé (car, parking, route)
⚠️ Asset non trouvé → fallback procédural
```

## Personnalisation

- Renommez vos fichiers pour correspondre aux noms attendus
- Ou modifiez les chemins dans `src/utils/AssetManager.ts`

## Résolution de problèmes

- Les sprites ne s’affichent pas: vérifier `useSprites: true`, chemins, fichiers présents
- Taille incorrecte: ajuster `spriteScale` (0.3, 0.5, 0.8, 1.0…)


