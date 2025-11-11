/**
 * Éditeur de niveaux ParkRush
 * Éditeur visuel avec Canvas pour créer et modifier des niveaux
 */

import type {
  LevelElement,
  EditorState,
  ElementType,
  Wall,
  Obstacle,
  ObstacleHitbox,
  HitboxPolygonPoint,
  Ramp,
  Bridge,
  Platform,
  ParkingZone,
  StartPoint,
  LevelData,
  SpriteInfo,
  RectElement,
  CircleElement,
  RoadTile,
  GrassTile,
  Decoration,
  RampDirection
} from './types';

import { SPRITE_CATALOG, getSpriteByKey, getSpritesForTool } from './sprite-catalog';

class LevelEditor {
  private static readonly WALL_THICKNESS = 20;
  private static readonly MIN_WALL_LENGTH = 20;
  private static readonly WALL_HANDLE_RADIUS = 15;
  private static readonly MIN_ZOOM = 0.5;
  private static readonly MAX_ZOOM = 2;
  private static readonly DEFAULT_OBSTACLE_RADIUS = 30;
  private static readonly MIN_OBSTACLE_RADIUS = 5;
  private static readonly MIN_OBSTACLE_SIZE = 10;
  private static readonly DEFAULT_OBSTACLE_RECT = { width: 80, height: 50 };
  private static readonly DEFAULT_OBSTACLE_POLYGON: HitboxPolygonPoint[] = [
    { x: -35, y: -30 },
    { x: 35, y: -30 },
    { x: 0, y: 40 }
  ];
  private static readonly TYPE_BASE_Z: Record<ElementType, number> = {
    grassTile: 0,
    roadTile: 1000,
    parking: 2000,
    wall: 3000,
    ramp: 3500,
    bridge: 3600,
    platform: 3700,
    decoration: 4000,
    obstacle: 5000,
    start: 6000
  };

  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private state: EditorState;
  private isDragging = false;
  private isPlacing = false;
  private isPanning = false;
  private dragAnchor: { x: number; y: number } | null = null;
  private dragInitialPositions: Map<string, { x: number; y: number }> = new Map();
  private dragHasMoved = false;
  private placementStart: { x: number; y: number } | null = null;
  private panStart: { x: number; y: number } | null = null;
  private isResizing = false;
  private resizingWall: { id: string; handle: 'start' | 'end'; opposite: { x: number; y: number } } | null = null;
  private clipboard: LevelElement[] | null = null;
  private history: EditorState[] = [];
  private historyIndex = -1;
  private sprites: Map<string, HTMLImageElement> = new Map();
  private availableSprites: SpriteInfo[] = [];
  private spriteLoading: Set<string> = new Set();

  constructor() {
    this.canvas = document.getElementById('editor-canvas') as HTMLCanvasElement;
    this.ctx = this.canvas.getContext('2d')!;

    this.state = {
      elements: [],
      selectedIds: [],
      tool: 'select',
      gridSize: 20,
      snapToGrid: true,
      zoom: 1,
      panX: 0,
      panY: 0,
      levelName: 'Nouveau niveau',
      selectedSprite: null,
      currentLevelPath: null
    };

    this.resizeCanvas();
    this.init();
  }

  private init(): void {
    this.setupEventListeners();
    this.loadAvailableSprites();
    this.loadLevelList(); // Charger la liste des niveaux disponibles
    this.render();
    this.saveHistory();
  }

