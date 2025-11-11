/**
 * Serveur local simple pour l'éditeur de niveaux
 * Permet de sauvegarder et charger les niveaux
 */

import express from 'express';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3002; // Changé de 3001 à 3002 pour éviter conflit avec Vite

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Dossier des niveaux
const LEVELS_DIR = path.join(__dirname, 'public', 'assets', 'levels');

// Lister tous les niveaux disponibles
app.get('/api/levels', async (req, res) => {
  try {
    const files = await fs.readdir(LEVELS_DIR);
    const levelFiles = files.filter(f => f.endsWith('.json'));
    res.json({ levels: levelFiles });
  } catch (error) {
    console.error('Erreur lors de la lecture des niveaux:', error);
    res.status(500).json({ error: 'Impossible de lire les niveaux' });
  }
});

// Charger un niveau spécifique
app.get('/api/levels/:filename', async (req, res) => {
  try {
    const filepath = path.join(LEVELS_DIR, req.params.filename);
    const content = await fs.readFile(filepath, 'utf-8');
    res.json({ data: JSON.parse(content), filename: req.params.filename });
  } catch (error) {
    console.error('Erreur lors de la lecture du niveau:', error);
    res.status(500).json({ error: 'Impossible de lire le niveau' });
  }
});

// Sauvegarder un niveau
app.post('/api/levels/:filename', async (req, res) => {
  try {
    const filepath = path.join(LEVELS_DIR, req.params.filename);
    const content = JSON.stringify(req.body, null, 2);
    await fs.writeFile(filepath, content, 'utf-8');
    console.log(`✓ Niveau sauvegardé: ${req.params.filename}`);
    res.json({ success: true, message: 'Niveau sauvegardé avec succès' });
  } catch (error) {
    console.error('Erreur lors de la sauvegarde du niveau:', error);
    res.status(500).json({ error: 'Impossible de sauvegarder le niveau' });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Serveur de l'éditeur démarré sur http://localhost:${PORT}`);
  console.log(`📁 Dossier des niveaux: ${LEVELS_DIR}`);
});

