/**
 * Types pour l'éditeur de niveaux ParkRush
 */

export type ElementType = 
  | 'wall' 
  | 'obstacle' 
  | 'ramp' 
  | 'bridge' 
  | 'platform' 
  | 'parking' 
  | 'start'
  | 'roadTile'
  | 'grassTile'
  | 'decoration';

export interface BaseElement {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  rotation?: number;
  sprite?: string; // Chemin relatif vers le sprite
  zIndex?: number;
}

export interface RectElement extends BaseElement {
  width: number;
  height: number;
}

export interface CircleElement extends BaseElement {
  radius: number;
}

export interface Wall extends RectElement {
  type: 'wall';
}

export interface HitboxPolygonPoint {
  x: number;
  y: number;
}

export type ObstacleHitbox =
  | { shape: 'circle'; radius: number }
  | { shape: 'rectangle'; width: number; height: number }
  | { shape: 'polygon'; points: HitboxPolygonPoint[] };

export interface Obstacle extends CircleElement {
  type: 'obstacle';
  hitbox?: ObstacleHitbox;
}

export type RampDirection = 'north' | 'south' | 'east' | 'west';

export interface Ramp extends RectElement {
  type: 'ramp';
  elevationStart: number;
  elevationEnd: number;
  direction: RampDirection;
}

export interface Bridge extends RectElement {
  type: 'bridge';
  elevation: number; // Hauteur au-dessus du sol
}

export interface Platform extends RectElement {
  type: 'platform';
  elevation: number;
}

export interface ParkingZone extends RectElement {
  type: 'parking';
}

export interface StartPoint extends BaseElement {
  type: 'start';
}

export interface RoadTile extends BaseElement {
  type: 'roadTile';
  tileKey: string; // Clé du sprite de tuile (ex: "road-asphalt-01")
}

export interface GrassTile extends BaseElement {
  type: 'grassTile';
  tileKey: string; // Clé du sprite de tuile (ex: "grass-tile-1")
}

export interface Decoration extends BaseElement {
  type: 'decoration';
  decorationType: string; // Type de décoration (ex: "tree-large", "rock1")
  scale: number; // Échelle du sprite
}

export type LevelElement = Wall | Obstacle | Ramp | Bridge | Platform | ParkingZone | StartPoint | RoadTile | GrassTile | Decoration;

export interface LevelObstacleData {
  x: number;
  y: number;
  radius?: number;
  hitbox?: ObstacleHitbox;
  sprite?: string;
  zIndex?: number;
}

export interface LevelData {
  name: string;
  start: { x: number; y: number };
  parking: { x: number; y: number; width: number; height: number; zIndex?: number };
  walls: Array<{ x: number; y: number; width: number; height: number; rotation?: number; sprite?: string; zIndex?: number }>;
  obstacles: LevelObstacleData[];
  ramps?: Array<{
    x: number;
    y: number;
    width: number;
    height: number;
    elevationStart: number;
    elevationEnd: number;
    direction: RampDirection;
    rotation?: number;
    sprite?: string;
    zIndex?: number;
  }>;
  bridges?: Array<{ x: number; y: number; width: number; height: number; elevation: number; rotation?: number; sprite?: string; zIndex?: number }>;
  platforms?: Array<{ x: number; y: number; width: number; height: number; elevation: number; rotation?: number; sprite?: string; zIndex?: number }>;
  decorations?: Array<{ type: string; x: number; y: number; scale: number; rotation: number; sprite: string; zIndex?: number }>;
  roadTiles?: Array<{ x: number; y: number; tileKey: string; zIndex?: number }>;
  grassTiles?: Array<{ x: number; y: number; tileKey: string; zIndex?: number }>;
}

export interface EditorState {
  elements: LevelElement[];
  selectedIds: string[];
  tool: ElementType | 'select';
  gridSize: number;
  snapToGrid: boolean;
  zoom: number;
  panX: number;
  panY: number;
  levelName: string;
  selectedSprite: string | null; // Sprite sélectionné dans le catalogue
  currentLevelPath: string | null; // Chemin du niveau actuellement ouvert
}

export interface SpriteInfo {
  path: string;
  name: string;
  key: string;
  category: 'roadTiles' | 'grassTiles' | 'decorations' | 'obstacles' | 'markings' | 'vehicles';
}