  private setupEventListeners(): void {
    // Canvas events
    this.canvas.addEventListener('mousedown', this.onMouseDown.bind(this));
    this.canvas.addEventListener('mousemove', this.onMouseMove.bind(this));
    this.canvas.addEventListener('mouseup', this.onMouseUp.bind(this));
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    this.canvas.addEventListener('wheel', this.onWheel.bind(this), { passive: false });

    // Window resize
    window.addEventListener('resize', () => {
      this.resizeCanvas();
      this.render();
    });

    // Tool buttons
    document.querySelectorAll('.tool-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const tool = (e.currentTarget as HTMLElement).dataset.tool as ElementType | 'select';
        this.setTool(tool);
      });
    });

    // Controls
    document.getElementById('snap-to-grid')?.addEventListener('change', (e) => {
      this.state.snapToGrid = (e.target as HTMLInputElement).checked;
      this.render();
    });

    document.getElementById('grid-size')?.addEventListener('input', (e) => {
      const value = parseInt((e.target as HTMLInputElement).value);
      this.state.gridSize = value;
      document.getElementById('grid-size-value')!.textContent = value.toString();
      this.render();
    });

    document.getElementById('zoom')?.addEventListener('input', (e) => {
      const value = parseFloat((e.target as HTMLInputElement).value);
      this.setZoom(value);
    });

    document.getElementById('btn-reset-view')?.addEventListener('click', () => {
      this.resetView();
    });

    // Header buttons
    document.getElementById('btn-export')?.addEventListener('click', () => this.exportLevel());
    document.getElementById('btn-import')?.addEventListener('click', () => this.importLevel());
    document.getElementById('btn-clear')?.addEventListener('click', () => this.clearLevel());

    document.getElementById('level-name')?.addEventListener('input', (e) => {
      this.state.levelName = (e.target as HTMLInputElement).value;
    });

    // File input
    document.getElementById('file-input')?.addEventListener('change', (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        this.loadLevelFromFile(file);
      }
    });

    // Level selector and save buttons
    document.getElementById('level-selector')?.addEventListener('change', (e) => {
      const filename = (e.target as HTMLSelectElement).value;
      if (filename) this.loadLevelFromServer(filename);
    });

    document.getElementById('btn-save')?.addEventListener('click', () => this.saveLevel());
    document.getElementById('btn-save-as')?.addEventListener('click', () => this.saveAsLevel());
    document.getElementById('btn-new-level')?.addEventListener('click', () => {
      this.state.currentLevelPath = null;
      (document.getElementById('level-selector') as HTMLSelectElement).value = '';
      this.clearLevel();
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Delete' && this.state.selectedIds.length > 0) {
        e.preventDefault();
        this.deleteElements(this.state.selectedIds);
      } else if (e.key === 'Escape') {
        this.clearSelection();
      } else if (e.ctrlKey && e.key.toLowerCase() === 'c') {
        e.preventDefault();
        this.copySelection();
      } else if (e.ctrlKey && e.key.toLowerCase() === 'v') {
        e.preventDefault();
        this.pasteSelection();
      } else if (e.ctrlKey && e.key === 'z') {
        e.preventDefault();
        this.undo();
      } else if (e.ctrlKey && e.key === 'y') {
        e.preventDefault();
        this.redo();
      } else if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        this.saveLevel();
      }
    });
  }

  private setTool(tool: ElementType | 'select'): void {
    this.state.tool = tool;
    this.clearSelection({ render: false, updatePanel: false });

    // Update UI
    document.querySelectorAll('.tool-btn').forEach(btn => {
      btn.classList.remove('active');
      if ((btn as HTMLElement).dataset.tool === tool) {
        btn.classList.add('active');
      }
    });

    // Update cursor
    this.canvas.classList.remove('dragging', 'selecting');
    if (tool === 'select') {
      this.canvas.classList.add('selecting');
    }

    this.updatePropertiesPanel();
    this.render();
  }

  private resizeCanvas(): void {
    const container = this.canvas.parentElement;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    this.canvas.width = rect.width;
    this.canvas.height = rect.height;
  }

  private snap(value: number): number {
    if (!this.state.snapToGrid) return value;
    return Math.round(value / this.state.gridSize) * this.state.gridSize;
  }

  private setZoom(
    newZoom: number,
    anchor?: { world: { x: number; y: number }; screen: { x: number; y: number } }
  ): void {
    const clamped = Math.min(LevelEditor.MAX_ZOOM, Math.max(LevelEditor.MIN_ZOOM, newZoom));
    const normalized = Math.round(clamped * 1000) / 1000;

    if (anchor) {
      this.state.panX = (anchor.screen.x / normalized) - anchor.world.x;
      this.state.panY = (anchor.screen.y / normalized) - anchor.world.y;
    }

    this.state.zoom = normalized;

    const zoomInput = document.getElementById('zoom') as HTMLInputElement | null;
    if (zoomInput) {
      zoomInput.value = normalized.toString();
    }

    const zoomValue = document.getElementById('zoom-value');
    if (zoomValue) {
      zoomValue.textContent = (normalized * 100).toFixed(0);
    }

    this.updateViewportInfo();
    this.render();
  }

  private getElementZIndex(element: LevelElement): number {
    const base = LevelEditor.TYPE_BASE_Z[element.type] ?? 0;
    const offset = element.zIndex ?? 0;
    return base + offset;
  }

  private assignZIndex(element: LevelElement): void {
    if (element.zIndex !== undefined) return;
    let maxOffset = -1;
    for (const existing of this.state.elements) {
      if (existing.type !== element.type) continue;
      const existingOffset = existing.zIndex ?? 0;
      if (existingOffset > maxOffset) maxOffset = existingOffset;
    }
    element.zIndex = maxOffset + 1;
  }

  private addElement(element: LevelElement, options?: { select?: boolean }): void {
    this.assignZIndex(element);
    this.state.elements.push(element);
    if (options?.select ?? true) {
      this.setSelection([element.id], { render: false, updatePanel: false });
    }
  }

  private getMousePos(e: MouseEvent): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) / this.state.zoom - this.state.panX,
      y: (e.clientY - rect.top) / this.state.zoom - this.state.panY
    };
  }

  private onMouseDown(e: MouseEvent): void {
    const pos = this.getMousePos(e);

    // Clic-droit ou clic-milieu pour pan
    if (e.button === 2 || e.button === 1) {
      this.isPanning = true;
      this.panStart = { x: e.clientX - this.state.panX * this.state.zoom, y: e.clientY - this.state.panY * this.state.zoom };
      this.canvas.style.cursor = 'grabbing';
      return;
    }

    // Clic-gauche uniquement
    if (e.button !== 0) return;

    if (this.state.tool === 'select') {
      const handleHit = this.findWallHandleAt(pos.x, pos.y);
      if (handleHit) {
        this.setSelection([handleHit.wall.id], { render: false, updatePanel: false });
        this.isResizing = true;
        this.resizingWall = {
          id: handleHit.wall.id,
          handle: handleHit.handle,
          opposite: handleHit.handle === 'start'
            ? this.getWallEndpoints(handleHit.wall).end
            : this.getWallEndpoints(handleHit.wall).start
        };
        this.updatePropertiesPanel();
        this.render();
        return;
      }
      // Try to select an element
      const element = this.findElementAt(pos.x, pos.y);
      if (element) {
        const alreadySelected = this.isElementSelected(element.id);
        if (e.ctrlKey) {
          this.toggleSelection(element.id, { render: false, updatePanel: false });
        } else if (e.shiftKey) {
          if (!alreadySelected) {
            this.addToSelection(element.id, { render: false, updatePanel: false });
          }
        } else {
          this.setSelection([element.id], { render: false, updatePanel: false });
        }

        if (this.isElementSelected(element.id)) {
          this.startDragSelection(pos);
        } else {
          this.isDragging = false;
        }

        this.updatePropertiesPanel();
      } else {
        if (!e.shiftKey && !e.ctrlKey) {
          this.clearSelection({ render: false, updatePanel: false });
        }
        this.updatePropertiesPanel();
      }
    } else {
      // Start placing new element
      this.isPlacing = true;
      this.placementStart = { x: this.snap(pos.x), y: this.snap(pos.y) };
    }

    this.render();
  }

  private onMouseMove(e: MouseEvent): void {
    const pos = this.getMousePos(e);

    // Update mouse position display
    document.getElementById('mouse-pos')!.textContent = `${Math.round(pos.x)}, ${Math.round(pos.y)}`;

    // Panning avec clic-droit/milieu
    if (this.isPanning && this.panStart) {
      this.state.panX = (e.clientX - this.panStart.x) / this.state.zoom;
      this.state.panY = (e.clientY - this.panStart.y) / this.state.zoom;
      this.updateViewportInfo();
      this.render();
      return;
    }

    if (this.isDragging && this.dragAnchor) {
      const dx = pos.x - this.dragAnchor.x;
      const dy = pos.y - this.dragAnchor.y;

      let hasChanges = false;
      for (const [id, initial] of this.dragInitialPositions.entries()) {
        const element = this.state.elements.find(el => el.id === id);
        if (!element) continue;

        const newX = this.snap(initial.x + dx);
        const newY = this.snap(initial.y + dy);

        if (element.x !== newX || element.y !== newY) {
          element.x = newX;
          element.y = newY;
          hasChanges = true;
        }
      }

      if (hasChanges) {
        this.dragHasMoved = true;
      }

      if (hasChanges && this.state.selectedIds.length === 1) {
        this.updatePropertiesPanel();
      } else if (hasChanges) {
        this.refreshSpriteSelection();
      }

      if (hasChanges) {
        this.render();
      }
    } else if (this.isResizing && this.resizingWall) {
      this.updateWallResize(pos);
    } else if (this.isPlacing && this.placementStart) {
      // Show preview while placing
      this.render();
      this.drawPlacementPreview(this.placementStart, pos);
    }
  }

  private onMouseUp(e: MouseEvent): void {
    const pos = this.getMousePos(e);

    if (this.isPanning) {
      this.isPanning = false;
      this.panStart = null;
      this.canvas.style.cursor = this.state.tool === 'select' ? 'pointer' : 'crosshair';
      return;
    }

    if (this.isPlacing && this.placementStart) {
      this.placeElement(this.placementStart, { x: this.snap(pos.x), y: this.snap(pos.y) });
      this.isPlacing = false;
      this.placementStart = null;
    }

    if (this.isDragging && this.dragHasMoved) {
      this.saveHistory();
    }
    if (this.isResizing) {
      this.isResizing = false;
      this.resizingWall = null;
      this.saveHistory();
      this.updatePropertiesPanel();
      this.render();
    }

    this.isDragging = false;
    this.dragAnchor = null;
    this.dragInitialPositions.clear();
    this.dragHasMoved = false;
  }

  private onWheel(e: WheelEvent): void {
    e.preventDefault();

    const panSpeed = 1.0;

    if (e.ctrlKey) {
      const zoomFactor = e.deltaY < 0 ? 1.1 : 0.9;
      const targetZoom = this.state.zoom * zoomFactor;
      const rect = this.canvas.getBoundingClientRect();
      const screenPos = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
      const worldPos = this.getMousePos(e);
      this.setZoom(targetZoom, { world: worldPos, screen: screenPos });
      return;
    }
    
    if (e.shiftKey) {
      // Shift+molette : défilement horizontal
      this.state.panX -= e.deltaY * panSpeed / this.state.zoom;
    } else {
      // Molette normale : défilement vertical
      this.state.panY -= e.deltaY * panSpeed / this.state.zoom;
    }

    this.updateViewportInfo();
    this.render();
  }

  private findElementAt(x: number, y: number): LevelElement | null {
    // Check in reverse order (top to bottom)
    for (let i = this.state.elements.length - 1; i >= 0; i--) {
      const element = this.state.elements[i];
      
      if (element.type === 'obstacle') {
        if (this.isPointInObstacle(element as Obstacle, x, y)) {
          return element;
        }
      } else if (element.type === 'roadTile' || element.type === 'grassTile') {
        // Tile element (128x128, top-left origin)
        const tileSize = 128;
        if (x >= element.x && x <= element.x + tileSize &&
            y >= element.y && y <= element.y + tileSize) {
          return element;
        }
      } else if (element.type === 'decoration') {
        // Decoration (small circle)
        const dist = Math.sqrt((x - element.x) ** 2 + (y - element.y) ** 2);
        if (dist <= 20) return element;
      } else if ('radius' in element) {
        // Circle element
        const circleElement = element as CircleElement;
        const dist = Math.sqrt((x - circleElement.x) ** 2 + (y - circleElement.y) ** 2);
        if (dist <= circleElement.radius) return element;
      } else if ('width' in element && 'height' in element) {
        // Rect element (supports rotation)
        const halfW = element.width / 2;
        const halfH = element.height / 2;
        const rotation = ((element.rotation ?? 0) * Math.PI) / 180;
        const dx = x - element.x;
        const dy = y - element.y;
        const cos = Math.cos(rotation);
        const sin = Math.sin(rotation);
        const localX = dx * cos + dy * sin;
        const localY = -dx * sin + dy * cos;

        if (localX >= -halfW && localX <= halfW && localY >= -halfH && localY <= halfH) {
          return element;
        }
      } else if (element.type === 'start') {
        // Start point (small circle)
        const dist = Math.sqrt((x - element.x) ** 2 + (y - element.y) ** 2);
        if (dist <= 15) return element;
      }
    }
    return null;
  }

  private placeElement(start: { x: number; y: number }, end: { x: number; y: number }): void {
    const id = `${this.state.tool}_${Date.now()}`;
    
    switch (this.state.tool) {
      case 'wall': {
        const dx = end.x - start.x;
        const dy = end.y - start.y;
        const length = Math.sqrt(dx * dx + dy * dy);
        const rotationRad = length > 0 ? Math.atan2(dy, dx) : 0;
        const wallLength = Math.max(LevelEditor.MIN_WALL_LENGTH, length);
        const x = (start.x + end.x) / 2;
        const y = (start.y + end.y) / 2;
        const wall: Wall = { 
          id, 
          type: 'wall', 
          x, 
          y, 
          width: wallLength, 
          height: LevelEditor.WALL_THICKNESS, 
          rotation: (rotationRad * 180) / Math.PI 
        };
        this.addElement(wall);
        break;
      }
      case 'obstacle': {
        const radius = Math.max(15, Math.sqrt((end.x - start.x) ** 2 + (end.y - start.y) ** 2) / 2);
        const obstacle: Obstacle = { 
          id, 
          type: 'obstacle', 
          x: start.x, 
          y: start.y, 
          radius,
          hitbox: { shape: 'circle', radius },
          ...(this.state.selectedSprite ? { sprite: this.state.selectedSprite } : {})
        };
        const sanitizedHitbox = this.sanitizeObstacleHitbox(obstacle.hitbox, radius);
        obstacle.hitbox = this.cloneObstacleHitbox(sanitizedHitbox);
        obstacle.radius = this.computeObstacleBoundingRadius(sanitizedHitbox);
        this.addElement(obstacle);
        break;
      }
      case 'ramp': {
        const width = Math.max(40, Math.abs(end.x - start.x));
        const height = Math.max(40, Math.abs(end.y - start.y));
        const x = (start.x + end.x) / 2;
        const y = (start.y + end.y) / 2;
        const defaultDirection: RampDirection = height >= width ? 'north' : 'east';
        const ramp: Ramp = {
          id,
          type: 'ramp',
          x,
          y,
          width,
          height,
          elevationStart: 0,
          elevationEnd: 60,
          direction: defaultDirection,
          rotation: 0,
          ...(this.state.selectedSprite ? { sprite: this.state.selectedSprite } : {})
        };
        this.addElement(ramp);
        break;
      }
      case 'bridge': {
        const width = Math.max(60, Math.abs(end.x - start.x));
        const height = Math.max(40, Math.abs(end.y - start.y));
        const x = (start.x + end.x) / 2;
        const y = (start.y + end.y) / 2;
        const bridge: Bridge = { id, type: 'bridge', x, y, width, height, elevation: 50, rotation: 0 };
        if (this.state.selectedSprite) {
          bridge.sprite = this.state.selectedSprite;
        }
        this.addElement(bridge);
        break;
      }
      case 'platform': {
        const width = Math.max(60, Math.abs(end.x - start.x));
        const height = Math.max(40, Math.abs(end.y - start.y));
        const x = (start.x + end.x) / 2;
        const y = (start.y + end.y) / 2;
        const platform: Platform = { id, type: 'platform', x, y, width, height, elevation: 30, rotation: 0 };
        this.addElement(platform);
        break;
      }
      case 'parking': {
        // Remove old parking if exists
        this.state.elements = this.state.elements.filter(el => el.type !== 'parking');
        const width = Math.max(80, Math.abs(end.x - start.x));
        const height = Math.max(100, Math.abs(end.y - start.y));
        const x = (start.x + end.x) / 2;
        const y = (start.y + end.y) / 2;
        const parking: ParkingZone = { id, type: 'parking', x, y, width, height };
        this.addElement(parking);
        break;
      }
      case 'start': {
        // Remove old start if exists
        this.state.elements = this.state.elements.filter(el => el.type !== 'start');
        const startPoint: StartPoint = { id, type: 'start', x: start.x, y: start.y };
        this.addElement(startPoint);
        break;
      }
      case 'roadTile': {
        const roadTile: RoadTile = {
          id,
          type: 'roadTile',
          x: start.x,
          y: start.y,
          tileKey: this.state.selectedSprite || 'road-asphalt-01'
        };
        this.addElement(roadTile);
        break;
      }
      case 'grassTile': {
        const grassTile: GrassTile = {
          id,
          type: 'grassTile',
          x: start.x,
          y: start.y,
          tileKey: this.state.selectedSprite || 'grass-tile-1'
        };
        this.addElement(grassTile);
        break;
      }
      case 'decoration': {
        const decoration: Decoration = {
          id,
          type: 'decoration',
          x: start.x,
          y: start.y,
          decorationType: this.state.selectedSprite || 'tree-small',
          scale: 1.0,
          sprite: this.state.selectedSprite || 'tree-small'
        };
        this.addElement(decoration);
        break;
      }
    }

    this.saveHistory();
    this.updateElementCount();
    this.render();
    this.updatePropertiesPanel();
  }

  private drawPlacementPreview(start: { x: number; y: number }, current: { x: number; y: number }): void {
    this.ctx.save();
    this.ctx.setLineDash([5, 5]);
    this.ctx.strokeStyle = '#26C6DA';
    this.ctx.lineWidth = 2;

    switch (this.state.tool) {
      case 'wall': {
        const dx = current.x - start.x;
        const dy = current.y - start.y;
        const length = Math.sqrt(dx * dx + dy * dy);
        const angle = length > 0 ? Math.atan2(dy, dx) : 0;
        const previewLength = Math.max(LevelEditor.MIN_WALL_LENGTH, length);
        const halfLength = previewLength / 2;
        const halfThickness = LevelEditor.WALL_THICKNESS / 2;
        const centerX = (start.x + current.x) / 2;
        const centerY = (start.y + current.y) / 2;

        this.ctx.save();
        this.ctx.translate(centerX, centerY);
        this.ctx.rotate(angle);
        this.ctx.strokeRect(-halfLength, -halfThickness, previewLength, LevelEditor.WALL_THICKNESS);
        this.ctx.restore();
        break;
      }
      case 'ramp':
      case 'bridge':
      case 'platform':
      case 'parking': {
        const width = Math.abs(current.x - start.x);
        const height = Math.abs(current.y - start.y);
        const x = Math.min(start.x, current.x);
        const y = Math.min(start.y, current.y);
        this.ctx.strokeRect(x, y, width, height);
        break;
      }
      case 'obstacle': {
        const radius = Math.sqrt((current.x - start.x) ** 2 + (current.y - start.y) ** 2) / 2;
        this.ctx.beginPath();
        this.ctx.arc(start.x, start.y, radius, 0, Math.PI * 2);
        this.ctx.stroke();
        break;
      }
      case 'start': {
        this.ctx.beginPath();
        this.ctx.arc(start.x, start.y, 15, 0, Math.PI * 2);
        this.ctx.stroke();
        break;
      }
    }

    this.ctx.restore();
  }

  private render(): void {
    // Clear canvas
    this.ctx.fillStyle = '#2a2a2a';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.save();
    this.ctx.translate(this.state.panX, this.state.panY);
    this.ctx.scale(this.state.zoom, this.state.zoom);

    // Draw grid
    if (this.state.snapToGrid) {
      this.drawGrid();
    }

    // Draw origin indicator
    this.drawOriginIndicator();

    // Draw elements
    const selectionSet = new Set(this.state.selectedIds);
    const elementsToRender = this.state.elements
      .map((element, index) => ({ element, index }))
      .sort((a, b) => {
        const diff = this.getElementZIndex(a.element) - this.getElementZIndex(b.element);
        if (diff !== 0) return diff;
        return a.index - b.index;
      });

    for (const { element } of elementsToRender) {
      this.drawElement(element, selectionSet.has(element.id));
    }

    this.ctx.restore();
  }

  private drawOriginIndicator(): void {
    const size = 30 / this.state.zoom;
    const lineWidth = 3 / this.state.zoom;

    // Dessiner une croix à l'origine
    this.ctx.strokeStyle = '#26C6DA';
    this.ctx.lineWidth = lineWidth;
    
    // Ligne horizontale
    this.ctx.beginPath();
    this.ctx.moveTo(-size, 0);
    this.ctx.lineTo(size, 0);
    this.ctx.stroke();
    
    // Ligne verticale
    this.ctx.beginPath();
    this.ctx.moveTo(0, -size);
    this.ctx.lineTo(0, size);
    this.ctx.stroke();

    // Cercle central
    this.ctx.fillStyle = '#26C6DA';
    this.ctx.beginPath();
    this.ctx.arc(0, 0, 5 / this.state.zoom, 0, Math.PI * 2);
    this.ctx.fill();

    // Label "0,0"
    this.ctx.save();
    this.ctx.scale(1 / this.state.zoom, 1 / this.state.zoom);
    this.ctx.fillStyle = '#26C6DA';
    this.ctx.font = '14px Arial';
    this.ctx.textAlign = 'left';
    this.ctx.fillText('(0, 0)', 10, -10);
    this.ctx.restore();
  }

  private drawGrid(): void {
    const gridSize = this.state.gridSize;
    
    // Calculer les limites visibles du canvas dans l'espace monde
    const worldLeft = -this.state.panX;
    const worldTop = -this.state.panY;
    const worldRight = worldLeft + this.canvas.width / this.state.zoom;
    const worldBottom = worldTop + this.canvas.height / this.state.zoom;

    // Arrondir aux limites de la grille
    const startX = Math.floor(worldLeft / gridSize) * gridSize;
    const startY = Math.floor(worldTop / gridSize) * gridSize;
    const endX = Math.ceil(worldRight / gridSize) * gridSize;
    const endY = Math.ceil(worldBottom / gridSize) * gridSize;

    // Dessiner les lignes verticales
    this.ctx.strokeStyle = '#333';
    this.ctx.lineWidth = 1 / this.state.zoom;
    
    for (let x = startX; x <= endX; x += gridSize) {
      // Ligne plus épaisse pour l'axe x=0
      if (x === 0) {
        this.ctx.strokeStyle = '#555';
        this.ctx.lineWidth = 2 / this.state.zoom;
      } else {
        this.ctx.strokeStyle = '#333';
        this.ctx.lineWidth = 1 / this.state.zoom;
      }
      
      this.ctx.beginPath();
      this.ctx.moveTo(x, startY);
      this.ctx.lineTo(x, endY);
      this.ctx.stroke();
    }

    // Dessiner les lignes horizontales
    for (let y = startY; y <= endY; y += gridSize) {
      // Ligne plus épaisse pour l'axe y=0
      if (y === 0) {
        this.ctx.strokeStyle = '#555';
        this.ctx.lineWidth = 2 / this.state.zoom;
      } else {
        this.ctx.strokeStyle = '#333';
        this.ctx.lineWidth = 1 / this.state.zoom;
      }
      
      this.ctx.beginPath();
      this.ctx.moveTo(startX, y);
      this.ctx.lineTo(endX, y);
      this.ctx.stroke();
    }
  }

  private drawElement(element: LevelElement, isSelected: boolean): void {
    this.ctx.save();

    const alpha = isSelected ? 1 : 0.8;

    switch (element.type) {
      case 'wall':
        this.drawRect(element, '#BDBDBD', alpha, isSelected);
        break;
      case 'obstacle':
        this.drawObstacleElement(element, alpha, isSelected);
        break;
      case 'ramp':
        this.drawRect(element, '#9C27B0', alpha, isSelected);
        if (!(element as Ramp).sprite) {
          this.drawRampLabel(element as Ramp);
        }
        break;
      case 'bridge':
        this.drawRect(element, '#3F51B5', alpha, isSelected);
        if (!(element as Bridge).sprite) {
          this.ctx.fillStyle = '#fff';
          this.ctx.font = '12px Arial';
          this.ctx.textAlign = 'center';
          this.ctx.fillText(`↕${element.elevation}`, element.x, element.y);
        }
        break;
      case 'platform':
        this.drawRect(element, '#795548', alpha, isSelected);
        this.ctx.fillStyle = '#fff';
        this.ctx.font = '12px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(`↕${element.elevation}`, element.x, element.y);
        break;
      case 'parking':
        this.drawRect(element, '#66BB6A', alpha, isSelected);
        this.ctx.fillStyle = '#fff';
        this.ctx.font = 'bold 32px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('P', element.x, element.y + 10);
        break;
      case 'start':
        this.ctx.fillStyle = isSelected ? '#26C6DA' : '#26C6DA80';
        this.ctx.beginPath();
        this.ctx.arc(element.x, element.y, 15, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.fillStyle = '#fff';
        this.ctx.font = 'bold 20px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('S', element.x, element.y + 7);
        if (isSelected) {
          this.ctx.strokeStyle = '#26C6DA';
          this.ctx.lineWidth = 3;
          this.ctx.stroke();
        }
        break;
      case 'roadTile': {
        this.drawTileElement(element, isSelected, '#61616180', 'Road');
        break;
      }
      case 'grassTile': {
        this.drawTileElement(element, isSelected, '#4CAF5080', 'Grass');
        break;
      }
      case 'decoration': {
        this.drawDecorationElement(element, isSelected);
        break;
      }
    }

    this.ctx.restore();
  }

  private drawRect(element: RectElement, color: string, alpha: number, isSelected: boolean): void {
    const halfW = element.width / 2;
    const halfH = element.height / 2;
    const rotation = ((element.rotation ?? 0) * Math.PI) / 180;
    const sprite = element.sprite ? this.getSpriteImageByKey(element.sprite) : null;
    const hasSprite = !!(sprite && (sprite.naturalWidth > 0 || sprite.width > 0));
    const fillColor = color + Math.floor(alpha * 255).toString(16).padStart(2, '0');

    this.ctx.save();
    this.ctx.translate(element.x, element.y);
    if (rotation !== 0) {
      this.ctx.rotate(rotation);
    }

    if (hasSprite && sprite) {
      this.ctx.globalAlpha = alpha;
      this.ctx.drawImage(sprite, -halfW, -halfH, element.width, element.height);
      this.ctx.globalAlpha = 1;
    } else {
      this.ctx.fillStyle = fillColor;
      this.ctx.fillRect(-halfW, -halfH, element.width, element.height);
    }

    if (isSelected) {
      this.ctx.strokeStyle = '#26C6DA';
      this.ctx.lineWidth = 3;
      this.ctx.strokeRect(-halfW, -halfH, element.width, element.height);
    }

    if (isSelected && element.type === 'wall') {
      const handleRadius = 8 / this.state.zoom;
      this.ctx.fillStyle = '#26C6DA';
      this.ctx.beginPath();
      this.ctx.arc(-halfW, 0, handleRadius, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.beginPath();
      this.ctx.arc(halfW, 0, handleRadius, 0, Math.PI * 2);
      this.ctx.fill();
    }

    // Border
    this.ctx.strokeStyle = '#00000040';
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(-halfW, -halfH, element.width, element.height);

    this.ctx.restore();
  }

  private drawRampLabel(ramp: Ramp): void {
    const directionSymbols: Record<RampDirection, string> = {
      north: '↑',
      south: '↓',
      east: '→',
      west: '←'
    };
    const arrow = directionSymbols[ramp.direction] ?? '↑';
    const start = Math.round(ramp.elevationStart);
    const end = Math.round(ramp.elevationEnd);
    const label = `${arrow} ${start}→${end}`;

    this.ctx.fillStyle = '#fff';
    this.ctx.font = '13px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(label, ramp.x, ramp.y);
  }

  private drawCircle(element: CircleElement, color: string, alpha: number, isSelected: boolean): void {
    this.ctx.fillStyle = color + Math.floor(alpha * 255).toString(16).padStart(2, '0');
    this.ctx.beginPath();
    this.ctx.arc(element.x, element.y, element.radius, 0, Math.PI * 2);
    this.ctx.fill();

    if (isSelected) {
      this.ctx.strokeStyle = '#26C6DA';
      this.ctx.lineWidth = 3;
      this.ctx.stroke();
    }

    // Border
    this.ctx.strokeStyle = '#00000040';
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    this.ctx.arc(element.x, element.y, element.radius, 0, Math.PI * 2);
    this.ctx.stroke();
  }

  private sanitizeObstacleHitbox(hitbox: ObstacleHitbox | undefined, fallbackRadius?: number): ObstacleHitbox {
    if (!hitbox) {
      const radius = Math.max(
        LevelEditor.MIN_OBSTACLE_RADIUS,
        fallbackRadius ?? LevelEditor.DEFAULT_OBSTACLE_RADIUS
      );
      return { shape: 'circle', radius };
    }

    switch (hitbox.shape) {
      case 'circle': {
        const radius = Math.max(
          LevelEditor.MIN_OBSTACLE_RADIUS,
          Number.isFinite(hitbox.radius) ? hitbox.radius : fallbackRadius ?? LevelEditor.DEFAULT_OBSTACLE_RADIUS
        );
        return { shape: 'circle', radius };
      }
      case 'rectangle': {
        const width = Math.max(
          LevelEditor.MIN_OBSTACLE_SIZE,
          Number.isFinite(hitbox.width) ? hitbox.width : LevelEditor.DEFAULT_OBSTACLE_RECT.width
        );
        const height = Math.max(
          LevelEditor.MIN_OBSTACLE_SIZE,
          Number.isFinite(hitbox.height) ? hitbox.height : LevelEditor.DEFAULT_OBSTACLE_RECT.height
        );
        return { shape: 'rectangle', width, height };
      }
      case 'polygon': {
        const points = (hitbox.points ?? [])
          .map(point => ({
            x: Number.isFinite(point.x) ? point.x : 0,
            y: Number.isFinite(point.y) ? point.y : 0
          }))
          .filter(point => Number.isFinite(point.x) && Number.isFinite(point.y));

        if (points.length >= 3) {
          return { shape: 'polygon', points };
        }

        return { shape: 'polygon', points: LevelEditor.DEFAULT_OBSTACLE_POLYGON.map(p => ({ ...p })) };
      }
      default:
        return { shape: 'circle', radius: fallbackRadius ?? LevelEditor.DEFAULT_OBSTACLE_RADIUS };
    }
  }

  private cloneObstacleHitbox(hitbox: ObstacleHitbox): ObstacleHitbox {
    if (hitbox.shape === 'polygon') {
      return {
        shape: 'polygon',
        points: hitbox.points.map(point => ({ x: point.x, y: point.y }))
      };
    }

    if (hitbox.shape === 'rectangle') {
      return { shape: 'rectangle', width: hitbox.width, height: hitbox.height };
    }

    return { shape: 'circle', radius: hitbox.radius };
  }

  private getObstacleHitbox(element: Obstacle): ObstacleHitbox {
    return this.sanitizeObstacleHitbox(element.hitbox, element.radius);
  }

  private computeObstacleBoundingRadius(hitbox: ObstacleHitbox): number {
    switch (hitbox.shape) {
      case 'circle':
        return Math.max(LevelEditor.MIN_OBSTACLE_RADIUS, hitbox.radius);
      case 'rectangle': {
        const halfW = hitbox.width / 2;
        const halfH = hitbox.height / 2;
        return Math.max(LevelEditor.MIN_OBSTACLE_RADIUS, Math.hypot(halfW, halfH));
      }
      case 'polygon': {
        const max = hitbox.points.reduce((acc, point) => {
          const dist = Math.hypot(point.x, point.y);
          return Math.max(acc, dist);
        }, LevelEditor.MIN_OBSTACLE_RADIUS);
        return Math.max(LevelEditor.MIN_OBSTACLE_RADIUS, max);
      }
    }
  }

  private serializeObstacleHitbox(hitbox: ObstacleHitbox): ObstacleHitbox {
    switch (hitbox.shape) {
      case 'circle':
        return { shape: 'circle', radius: Math.round(hitbox.radius) };
      case 'rectangle':
        return {
          shape: 'rectangle',
          width: Math.round(hitbox.width),
          height: Math.round(hitbox.height)
        };
      case 'polygon':
        return {
          shape: 'polygon',
          points: hitbox.points.map(point => ({
            x: Math.round(point.x),
            y: Math.round(point.y)
          }))
        };
    }
  }

  private setObstacleHitbox(
    element: Obstacle,
    hitbox: ObstacleHitbox,
    options?: { refreshPanel?: boolean; saveHistory?: boolean }
  ): void {
    const sanitized = this.sanitizeObstacleHitbox(hitbox, element.radius);
    element.hitbox = this.cloneObstacleHitbox(sanitized);
    element.radius = this.computeObstacleBoundingRadius(sanitized);

    this.render();

    if (options?.saveHistory) {
      this.saveHistory();
    }

    if (options?.refreshPanel) {
      this.updatePropertiesPanel();
    }
  }

  private drawObstacleFallback(element: Obstacle, hitbox: ObstacleHitbox, alpha: number): void {
    this.ctx.save();
    this.ctx.globalAlpha = alpha;
    this.ctx.translate(element.x, element.y);

    this.ctx.fillStyle = '#FF980099';
    this.ctx.strokeStyle = '#00000040';
    this.ctx.lineWidth = 1;

    switch (hitbox.shape) {
      case 'circle': {
        this.ctx.beginPath();
        this.ctx.arc(0, 0, hitbox.radius, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.stroke();
        break;
      }
      case 'rectangle': {
        const halfW = hitbox.width / 2;
        const halfH = hitbox.height / 2;
        this.ctx.fillRect(-halfW, -halfH, hitbox.width, hitbox.height);
        this.ctx.strokeRect(-halfW, -halfH, hitbox.width, hitbox.height);
        break;
      }
      case 'polygon': {
        if (hitbox.points.length >= 3) {
          this.ctx.beginPath();
          this.ctx.moveTo(hitbox.points[0].x, hitbox.points[0].y);
          for (let i = 1; i < hitbox.points.length; i++) {
            this.ctx.lineTo(hitbox.points[i].x, hitbox.points[i].y);
          }
          this.ctx.closePath();
          this.ctx.fill();
          this.ctx.stroke();
        }
        break;
      }
    }

    this.ctx.restore();
  }

  private drawObstacleHitboxOverlay(
    element: Obstacle,
    hitbox: ObstacleHitbox,
    isSelected: boolean
  ): void {
    this.ctx.save();
    this.ctx.translate(element.x, element.y);
    this.ctx.lineWidth = isSelected ? 3 : 2;
    this.ctx.setLineDash(isSelected ? [10, 6] : [6, 6]);
    this.ctx.strokeStyle = isSelected ? '#26C6DA' : 'rgba(255, 152, 0, 0.6)';

    switch (hitbox.shape) {
      case 'circle': {
        this.ctx.beginPath();
        this.ctx.arc(0, 0, hitbox.radius, 0, Math.PI * 2);
        this.ctx.stroke();
        break;
      }
      case 'rectangle': {
        const halfW = hitbox.width / 2;
        const halfH = hitbox.height / 2;
        this.ctx.strokeRect(-halfW, -halfH, hitbox.width, hitbox.height);
        break;
      }
      case 'polygon': {
        if (hitbox.points.length >= 3) {
          this.ctx.beginPath();
          this.ctx.moveTo(hitbox.points[0].x, hitbox.points[0].y);
          for (let i = 1; i < hitbox.points.length; i++) {
            this.ctx.lineTo(hitbox.points[i].x, hitbox.points[i].y);
          }
          this.ctx.closePath();
          this.ctx.stroke();
        }
        break;
      }
    }

    this.ctx.restore();
  }

  private isPointInObstacle(element: Obstacle, x: number, y: number): boolean {
    const hitbox = this.getObstacleHitbox(element);
    const localX = x - element.x;
    const localY = y - element.y;

    switch (hitbox.shape) {
      case 'circle':
        return Math.hypot(localX, localY) <= hitbox.radius;
      case 'rectangle': {
        const halfW = hitbox.width / 2;
        const halfH = hitbox.height / 2;
        return localX >= -halfW && localX <= halfW && localY >= -halfH && localY <= halfH;
      }
      case 'polygon':
        return this.isPointInPolygon(hitbox.points, localX, localY);
    }
  }

  private isPointInPolygon(points: HitboxPolygonPoint[], x: number, y: number): boolean {
    let inside = false;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const xi = points[i].x;
      const yi = points[i].y;
      const xj = points[j].x;
      const yj = points[j].y;

      const intersect =
        yi > y !== yj > y &&
        x < ((xj - xi) * (y - yi)) / (yj - yi + Number.EPSILON) + xi;

      if (intersect) inside = !inside;
    }
    return inside;
  }

  private polygonPointsToString(points: HitboxPolygonPoint[]): string {
    return points.map(point => `${Math.round(point.x)}, ${Math.round(point.y)}`).join('\n');
  }

  private parsePolygonPoints(raw: string): HitboxPolygonPoint[] | null {
    const lines = raw
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);

    if (lines.length < 3) {
      return null;
    }

    const points: HitboxPolygonPoint[] = [];

    for (const line of lines) {
      const normalized = line.replace(';', ',').replace(/\s+/g, '');
      const [xStr, yStr] = normalized.split(',');
      const x = parseFloat(xStr);
      const y = parseFloat(yStr);

      if (!Number.isFinite(x) || !Number.isFinite(y)) {
        return null;
      }

      points.push({ x, y });
    }

    return points.length >= 3 ? points : null;
  }

  private getPrimarySelectedId(): string | null {
    if (this.state.selectedIds.length === 0) return null;
    return this.state.selectedIds[this.state.selectedIds.length - 1];
  }

  private getPrimarySelectedElement<T extends LevelElement = LevelElement>(): T | null {
    const id = this.getPrimarySelectedId();
    if (!id) return null;
    return (this.state.elements.find(el => el.id === id) as T | undefined) ?? null;
  }

  private isElementSelected(id: string): boolean {
    return this.state.selectedIds.includes(id);
  }

  private setSelection(ids: string[], options?: { render?: boolean; updatePanel?: boolean }): void {
    const unique = Array.from(new Set(ids));
    this.state.selectedIds = unique;

    if (options?.updatePanel ?? true) {
      this.updatePropertiesPanel();
    } else {
      this.refreshSpriteSelection();
    }

    if (options?.render ?? true) {
      this.render();
    }
  }

  private addToSelection(id: string, options?: { render?: boolean; updatePanel?: boolean }): void {
    if (this.isElementSelected(id)) return;
    this.setSelection([...this.state.selectedIds, id], options);
  }

  private removeFromSelection(id: string, options?: { render?: boolean; updatePanel?: boolean }): void {
    if (!this.isElementSelected(id)) return;
    this.setSelection(this.state.selectedIds.filter(selectedId => selectedId !== id), options);
  }

  private toggleSelection(id: string, options?: { render?: boolean; updatePanel?: boolean }): void {
    if (this.isElementSelected(id)) {
      this.removeFromSelection(id, options);
    } else {
      this.addToSelection(id, options);
    }
  }

  private clearSelection(options?: { render?: boolean; updatePanel?: boolean }): void {
    if (this.state.selectedIds.length === 0) return;
    this.setSelection([], options);
  }

  private startDragSelection(startPos: { x: number; y: number }): void {
    this.isDragging = true;
    this.dragAnchor = { x: startPos.x, y: startPos.y };
    this.dragInitialPositions = new Map();
    this.dragHasMoved = false;

    for (const id of this.state.selectedIds) {
      const element = this.state.elements.find(el => el.id === id);
      if (element) {
        this.dragInitialPositions.set(id, { x: element.x, y: element.y });
      }
    }
  }

  private getSelectedObstacle(): Obstacle | null {
    const element = this.getPrimarySelectedElement();
    if (element && element.type === 'obstacle') {
      return element as Obstacle;
    }
    return null;
  }

  private elementSupportsSpriteEditing(element: LevelElement): boolean {
    return element.type === 'obstacle' || element.type === 'ramp' || element.type === 'bridge';
  }

  private getSelectedSpriteKey(): string | null {
    const element = this.getPrimarySelectedElement();
    if (!element || !this.elementSupportsSpriteEditing(element)) return null;
    return element.sprite ?? null;
  }

  private refreshSpriteSelection(appliedSprite?: string | null): void {
    const selectedSprite = appliedSprite !== undefined ? appliedSprite : this.getSelectedSpriteKey();
    const items = document.querySelectorAll<HTMLElement>('.sprite-item');
    items.forEach(item => {
      const key = item.dataset.spriteKey ?? null;
      const isPlacementSelected = key !== null && this.state.selectedSprite === key;
      const isApplied = selectedSprite && key === selectedSprite;

      if (isPlacementSelected) {
        item.style.border = '2px solid #26C6DA';
        item.style.backgroundColor = 'rgba(38, 198, 218, 0.1)';
      } else if (isApplied) {
        item.style.border = '2px dashed rgba(255, 152, 0, 0.8)';
        item.style.backgroundColor = 'rgba(255, 152, 0, 0.12)';
      } else {
        item.style.border = '2px solid transparent';
        item.style.backgroundColor = 'transparent';
      }
    });
  }

  private drawObstacleElement(element: Obstacle, alpha: number, isSelected: boolean): void {
    const hitbox = this.getObstacleHitbox(element);
    const sprite = this.getSpriteImageByKey(element.sprite);
    const hasSprite = !!(sprite && (sprite.naturalWidth > 0 || sprite.width > 0));

    if (hasSprite && sprite) {
      const drawWidth = sprite.naturalWidth || sprite.width;
      const drawHeight = sprite.naturalHeight || sprite.height;

      this.ctx.save();
      this.ctx.globalAlpha = alpha;
      this.ctx.drawImage(sprite, element.x - drawWidth / 2, element.y - drawHeight / 2, drawWidth, drawHeight);
      this.ctx.restore();
    } else {
      this.drawObstacleFallback(element, hitbox, alpha);
    }

    this.drawObstacleHitboxOverlay(element, hitbox, isSelected);
  }

  private drawTileElement(
    element: RoadTile | GrassTile,
    isSelected: boolean,
    fallbackColor: string,
    fallbackLabel: string
  ): void {
    const tileSize = 128;
    const sprite = this.getSpriteImageByKey(element.tileKey);

    if (sprite) {
      this.ctx.drawImage(sprite, element.x, element.y, tileSize, tileSize);
    } else {
      this.ctx.fillStyle = fallbackColor;
      this.ctx.fillRect(element.x, element.y, tileSize, tileSize);
      this.ctx.fillStyle = '#fff';
      this.ctx.font = '12px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillText(fallbackLabel, element.x + tileSize / 2, element.y + tileSize / 2);
    }

    if (isSelected) {
      const offset = 2;
      const outlineWidth = 3;
      const x = element.x - offset;
      const y = element.y - offset;
      const size = tileSize + offset * 2;

      this.ctx.save();
      this.ctx.lineWidth = outlineWidth;
      this.ctx.strokeStyle = '#26C6DA';
      this.ctx.strokeRect(x, y, size, size);
      this.ctx.restore();
    }
  }

  private drawDecorationElement(element: Decoration, isSelected: boolean): void {
    const spriteKey = element.sprite || element.decorationType;
    const sprite = this.getSpriteImageByKey(spriteKey);
    const scale = element.scale ?? 1;

    if (sprite) {
      const width = sprite.width * scale;
      const height = sprite.height * scale;
      const drawX = element.x - width / 2;
      const drawY = element.y - height / 2;

      this.ctx.drawImage(sprite, drawX, drawY, width, height);

      if (isSelected) {
        this.ctx.strokeStyle = '#26C6DA';
        this.ctx.lineWidth = 3;
        this.ctx.strokeRect(drawX, drawY, width, height);
      }
    } else {
      const size = 40;
      this.ctx.fillStyle = isSelected ? '#8BC34ADD' : '#8BC34A80';
      this.ctx.beginPath();
      this.ctx.arc(element.x, element.y, size / 2, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.fillStyle = '#fff';
      this.ctx.font = '12px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillText('Deco', element.x, element.y);
      if (isSelected) {
        this.ctx.strokeStyle = '#26C6DA';
        this.ctx.lineWidth = 3;
        this.ctx.stroke();
      }
    }
  }

  private updatePropertiesPanel(): void {
    const panel = document.getElementById('properties-panel')!;
    
    if (this.state.selectedIds.length === 0) {
      panel.innerHTML = '<p class="no-selection">Sélectionnez un élément pour voir ses propriétés</p>';
      this.refreshSpriteSelection();
      return;
    }

    if (this.state.selectedIds.length > 1) {
      const count = this.state.selectedIds.length;
      panel.innerHTML = `
        <div class="multi-selection">
          <p>${count} éléments sélectionnés.</p>
          <div class="multi-selection-actions">
            <button class="btn btn-secondary" id="btn-copy-selection">📋 Copier</button>
            <button class="btn btn-danger" id="btn-delete-selection">🗑️ Supprimer</button>
          </div>
          <p class="property-hint">Maintenez Maj pour ajouter et Ctrl pour basculer un élément.</p>
        </div>
      `;

      document.getElementById('btn-copy-selection')?.addEventListener('click', () => {
        this.copySelection();
      });
      document.getElementById('btn-delete-selection')?.addEventListener('click', () => {
        this.deleteElements(this.state.selectedIds);
      });

      this.refreshSpriteSelection();
      return;
    }

    const element = this.getPrimarySelectedElement();
    if (!element) {
      this.refreshSpriteSelection();
      return;
    }

    let html = `<div class="property-group">
      <label class="property-label">Type</label>
      <input type="text" class="property-input" value="${element.type}" disabled>
    </div>`;

    html += `<div class="property-group">
      <div class="property-row">
        <div>
          <label class="property-label">X</label>
          <input type="number" class="property-input" id="prop-x" value="${Math.round(element.x)}">
        </div>
        <div>
          <label class="property-label">Y</label>
          <input type="number" class="property-input" id="prop-y" value="${Math.round(element.y)}">
        </div>
      </div>
    </div>`;

    if (element.type === 'roadTile' || element.type === 'grassTile' || element.type === 'decoration') {
      html += `<div class="property-group">
        <label class="property-label">Plan (z-index)</label>
        <input type="number" class="property-input" id="prop-zindex" value="${element.zIndex ?? 0}">
      </div>`;
    }

    if ('width' in element && 'height' in element) {
      html += `<div class="property-group">
        <div class="property-row">
          <div>
            <label class="property-label">Largeur</label>
            <input type="number" class="property-input" id="prop-width" value="${Math.round(element.width)}">
          </div>
          <div>
            <label class="property-label">Hauteur</label>
            <input type="number" class="property-input" id="prop-height" value="${Math.round(element.height)}">
          </div>
        </div>
      </div>`;
    }

    if ('radius' in element && element.type !== 'obstacle') {
      const circleElement = element as CircleElement;
      html += `<div class="property-group">
        <label class="property-label">Rayon</label>
        <input type="number" class="property-input" id="prop-radius" value="${Math.round(circleElement.radius)}">
      </div>`;
    }

    if ('elevation' in element) {
      html += `<div class="property-group">
        <label class="property-label">Élévation</label>
        <input type="number" class="property-input" id="prop-elevation" value="${element.elevation}" min="0">
      </div>`;
    }

    if ('rotation' in element || element.type === 'wall') {
      const rotationValue = (element as any).rotation ?? 0;
      html += `<div class="property-group">
        <label class="property-label">Rotation (°)</label>
        <input type="number" class="property-input" id="prop-rotation" value="${rotationValue}" min="0" max="360">
      </div>`;
    }

    // Propriétés spécifiques aux nouveaux types
    if (element.type === 'roadTile' || element.type === 'grassTile') {
      const tileElement = element as RoadTile | GrassTile;
      html += `<div class="property-group">
        <label class="property-label">Clé de tuile</label>
        <input type="text" class="property-input" value="${tileElement.tileKey}" disabled>
      </div>`;
    }

    if (element.type === 'decoration') {
      const decoElement = element as Decoration;
      html += `<div class="property-group">
        <label class="property-label">Type de décoration</label>
        <input type="text" class="property-input" value="${decoElement.decorationType}" disabled>
      </div>`;
      html += `<div class="property-group">
        <label class="property-label">Échelle</label>
        <input type="number" class="property-input" id="prop-scale" value="${decoElement.scale}" min="0.1" max="3" step="0.1">
      </div>`;
    }

    if (element.type === 'obstacle') {
      const obstacleElement = element as Obstacle;
      const hitbox = this.getObstacleHitbox(obstacleElement);

      html += `<div class="property-group">
        <label class="property-label">Forme de hitbox</label>
        <select class="property-input" id="prop-hitbox-shape">
          <option value="circle" ${hitbox.shape === 'circle' ? 'selected' : ''}>Cercle</option>
          <option value="rectangle" ${hitbox.shape === 'rectangle' ? 'selected' : ''}>Rectangle</option>
          <option value="polygon" ${hitbox.shape === 'polygon' ? 'selected' : ''}>Polygone</option>
        </select>
      </div>`;

      if (hitbox.shape === 'circle') {
        html += `<div class="property-group">
          <label class="property-label">Rayon</label>
          <input type="number" class="property-input" id="prop-hitbox-radius" value="${Math.round(hitbox.radius)}" min="${LevelEditor.MIN_OBSTACLE_RADIUS}">
          <p class="property-hint">Le rayon correspond à la zone de collision.</p>
        </div>`;
      } else if (hitbox.shape === 'rectangle') {
        html += `<div class="property-group">
          <div class="property-row">
            <div>
              <label class="property-label">Largeur</label>
              <input type="number" class="property-input" id="prop-hitbox-width" value="${Math.round(hitbox.width)}" min="${LevelEditor.MIN_OBSTACLE_SIZE}">
            </div>
            <div>
              <label class="property-label">Hauteur</label>
              <input type="number" class="property-input" id="prop-hitbox-height" value="${Math.round(hitbox.height)}" min="${LevelEditor.MIN_OBSTACLE_SIZE}">
            </div>
          </div>
          <p class="property-hint">Dimensions de la hitbox rectangulaire (centrée sur l’obstacle).</p>
        </div>`;
      } else if (hitbox.shape === 'polygon') {
        const pointsString = this.polygonPointsToString(hitbox.points);
        html += `<div class="property-group">
          <label class="property-label">Points du polygone (x, y)</label>
          <textarea class="property-input" id="prop-hitbox-points" rows="5">${pointsString}</textarea>
          <p class="property-hint">Un point par ligne, coordonnées relatives au centre (ex&nbsp;: -30, 20).</p>
          <button class="btn btn-secondary" id="btn-obstacle-reset-polygon">Réinitialiser</button>
        </div>`;
      }

      html += `<div class="property-group">
        <label class="property-label">Sprite actif</label>
        <input type="text" class="property-input" value="${obstacleElement.sprite ?? ''}" placeholder="Aucun sprite" disabled>
        <p class="property-hint">Sélectionnez un sprite dans le catalogue pour l’appliquer. La hitbox reste indépendante du visuel.</p>
        <button class="btn btn-secondary" id="btn-obstacle-clear-sprite"${obstacleElement.sprite ? '' : ' disabled'}>Retirer le sprite</button>
      </div>`;
    }

    if (element.type === 'ramp') {
      const rampElement = element as Ramp;
      html += `<div class="property-group">
        <label class="property-label">Direction</label>
        <select class="property-input" id="prop-direction">
          <option value="north" ${rampElement.direction === 'north' ? 'selected' : ''}>Nord (↑)</option>
          <option value="south" ${rampElement.direction === 'south' ? 'selected' : ''}>Sud (↓)</option>
          <option value="east" ${rampElement.direction === 'east' ? 'selected' : ''}>Est (→)</option>
          <option value="west" ${rampElement.direction === 'west' ? 'selected' : ''}>Ouest (←)</option>
        </select>
      </div>`;

      html += `<div class="property-group">
        <div class="property-row">
          <div>
            <label class="property-label">Altitude départ</label>
            <input type="number" class="property-input" id="prop-elevation-start" value="${rampElement.elevationStart}">
          </div>
          <div>
            <label class="property-label">Altitude arrivée</label>
            <input type="number" class="property-input" id="prop-elevation-end" value="${rampElement.elevationEnd}">
          </div>
        </div>
      </div>`;

      html += `<div class="property-group">
        <label class="property-label">Sprite actif</label>
        <input type="text" class="property-input" value="${rampElement.sprite ?? ''}" placeholder="Aucun sprite" disabled>
        <p class="property-hint">Sélectionnez un sprite dans le catalogue pour l’appliquer à la rampe.</p>
        <button class="btn btn-secondary" id="btn-ramp-clear-sprite"${rampElement.sprite ? '' : ' disabled'}>Retirer le sprite</button>
      </div>`;
    }

    if (element.type === 'bridge') {
      const bridgeElement = element as Bridge;
      html += `<div class="property-group">
        <label class="property-label">Sprite actif</label>
        <input type="text" class="property-input" value="${bridgeElement.sprite ?? ''}" placeholder="Aucun sprite" disabled>
        <p class="property-hint">Sélectionnez un sprite dans le catalogue pour l’appliquer au pont.</p>
        <button class="btn btn-secondary" id="btn-bridge-clear-sprite"${bridgeElement.sprite ? '' : ' disabled'}>Retirer le sprite</button>
      </div>`;
    }

    html += `<button class="btn btn-danger btn-delete-element" id="btn-delete-element">🗑️ Supprimer</button>`;

    panel.innerHTML = html;
    this.refreshSpriteSelection(element.sprite ?? null);

    // Add event listeners for property inputs
    this.attachPropertyListeners();
  }

  private attachPropertyListeners(): void {
    const element = this.getPrimarySelectedElement();
    if (!element) return;

    const updateProperty = (prop: string, value: any) => {
      (element as any)[prop] = value;
      this.render();
    };

    document.getElementById('prop-x')?.addEventListener('input', (e) => {
      updateProperty('x', parseFloat((e.target as HTMLInputElement).value));
    });

    document.getElementById('prop-y')?.addEventListener('input', (e) => {
      updateProperty('y', parseFloat((e.target as HTMLInputElement).value));
    });

    document.getElementById('prop-width')?.addEventListener('input', (e) => {
      updateProperty('width', parseFloat((e.target as HTMLInputElement).value));
    });

    document.getElementById('prop-height')?.addEventListener('input', (e) => {
      updateProperty('height', parseFloat((e.target as HTMLInputElement).value));
    });

    document.getElementById('prop-elevation')?.addEventListener('input', (e) => {
      updateProperty('elevation', parseFloat((e.target as HTMLInputElement).value));
    });

    document.getElementById('prop-direction')?.addEventListener('change', (e) => {
      updateProperty('direction', (e.target as HTMLSelectElement).value as RampDirection);
    });

    document.getElementById('prop-elevation-start')?.addEventListener('input', (e) => {
      updateProperty('elevationStart', parseFloat((e.target as HTMLInputElement).value));
    });

    document.getElementById('prop-elevation-end')?.addEventListener('input', (e) => {
      updateProperty('elevationEnd', parseFloat((e.target as HTMLInputElement).value));
    });

    document.getElementById('prop-rotation')?.addEventListener('input', (e) => {
      updateProperty('rotation', parseFloat((e.target as HTMLInputElement).value));
    });

    document.getElementById('prop-scale')?.addEventListener('input', (e) => {
      updateProperty('scale', parseFloat((e.target as HTMLInputElement).value));
    });

    document.getElementById('prop-zindex')?.addEventListener('input', (e) => {
      updateProperty('zIndex', parseFloat((e.target as HTMLInputElement).value));
    });

    document.getElementById('btn-delete-element')?.addEventListener('click', () => {
      this.deleteElements([element.id]);
    });

    if (element.type === 'obstacle') {
      const obstacleElement = element as Obstacle;
      const shapeSelect = document.getElementById('prop-hitbox-shape') as HTMLSelectElement | null;
      const radiusInput = document.getElementById('prop-hitbox-radius') as HTMLInputElement | null;
      const widthInput = document.getElementById('prop-hitbox-width') as HTMLInputElement | null;
      const heightInput = document.getElementById('prop-hitbox-height') as HTMLInputElement | null;
      const polygonTextarea = document.getElementById('prop-hitbox-points') as HTMLTextAreaElement | null;
      const resetPolygonButton = document.getElementById('btn-obstacle-reset-polygon') as HTMLButtonElement | null;
      const clearSpriteButton = document.getElementById('btn-obstacle-clear-sprite') as HTMLButtonElement | null;

      const applyHitbox = (hitbox: ObstacleHitbox, options?: { refreshPanel?: boolean; saveHistory?: boolean }) => {
        this.setObstacleHitbox(obstacleElement, hitbox, {
          refreshPanel: options?.refreshPanel,
          saveHistory: options?.saveHistory
        });
      };

      shapeSelect?.addEventListener('change', (e) => {
        const value = (e.target as HTMLSelectElement).value;
        const currentHitbox = this.getObstacleHitbox(obstacleElement);
        switch (value) {
          case 'circle':
            applyHitbox(
              {
                shape: 'circle',
                radius:
                  currentHitbox.shape === 'circle'
                    ? currentHitbox.radius
                    : obstacleElement.radius || LevelEditor.DEFAULT_OBSTACLE_RADIUS
              },
              { refreshPanel: true, saveHistory: true }
            );
            break;
          case 'rectangle': {
            let width = LevelEditor.DEFAULT_OBSTACLE_RECT.width;
            let height = LevelEditor.DEFAULT_OBSTACLE_RECT.height;
            if (currentHitbox.shape === 'rectangle') {
              width = currentHitbox.width;
              height = currentHitbox.height;
            } else if (currentHitbox.shape === 'circle') {
              width = height = currentHitbox.radius * Math.SQRT2;
            }
            applyHitbox({ shape: 'rectangle', width, height }, { refreshPanel: true, saveHistory: true });
            break;
          }
          case 'polygon':
            applyHitbox(
              { shape: 'polygon', points: LevelEditor.DEFAULT_OBSTACLE_POLYGON.map(p => ({ ...p })) },
              { refreshPanel: true, saveHistory: true }
            );
            break;
        }
      });

      radiusInput?.addEventListener('input', (e) => {
        const value = parseFloat((e.target as HTMLInputElement).value);
        if (!Number.isFinite(value)) return;
        const clamped = Math.max(LevelEditor.MIN_OBSTACLE_RADIUS, value);
        applyHitbox({ shape: 'circle', radius: clamped });
      });

      const handleRectangleChange = () => {
        if (!widthInput || !heightInput) return;
        const width = parseFloat(widthInput.value);
        const height = parseFloat(heightInput.value);
        if (!Number.isFinite(width) || !Number.isFinite(height)) return;
        applyHitbox({
          shape: 'rectangle',
          width: Math.max(LevelEditor.MIN_OBSTACLE_SIZE, width),
          height: Math.max(LevelEditor.MIN_OBSTACLE_SIZE, height)
        });
      };

      widthInput?.addEventListener('input', handleRectangleChange);
      heightInput?.addEventListener('input', handleRectangleChange);

      polygonTextarea?.addEventListener('blur', (e) => {
        const textarea = e.target as HTMLTextAreaElement;
        const parsed = this.parsePolygonPoints(textarea.value);
        if (!parsed) {
          const current = this.getObstacleHitbox(obstacleElement);
          const points =
            current.shape === 'polygon'
              ? current.points
              : LevelEditor.DEFAULT_OBSTACLE_POLYGON;
          textarea.value = this.polygonPointsToString(points);
          return;
        }
        applyHitbox({ shape: 'polygon', points: parsed });
      });

      polygonTextarea?.addEventListener('input', () => {
        polygonTextarea.classList.remove('input-error');
      });

      resetPolygonButton?.addEventListener('click', () => {
        applyHitbox(
          { shape: 'polygon', points: LevelEditor.DEFAULT_OBSTACLE_POLYGON.map(p => ({ ...p })) },
          { saveHistory: true }
        );
        if (polygonTextarea) {
          polygonTextarea.value = this.polygonPointsToString(LevelEditor.DEFAULT_OBSTACLE_POLYGON);
        }
      });

      clearSpriteButton?.addEventListener('click', () => {
        if (!obstacleElement.sprite) return;
        obstacleElement.sprite = undefined;
        this.render();
        this.refreshSpriteSelection(null);
        this.updatePropertiesPanel();
        this.saveHistory();
      });
    }

    if (element.type === 'ramp' || element.type === 'bridge') {
      const clearId = element.type === 'ramp' ? 'btn-ramp-clear-sprite' : 'btn-bridge-clear-sprite';
      const clearSpriteButton = document.getElementById(clearId) as HTMLButtonElement | null;
      clearSpriteButton?.addEventListener('click', () => {
        if (!element.sprite) return;
        element.sprite = undefined;
        this.render();
        this.refreshSpriteSelection(null);
        this.updatePropertiesPanel();
        this.saveHistory();
      });
    }

    if ('radius' in element && element.type !== 'obstacle') {
      const circleElement = element as CircleElement;
      document.getElementById('prop-radius')?.addEventListener('input', (e) => {
        const rawValue = parseFloat((e.target as HTMLInputElement).value);
        const clamped = Number.isFinite(rawValue) ? Math.max(5, rawValue) : circleElement.radius;
        updateProperty('radius', clamped);
      });
    }
  }

  private deleteElements(ids: string[]): void {
    const uniqueIds = Array.from(new Set(ids));
    if (uniqueIds.length === 0) return;

    const idSet = new Set(uniqueIds);
    this.state.elements = this.state.elements.filter(el => !idSet.has(el.id));
    this.clearSelection({ render: false, updatePanel: false });

    this.saveHistory();
    this.updatePropertiesPanel();
    this.updateElementCount();
    this.render();
  }

  private copySelection(): void {
    if (this.state.selectedIds.length === 0) return;
    const copies: LevelElement[] = [];

    for (const id of this.state.selectedIds) {
      const element = this.state.elements.find(el => el.id === id);
      if (element) {
        copies.push(JSON.parse(JSON.stringify(element)));
      }
    }

    this.clipboard = copies.length > 0 ? copies : null;
  }

  private pasteSelection(): void {
    if (!this.clipboard || this.clipboard.length === 0) return;

    const timestamp = Date.now();
    const newIds: string[] = [];
    const offsetStep = 20;
    let offsetMultiplier = 1;

    for (let i = 0; i < this.clipboard.length; i++) {
      const original = this.clipboard[i];
      const newElement = JSON.parse(JSON.stringify(original)) as LevelElement;
      newElement.id = `${newElement.type}_${timestamp}_${i}`;
      newElement.x += offsetStep * offsetMultiplier;
      newElement.y += offsetStep * offsetMultiplier;
      delete (newElement as any).zIndex;

      this.addElement(newElement, { select: false });
      newIds.push(newElement.id);
      offsetMultiplier++;
    }

    this.setSelection(newIds, { render: false, updatePanel: false });
    this.saveHistory();
    this.updatePropertiesPanel();
    this.updateElementCount();
    this.render();
  }

  private saveHistory(): void {
    // Remove any history after current index
    this.history = this.history.slice(0, this.historyIndex + 1);
    
    // Save current state
    this.history.push(JSON.parse(JSON.stringify(this.state)));
    this.historyIndex++;

    // Limit history size
    if (this.history.length > 50) {
      this.history.shift();
      this.historyIndex--;
    }
  }

  private undo(): void {
    if (this.historyIndex > 0) {
      this.historyIndex--;
      this.state = JSON.parse(JSON.stringify(this.history[this.historyIndex]));
      this.updatePropertiesPanel();
      this.updateElementCount();
      this.render();
    }
  }

  private redo(): void {
    if (this.historyIndex < this.history.length - 1) {
      this.historyIndex++;
      this.state = JSON.parse(JSON.stringify(this.history[this.historyIndex]));
      this.updatePropertiesPanel();
      this.updateElementCount();
      this.render();
    }
  }

  private updateElementCount(): void {
    document.getElementById('element-count')!.textContent = this.state.elements.length.toString();
  }

  private updateViewportInfo(): void {
    const viewportInfo = document.getElementById('viewport-info');
    if (viewportInfo) {
      viewportInfo.textContent = `Viewport: (${Math.round(-this.state.panX)}, ${Math.round(-this.state.panY)})`;
    }
  }

  private resetView(): void {
    this.state.panX = 0;
    this.state.panY = 0;
    this.setZoom(1);
  }

  private exportLevel(): void {
    const levelData = this.convertToLevelData();
    const json = JSON.stringify(levelData, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `${this.state.levelName.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.json`;
    a.click();
    
    URL.revokeObjectURL(url);
  }

  private convertToLevelData(): LevelData {
    const levelData: LevelData = {
      name: this.state.levelName,
      start: { x: 360, y: 1100 },
      parking: { x: 360, y: 300, width: 120, height: 160 },
      walls: [],
      obstacles: [],
      ramps: [],
      bridges: [],
      platforms: [],
      decorations: [],
      roadTiles: [],
      grassTiles: []
    };

    for (const element of this.state.elements) {
      switch (element.type) {
        case 'start':
          levelData.start = { x: Math.round(element.x), y: Math.round(element.y) };
          break;
        case 'parking':
          levelData.parking = {
            x: Math.round(element.x),
            y: Math.round(element.y),
            width: Math.round((element as ParkingZone).width),
            height: Math.round((element as ParkingZone).height),
            ...(element.zIndex !== undefined ? { zIndex: element.zIndex } : {})
          };
          break;
        case 'wall':
          levelData.walls.push({
            x: Math.round(element.x),
            y: Math.round(element.y),
            width: Math.round((element as Wall).width),
            height: Math.round((element as Wall).height),
            ...(element.rotation !== undefined ? { rotation: element.rotation } : {}),
            ...(element.sprite && { sprite: element.sprite }),
            ...(element.zIndex !== undefined ? { zIndex: element.zIndex } : {})
          });
          break;
        case 'obstacle': {
          const obstacleElement = element as Obstacle;
          const hitbox = this.getObstacleHitbox(obstacleElement);
          levelData.obstacles.push({
            x: Math.round(element.x),
            y: Math.round(element.y),
            radius: Math.round(obstacleElement.radius),
            hitbox: this.serializeObstacleHitbox(hitbox),
            ...(element.sprite && { sprite: element.sprite }),
            ...(element.zIndex !== undefined ? { zIndex: element.zIndex } : {})
          });
          break;
        }
        case 'ramp':
        levelData.ramps!.push({
          x: Math.round(element.x),
          y: Math.round(element.y),
          width: Math.round((element as Ramp).width),
          height: Math.round((element as Ramp).height),
          elevationStart: Math.round((element as Ramp).elevationStart),
          elevationEnd: Math.round((element as Ramp).elevationEnd),
          direction: (element as Ramp).direction,
          rotation: (element as Ramp).rotation || 0,
          ...(element.sprite && { sprite: element.sprite }),
          ...(element.zIndex !== undefined ? { zIndex: element.zIndex } : {})
        });
          break;
        case 'bridge':
          levelData.bridges!.push({
            x: Math.round(element.x),
            y: Math.round(element.y),
            width: Math.round((element as Bridge).width),
            height: Math.round((element as Bridge).height),
            elevation: (element as Bridge).elevation,
            rotation: (element as Bridge).rotation || 0,
          ...(element.sprite && { sprite: element.sprite }),
          ...(element.zIndex !== undefined ? { zIndex: element.zIndex } : {})
          });
          break;
        case 'platform':
          levelData.platforms!.push({
            x: Math.round(element.x),
            y: Math.round(element.y),
            width: Math.round((element as Platform).width),
            height: Math.round((element as Platform).height),
            elevation: (element as Platform).elevation,
            rotation: (element as Platform).rotation || 0,
          ...(element.sprite && { sprite: element.sprite }),
          ...(element.zIndex !== undefined ? { zIndex: element.zIndex } : {})
          });
          break;
        case 'roadTile':
          levelData.roadTiles!.push({
            x: Math.round(element.x),
            y: Math.round(element.y),
            tileKey: (element as RoadTile).tileKey,
            ...(element.zIndex !== undefined ? { zIndex: element.zIndex } : {})
          });
          break;
        case 'grassTile':
          levelData.grassTiles!.push({
            x: Math.round(element.x),
            y: Math.round(element.y),
            tileKey: (element as GrassTile).tileKey,
            ...(element.zIndex !== undefined ? { zIndex: element.zIndex } : {})
          });
          break;
        case 'decoration':
          levelData.decorations!.push({
            type: (element as Decoration).decorationType,
            x: Math.round(element.x),
            y: Math.round(element.y),
            scale: (element as Decoration).scale,
            rotation: element.rotation || 0,
            sprite: (element as Decoration).sprite || (element as Decoration).decorationType,
            ...(element.zIndex !== undefined ? { zIndex: element.zIndex } : {})
          });
          break;
      }
    }

    // Clean up empty arrays
    if (levelData.ramps!.length === 0) delete levelData.ramps;
    if (levelData.bridges!.length === 0) delete levelData.bridges;
    if (levelData.platforms!.length === 0) delete levelData.platforms;
    if (levelData.decorations!.length === 0) delete levelData.decorations;
    if (levelData.roadTiles!.length === 0) delete levelData.roadTiles;
    if (levelData.grassTiles!.length === 0) delete levelData.grassTiles;

    return levelData;
  }

  private importLevel(): void {
    document.getElementById('file-input')?.click();
  }

  private loadLevelFromFile(file: File): void {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = e.target?.result as string;
        const levelData: LevelData = JSON.parse(json);
        this.loadLevelData(levelData);
      } catch (error) {
        alert('Erreur lors du chargement du fichier: ' + error);
      }
    };
    reader.readAsText(file);
  }

  private loadLevelData(levelData: LevelData): void {
    this.state.elements = [];
    this.state.levelName = levelData.name;
    (document.getElementById('level-name') as HTMLInputElement).value = levelData.name;
    this.clearSelection({ render: false, updatePanel: false });

    // Load start
    const startId = `start_${Date.now()}`;
    this.addElement({
      id: startId,
      type: 'start',
      x: levelData.start.x,
      y: levelData.start.y
    }, { select: false });

    // Load parking
    const parkingId = `parking_${Date.now()}`;
    this.addElement({
      id: parkingId,
      type: 'parking',
      x: levelData.parking.x,
      y: levelData.parking.y,
      width: levelData.parking.width,
      height: levelData.parking.height,
      zIndex: levelData.parking.zIndex
    }, { select: false });

    // Load walls
    levelData.walls.forEach((wall, i) => {
      this.addElement({
        id: `wall_${Date.now()}_${i}`,
        type: 'wall',
        x: wall.x,
        y: wall.y,
        width: wall.width,
        height: wall.height,
        rotation: wall.rotation ?? 0,
        sprite: wall.sprite,
        zIndex: wall.zIndex
      }, { select: false });
    });

    // Load obstacles
    levelData.obstacles.forEach((obstacle, i) => {
      const obstacleHitbox = this.sanitizeObstacleHitbox(obstacle.hitbox as ObstacleHitbox | undefined, obstacle.radius);
      const obstacleRadius = this.computeObstacleBoundingRadius(obstacleHitbox);
      this.addElement({
        id: `obstacle_${Date.now()}_${i}`,
        type: 'obstacle',
        x: obstacle.x,
        y: obstacle.y,
        radius: obstacleRadius,
        hitbox: this.cloneObstacleHitbox(obstacleHitbox),
        sprite: obstacle.sprite,
        zIndex: obstacle.zIndex
      }, { select: false });
    });

    // Load ramps
    levelData.ramps?.forEach((ramp, i) => {
      const elevationStart =
        typeof ramp.elevationStart === 'number' ? ramp.elevationStart : 0;
      const elevationEnd =
        typeof ramp.elevationEnd === 'number' ? ramp.elevationEnd : (typeof (ramp as any).elevation === 'number' ? (ramp as any).elevation : 60);
      const direction: RampDirection =
        (ramp.direction as RampDirection) ?? this.inferRampDirection(ramp);

      this.addElement({
        id: `ramp_${Date.now()}_${i}`,
        type: 'ramp',
        x: ramp.x,
        y: ramp.y,
        width: ramp.width,
        height: ramp.height,
        elevationStart,
        elevationEnd,
        direction,
        rotation: ramp.rotation ?? 0,
        sprite: ramp.sprite,
        zIndex: ramp.zIndex
      }, { select: false });
    });

    // Load bridges
    levelData.bridges?.forEach((bridge, i) => {
      this.addElement({
        id: `bridge_${Date.now()}_${i}`,
        type: 'bridge',
        x: bridge.x,
        y: bridge.y,
        width: bridge.width,
        height: bridge.height,
        elevation: bridge.elevation,
        rotation: bridge.rotation,
        sprite: bridge.sprite,
        zIndex: bridge.zIndex
      }, { select: false });
    });

    // Load platforms
    levelData.platforms?.forEach((platform, i) => {
      this.addElement({
        id: `platform_${Date.now()}_${i}`,
        type: 'platform',
        x: platform.x,
        y: platform.y,
        width: platform.width,
        height: platform.height,
        elevation: platform.elevation,
        rotation: platform.rotation,
        sprite: platform.sprite,
        zIndex: platform.zIndex
      }, { select: false });
    });

    // Load road tiles
    levelData.roadTiles?.forEach((tile, i) => {
      this.addElement({
        id: `roadTile_${Date.now()}_${i}`,
        type: 'roadTile',
        x: tile.x,
        y: tile.y,
        tileKey: tile.tileKey,
        zIndex: tile.zIndex
      }, { select: false });
    });

    // Load grass tiles
    levelData.grassTiles?.forEach((tile, i) => {
      this.addElement({
        id: `grassTile_${Date.now()}_${i}`,
        type: 'grassTile',
        x: tile.x,
        y: tile.y,
        tileKey: tile.tileKey,
        zIndex: tile.zIndex
      }, { select: false });
    });

    // Load decorations
    levelData.decorations?.forEach((deco, i) => {
      this.addElement({
        id: `decoration_${Date.now()}_${i}`,
        type: 'decoration',
        x: deco.x,
        y: deco.y,
        decorationType: deco.type,
        scale: deco.scale,
        rotation: deco.rotation,
        sprite: deco.sprite || deco.type,
        zIndex: deco.zIndex
      }, { select: false });
    });

    this.saveHistory();
    this.updateElementCount();
    this.render();
  }

  private inferRampDirection(ramp: { width: number; height: number; rotation?: number }): RampDirection {
    const rotation = ((ramp.rotation ?? 0) % 360 + 360) % 360;

    if (rotation >= 45 && rotation < 135) {
      return 'east';
    }
    if (rotation >= 135 && rotation < 225) {
      return 'south';
    }
    if (rotation >= 225 && rotation < 315) {
      return 'west';
    }

    if (ramp.height > ramp.width) {
      return 'north';
    }

    return 'east';
  }

  private clearLevel(): void {
    if (confirm('Êtes-vous sûr de vouloir tout effacer ?')) {
      this.state.elements = [];
      this.clearSelection({ render: false, updatePanel: false });
      this.saveHistory();
      this.updatePropertiesPanel();
      this.updateElementCount();
      this.render();
    }
  }

  private mapCategoryNameToKey(name: string): SpriteInfo['category'] {
    if (name.includes('Route')) return 'roadTiles';
    if (name.includes('Herbe')) return 'grassTiles';
    if (name.startsWith('Décorations')) return 'decorations';
    if (name.startsWith('Obstacles')) return 'obstacles';
    if (name === 'Marquages') return 'markings';
    if (name === 'Véhicules') return 'vehicles';
    return 'decorations';
  }

  private preloadSprite(key: string, path: string): void {
    if (this.sprites.has(key) || this.spriteLoading.has(key)) return;

    this.spriteLoading.add(key);
    const img = new Image();
    img.onload = () => {
      this.sprites.set(key, img);
      this.spriteLoading.delete(key);
      this.render();
    };
    img.onerror = () => {
      console.error(`Erreur lors du chargement du sprite ${key} (${path})`);
      this.spriteLoading.delete(key);
    };
    img.src = path;
  }

  private getSpriteImageByKey(key?: string | null): HTMLImageElement | null {
    if (!key) return null;
    const cached = this.sprites.get(key);
    if (cached) return cached;

    const info = this.availableSprites.find(s => s.key === key);
    if (info) {
      this.preloadSprite(info.key, info.path);
    } else {
      const catalogEntry = getSpriteByKey(key);
      if (catalogEntry) {
        this.preloadSprite(catalogEntry.key, catalogEntry.path);
      }
    }
    return null;
  }

  private loadAvailableSprites(): void {
    const flattenedSprites: SpriteInfo[] = [];

    SPRITE_CATALOG.forEach(category => {
      category.sprites.forEach(sprite => {
        const categoryKey = this.mapCategoryNameToKey(category.name);
        flattenedSprites.push({
          key: sprite.key,
          name: sprite.name,
          path: sprite.path,
          category: categoryKey
        });
        this.preloadSprite(sprite.key, sprite.path);
      });
    });

    this.availableSprites = flattenedSprites;
    this.renderSpriteCatalog();
  }

  private renderSpriteCatalog(): void {
    const catalog = document.getElementById('sprite-catalog')!;
    catalog.innerHTML = '';

    SPRITE_CATALOG.forEach(category => {
      const categoryDiv = document.createElement('div');
      categoryDiv.className = 'sprite-category';
      categoryDiv.style.marginBottom = '1rem';
      
      const header = document.createElement('h4');
      header.textContent = category.name;
      header.style.fontSize = '0.9rem';
      header.style.marginBottom = '0.5rem';
      header.style.color = '#fff';
      categoryDiv.appendChild(header);

      const gridDiv = document.createElement('div');
      gridDiv.className = 'sprite-grid';
      gridDiv.style.display = 'grid';
      gridDiv.style.gridTemplateColumns = 'repeat(auto-fill, minmax(50px, 1fr))';
      gridDiv.style.gap = '0.5rem';

      category.sprites.forEach(sprite => {
        const spriteDiv = document.createElement('div');
        spriteDiv.className = 'sprite-item';
        spriteDiv.title = sprite.name;
        spriteDiv.style.cursor = 'pointer';
        spriteDiv.style.border = '2px solid transparent';
        spriteDiv.style.padding = '4px';
        spriteDiv.style.borderRadius = '4px';
        spriteDiv.style.transition = 'all 0.2s';
        spriteDiv.dataset.spriteKey = sprite.key;
        
        spriteDiv.addEventListener('click', () => {
          this.state.selectedSprite = sprite.key;
          const selectedElement = this.getPrimarySelectedElement();
          if (selectedElement && this.elementSupportsSpriteEditing(selectedElement)) {
            selectedElement.sprite = sprite.key;
            this.render();
            this.updatePropertiesPanel();
            this.saveHistory();
          } else {
            this.refreshSpriteSelection();
          }
        });

        const img = document.createElement('img');
        img.src = sprite.path;
        img.alt = sprite.name;
        img.style.width = '100%';
        img.style.height = 'auto';
        img.style.display = 'block';
        spriteDiv.appendChild(img);

        gridDiv.appendChild(spriteDiv);
      });

      categoryDiv.appendChild(gridDiv);
      catalog.appendChild(categoryDiv);
    });

    this.refreshSpriteSelection();
  }

  private async loadLevelList(): Promise<void> {
    try {
      console.log('🔍 Tentative de chargement de la liste des niveaux...');
      const response = await fetch('http://localhost:3002/api/levels');
      console.log('📡 Réponse reçue, status:', response.status);
      
      const data = await response.json();
      console.log('📦 Données reçues:', data);
      
      const levels = data.levels;
      
      if (!levels || levels.length === 0) {
        console.warn('⚠️ Aucun niveau trouvé dans la réponse');
        return;
      }
      
      const select = document.getElementById('level-selector') as HTMLSelectElement;
      if (!select) {
        console.error('❌ Élément level-selector introuvable');
        return;
      }
      
      select.innerHTML = '<option value="">Choisir un niveau...</option>';
      
      levels.forEach((filename: string) => {
        const option = document.createElement('option');
        option.value = filename;
        option.textContent = filename.replace('.json', '');
        select.appendChild(option);
      });

      console.log('✓ Liste des niveaux chargée:', levels.length, 'niveau(x)');
    } catch (error) {
      console.error('❌ Erreur chargement liste:', error);
      console.error('👉 Assurez-vous que le serveur est démarré: npm run dev:editor-server');
    }
  }

  private async loadLevelFromServer(filename: string): Promise<void> {
    try {
      const response = await fetch(`http://localhost:3002/api/levels/${filename}`);
      const { data } = await response.json();
      this.state.currentLevelPath = filename;
      this.loadLevelData(data);
      console.log('✓ Niveau chargé:', filename);
    } catch (error) {
      alert('Erreur lors du chargement: ' + error);
    }
  }

  private async saveLevel(): Promise<void> {
    if (!this.state.currentLevelPath) {
      this.saveAsLevel();
      return;
    }

    try {
      const levelData = this.convertToLevelData();
      const response = await fetch(`http://localhost:3002/api/levels/${this.state.currentLevelPath}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(levelData)
      });
      
      const result = await response.json();
      alert(result.message);
      console.log('✓ Niveau sauvegardé:', this.state.currentLevelPath);
    } catch (error) {
      alert('Erreur lors de la sauvegarde: ' + error + '\n\nAssurez-vous que le serveur est démarré (npm run dev:editor-server)');
    }
  }

  private async saveAsLevel(): Promise<void> {
    const filename = prompt('Nom du fichier (ex: level4.json):', 'level4.json');
    if (!filename) return;
    
    this.state.currentLevelPath = filename;
    await this.saveLevel();
  }

  private getWallEndpoints(wall: Wall): { start: { x: number; y: number }; end: { x: number; y: number } } {
    const rotation = ((wall.rotation ?? 0) * Math.PI) / 180;
    const halfLength = wall.width / 2;
    const cos = Math.cos(rotation);
    const sin = Math.sin(rotation);
    const start = {
      x: wall.x - cos * halfLength,
      y: wall.y - sin * halfLength
    };
    const end = {
      x: wall.x + cos * halfLength,
      y: wall.y + sin * halfLength
    };
    return { start, end };
  }

  private findWallHandleAt(
    x: number,
    y: number
  ): { wall: Wall; handle: 'start' | 'end' } | null {
    const threshold = LevelEditor.WALL_HANDLE_RADIUS / this.state.zoom;

    for (let i = this.state.elements.length - 1; i >= 0; i--) {
      const element = this.state.elements[i];
      if (element.type !== 'wall') continue;
      const wall = element as Wall;
      const { start, end } = this.getWallEndpoints(wall);
      const distStart = Math.hypot(start.x - x, start.y - y);
      if (distStart <= threshold) {
        return { wall, handle: 'start' };
      }
      const distEnd = Math.hypot(end.x - x, end.y - y);
      if (distEnd <= threshold) {
        return { wall, handle: 'end' };
      }
    }
    return null;
  }

  private updateWallResize(pos: { x: number; y: number }): void {
    if (!this.resizingWall) return;

    const wall = this.state.elements.find(el => el.id === this.resizingWall!.id) as Wall | undefined;
    if (!wall) return;

    const targetX = this.snap(pos.x);
    const targetY = this.snap(pos.y);

    const opposite = this.resizingWall.opposite;
    let dx = targetX - opposite.x;
    let dy = targetY - opposite.y;
    let length = Math.hypot(dx, dy);

    if (length < LevelEditor.MIN_WALL_LENGTH) {
      const scale = LevelEditor.MIN_WALL_LENGTH / (length || 1);
      dx *= scale;
      dy *= scale;
      length = LevelEditor.MIN_WALL_LENGTH;
    }

    if (Math.abs(dx) < 0.0001 && Math.abs(dy) < 0.0001) {
      const fallbackRotation = ((wall.rotation ?? 0) * Math.PI) / 180;
      dx = Math.cos(fallbackRotation) * length;
      dy = Math.sin(fallbackRotation) * length;
    }

    const rotation = Math.atan2(dy, dx);
    const midpointX = opposite.x + dx / 2;
    const midpointY = opposite.y + dy / 2;

    wall.x = midpointX;
    wall.y = midpointY;
    wall.width = length;
    wall.rotation = (rotation * 180) / Math.PI;

    this.updatePropertiesPanel();
    this.render();
  }
}

// Initialize editor when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new LevelEditor();
});

