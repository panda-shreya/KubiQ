# Cube Engine & Studio Architecture

This guide explains how **KUBIQ** keeps its 3D WebGL viewport, 2D face net, move queue, backend API, and solver runtimes strictly synchronized.

---

## High-Level Data Flow

```text
User Input (drag / keyboard / button / algorithm / AI Coach)
  └─> useCubeControls / useSimulatorActions
        └─> useSimulatorQueue (serializes turns into an ordered animation queue)
              └─> InteractiveCube (animates Three.js pivot group at 60fps)
                    └─> onMoveComplete(move)
                          ├─> applyMove() in frontend/src/cube/moves.js
                          ├─> updates CubeState ref + displayState
                          └─> re-renders 3D stickers & 2D Cube Net in sync
```

---

## Key Architectural Principles

### 1. Single Source of Truth for Cube Math
Both the frontend and backend share `frontend/src/cube/`:
- `cubeModel.js` — Size-aware coordinate helpers (`2×2`, `3×3`, `4×4`), sticker indexing, and face sizing.
- `CubeState.js` — Immutable-friendly state wrapper with `createSolvedState(size)` and `getState()`.
- `moves.js` — Deterministic move execution (`applyMove`) used by both the animation queue and server-side replay validation.

### 2. Decoupled Physical vs. Logical State
Inside `InteractiveCube.jsx`:
- **`cubeState`** tracks the *logical* sticker color at every face index.
- **`cubieLayout`** tracks the *physical* `(x, y, z)` coordinates of each Three.js cubie mesh.

When a turn animation finishes, `onMoveComplete` is called **before** updating `cubieLayout` so React batches the state update and avoids single-frame color flashing.

### 3. Queued Animation Lifecycle & WebGL Fallback
`useSimulatorQueue.js` serializes moves like a playlist so concurrent rapid clicks never collide mid-rotation:
- If WebGL crashes or is unavailable, `SimulatorCanvasBoundary` switches the viewport to `CanvasFallbackPanel.jsx`.
- Pending moves drain immediately via `applyMovesInstantly()`, keeping the 2D Cube Net and solver state fully usable without 3D rendering.

### 4. Hybrid Solver Routing
`solveCubeRemote()` in `frontend/src/net/api.js` routes solve requests cleanly by environment and size:

| Environment | Cube Size | Endpoint | Solver Runtime |
| --- | :---: | --- | --- |
| Local Dev (`:5400` → `:5200`) | All sizes | `POST /api/v1/cube/solve` | Node API dispatching to C++/WASM or Python NxN bridge |
| Production (Vercel) | `3×3` | `POST /api/v1/cube/solve` | Compiled C++ WebAssembly path |
| Production (Vercel) | `2×2` | `POST /api/nxn-solve` | Python serverless NxN bridge |

### 5. Theme & Presentation Separation
- Global theme preference is managed in `ThemeContext.jsx` and persisted under `localStorage["simulator-theme"]`.
- All simulator colors resolve through `simulatorTheme.js` and CSS variables (`--sim-panel`, `--sim-card`, `--sim-border`, `--sim-text`), keeping the presentation layer cleanly isolated from cube math and network logic.
