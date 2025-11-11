/**
 * Script pour créer des assets placeholder temporaires
 * Permet de tester le jeu sans avoir téléchargé le Racing Pack
 * 
 * Usage: node scripts/create-placeholder-assets.js
 */

import fs from 'fs';
import path from 'path';

// Créer la structure de dossiers si elle n'existe pas
const dirs = [
  'public/assets/sprites/vehicles',
  'public/assets/sprites/environment',
  'public/assets/sprites/obstacles',
  'public/assets/sprites/parking'
];

dirs.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`✓ Créé: ${dir}`);
  }
});

// Créer un fichier README dans chaque dossier
const readmeContent = `# Placez vos sprites du Racing Pack ici

Téléchargez le Racing Pack depuis: https://kenney.nl/assets/racing-pack

Pour des instructions détaillées, consultez ASSETS_GUIDE.md à la racine du projet.
`;

dirs.forEach(dir => {
  const readmePath = path.join(dir, 'README.md');
  if (!fs.existsSync(readmePath)) {
    fs.writeFileSync(readmePath, readmeContent);
    console.log(`✓ README créé dans: ${dir}`);
  }
});

console.log('\n✅ Structure de dossiers créée avec succès!');
console.log('\n📝 Prochaine étape:');
console.log('   1. Téléchargez le Racing Pack: https://kenney.nl/assets/racing-pack');
console.log('   2. Placez les sprites dans les dossiers appropriés');
console.log('   3. Consultez ASSETS_GUIDE.md pour plus d\'informations\n');

