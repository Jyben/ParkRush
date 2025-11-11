# Éditeur de niveaux

L’éditeur de niveaux ParkRush est une interface web pour créer/modifier des niveaux, puis les exporter en JSON pour le jeu.

## Démarrage rapide

```bash
# 1) (optionnel) serveur de sauvegarde pour l’éditeur
npm run dev:editor-server

# 2) lancer l’éditeur
npm run dev:editor
```

- Accès: `http://localhost:5173/editor/` (ou `:3000` selon Vite)
- Pour tester le niveau dans le jeu: `npm run dev` puis ouvrez le jeu et sélectionnez votre niveau

## Outils & éléments

- Sélection: choisir/déplacer/éditer
- Point de départ (🏁): position initiale de la voiture (unique)
- Zone de parking (🅿️): objectif (unique)
- Murs (🧱): obstacles rectangulaires
- Obstacles (🚧): cônes (rayon)
- Avancés: rampes (angle), ponts et plateformes (élévation)

## Interface

- Sidebar gauche: outils, options (grille, zoom)
- Canvas central: 720×1280, pose des éléments
- Sidebar droite: propriétés (position, taille, rotation, angle/élévation)

## Export / Import

- Exporter JSON → placez le fichier dans `public/assets/levels/`
- Importer JSON → charge un niveau existant dans l’éditeur

## Intégration dans le jeu

1. Exporter le niveau depuis l’éditeur
2. Copier dans `public/assets/levels/levelX.json`
3. Charger le niveau dans `src/scenes/BootScene.ts`:
   ```ts
   this.load.json('levelX', '/assets/levels/levelX.json');
   ```
4. Mettre à jour le compteur dans `src/config/GameConfig.ts`:
   ```ts
   levels: { count: X }
   ```

## Raccourcis utiles

- Suppr: supprimer l’élément
- Ctrl+C / Ctrl+V: copier/coller
- Ctrl+Z / Ctrl+Y: annuler/refaire
- Échap: désélectionner

## Conseils rapides

- Commencez par poser le fond (herbe), puis la route, ensuite murs/obstacles et déco
- Gardez des couloirs ≥ 80px et un parking ~120×160px
- Testez la jouabilité (chemin viable, difficulté progressive)

Bon level design ! 🎨🏎️


