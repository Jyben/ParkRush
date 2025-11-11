You are an expert TypeScript game developer specialized in 2D web games using Phaser 3 and Matter.js.

Your task:
Build a small playable 2D prototype inspired by “You Suck at Parking”.  
The game must run in the browser (desktop and mobile) and also be installable as a PWA.

---

## 🎯 Objective
Create a top-down driving game where the player must park a small car inside a green parking zone without crashing.  
The car automatically accelerates forward; the player only controls direction (left/right) and possibly a brake.

The prototype should be short, polished, and mobile-friendly.

---

## ⚙️ Tech stack
- **Language:** TypeScript
- **Framework:** Phaser 3
- **Physics:** Matter.js
- **Orientation:** Portrait (mobile) + Responsive (desktop)
- **Packaging:** PWA ready (manifest + service worker)
- **Build target:** modern browsers, 60fps

---

## 🧱 Gameplay logic
- The car moves forward automatically at a constant or slowly accelerating speed.
- Player controls:
  - `Left` / `Right` (keyboard or on-screen buttons)
  - Optional `Brake`
- If the car collides with any wall or obstacle → small bounce + reset to start.
- If the car’s center is fully inside the “parking” rectangle and its speed is < 0.5 → success.
- Display “✅ Parked!” or equivalent when successful.

---

## 🕹️ Controls
| Platform | Input | Description |
|-----------|--------|-------------|
| Desktop | ArrowLeft / ArrowRight or A/D | Turn left/right |
| Mobile | Two on-screen buttons ◀ ▶ | Tap or hold to steer |
| Optional | Brake button | Slow down movement |

---

## 🎨 Art style
- 2D top-down perspective.
- Flat cartoon look (gray road, green parking, blue car).
- Add light feedback: dust trail, small vibration (if supported), “thunk” sound on crash.
- Keep visuals minimal and readable.

---

## 🗺️ Levels
Include **3 short levels**:
1. Straight road + single parking zone.  
2. Curved path with a turn.  
3. Narrow route with a few cones to avoid.

Use **Tiled JSON** format for level layout (parsed at runtime).

### Altitude & Ponts (optionnel avancé)
Le moteur peut désormais simuler une altitude continue pour gérer rampes, ponts et futures mécaniques (sauts, plateformes).

- Chaque niveau peut définir des `ramps`, `bridges` et `platforms`.
- Les rampes doivent préciser la variation d’altitude à franchir :
  ```jsonc
  {
    "x": 400,
    "y": 520,
    "width": 120,
    "height": 80,
    "rotation": 0,
    "elevationStart": 0,
    "elevationEnd": 50,
    "direction": "north" // north|south|east|west
  }
  ```
  - `direction` indique le sens de montée (origine en haut-gauche, `north` = monter vers y décroissant, `east` = vers x croissant, etc.).
  - `elevationStart` et `elevationEnd` sont exprimées en pixels (hauteur relative). Une descente se représente en inversant ces valeurs.
- Un `bridge` décrit un tablier à altitude constante :
  ```jsonc
  {
    "x": 460,
    "y": 500,
    "width": 160,
    "height": 60,
    "rotation": 0,
    "elevation": 50
  }
  ```
- Une `platform` fonctionne comme un pont statique mais sans rampes associées (plateforme suspendue).

Lorsque la voiture se déplace, l’altitude est interpolée sur les rampes, conservée sur les ponts, puis redescend quand elle quitte les sections surélevées. Les collisions prennent en compte cet écart d’altitude pour permettre notamment de passer sous un pont sans collision.

---

## 🧩 Code structure
- `GameScene.ts` – main loop, collision detection, win/lose logic.
- `Car.ts` – entity controlling physics, steering, acceleration.
- `ParkingZone.ts` – success detection.
- `LevelLoader.ts` – parse Tiled JSON → Matter bodies and tiles.
- `UIManager.ts` – buttons, HUD, restart/next level messages.

---

## 📱 Mobile & PWA
- Add manifest and service worker for installable PWA.
- Use responsive scaling and safe area margins.
- Buttons ≥ 56px, clearly visible.
- Vibrate on collision (if supported).
- Lazy-load assets and levels.

---

## 📦 Deliverables
1. Source code in TypeScript (Phaser 3 + Matter.js)
2. 3 playable levels
3. Responsive UI with mobile controls
4. PWA installable version
5. README explaining:
   - local setup
   - adding a new Tiled level
   - optional Capacitor build steps for native export

---

## 💡 Guidelines
- Target smooth 60fps gameplay.
- Keep total bundle under ~5MB.
- Use free or procedural assets (no external dependencies).
- Focus on “fun per second”: short loops, fast retry, crisp feedback.
- Keep code well structured and commented.

---

Deliver a working prototype ready to run locally (`npm run dev`) or deployed to static hosting (e.g., Netlify).


