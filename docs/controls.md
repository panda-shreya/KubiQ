# Controls & Keyboard Shortcuts

KUBIQ supports three ways to interact with the 3D cube in both the **3D Studio** (`/simulator`) and the **Step-by-Step Guide** (`/step-by-step`): direct sticker dragging, keyboard shortcuts, and tactile layer buttons.

---

## Camera & Mouse / Touch Controls

| Action | Desktop | Mobile / Tablet |
| --- | --- | --- |
| **Turn a layer** | Left-drag directly on a sticker | Drag directly on a sticker |
| **Orbit camera** | Right-drag on empty space | Drag on empty space with two fingers |
| **Zoom in / out** | Scroll wheel | Pinch gesture |
| **Select + arrow turn** | Click a sticker, then press an Arrow key | Tap a sticker, or use move buttons |

> **Tip:** Left-drag turns are projected onto the active camera angle so swiping always rotates the layer in the direction you expect—even on the `U` and `D` faces.

---

## Keyboard Shortcuts

Pressing a lowercase letter performs a **90° clockwise** turn. Holding `Shift` (uppercase) performs a **90° counter-clockwise (prime)** turn.

### Outer Face Turns (2×2 & 3×3)

| Key | Move | Face |
| :---: | :---: | --- |
| `u` / `U` | `U` / `U'` | Up (top) |
| `d` / `D` | `D` / `D'` | Down (bottom) |
| `r` / `R` | `R` / `R'` | Right |
| `l` / `L` | `L` / `L'` | Left |
| `f` / `F` | `F` / `F'` | Front |
| `b` / `B` | `B` / `B'` | Back |

### Middle Slice Turns (3×3 Only)

| Key | Move | Slice |
| :---: | :---: | --- |
| `m` / `M` | `M` / `M'` | Middle slice (between `L` and `R`) |
| `e` / `E` | `E` / `E'` | Equator slice (between `U` and `D`) |
| `s` / `S` | `S` / `S'` | Standing slice (between `F` and `B`) |

---

## Step-by-Step & Learn Hub Navigation

- **`ArrowLeft` / `ArrowRight`**: Move to the previous or next step/slide (when no sticker is selected for arrow-key turns).
- **`Escape`**: Close the Auth modal or the mobile Inspector drawer.
- **Touch Swipe** (`/learn`): Swipe left or right to advance between curriculum slides.

---

## Timed Solve Behavior

1. Click **Start** in the Chronometer card to scramble and arm the timer.
2. The timer waits in the **Armed** state until you make your first manual move.
3. Solving the cube automatically stops the timer (and saves the result if you are signed in).
4. Triggering **Solve**, **Reset**, or applying AI Coach moves cancels an active timed solve.
