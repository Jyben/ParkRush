# ParkRush – Vue d’ensemble

ParkRush est un jeu d’arcade 2D (TypeScript + Phaser 3 + Matter.js) où l’objectif est de garer une voiture dans une zone de parking sans heurter les obstacles. Le projet fonctionne dans le navigateur et peut être installé comme PWA.

## Installation rapide

```bash
npm install
npm run dev
```

Par défaut, le jeu est disponible sur `http://localhost:5173` (ou `:3000` selon votre config Vite).

## Structure du projet (résumé)

```
ParkRush/
├── public/                # Fichiers statiques (manifest, service worker, assets)
│   └── assets/
│       ├── levels/        # Niveaux JSON
│       └── sprites/       # Sprites (optionnels)
├── src/
│   ├── config/            # GameConfig.ts (réglages)
│   ├── entities/          # Car, ParkingZone
│   ├── scenes/            # BootScene, GameScene, MenuScene
│   └── utils/             # AssetManager, LevelLoader, etc.
├── editor/                # Éditeur de niveaux (UI web)
└── docs/                  # Documentation consolidée
```

## Démarrer le jeu

```bash
npm run dev
```

Paramètres clés dans `src/config/GameConfig.ts` (vitesse, échelles de sprites, etc.).

## Éditeur de niveaux

- Guide complet: `docs/Editor.md`
- Exportez en JSON puis placez le fichier dans `public/assets/levels/`.

## Sprites & Assets (optionnels)

Le jeu peut utiliser les sprites du Kenney Racing Pack avec fallback procédural.

- Démarrage en 5 minutes, organisation des fichiers et réglages: `docs/Assets.md`

## PWA & Déploiement

- PWA activée (manifest + service worker)
- Déploiement statique possible (Netlify, Vercel, GitHub Pages)

## Références

- Éditeur: `docs/Editor.md`
- Assets & Sprites: `docs/Assets.md`
- Spécifications de gameplay: `docs/Spec.md`

Bon jeu ! 🚗💨


