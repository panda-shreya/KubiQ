# Cube Notation & Quick Algorithms

This reference documents standard Rubik's Cube notation and the built-in algorithm sequences available inside the **KUBIQ 3D Studio** (`Inspector → Algos`).

---

## Standard Face & Slice Moves

Each letter denotes a **90° clockwise turn** when looking directly at that face.

| Symbol | Name | Description |
| :---: | --- | --- |
| `U` | Up | Top layer |
| `D` | Down | Bottom layer |
| `R` | Right | Right layer |
| `L` | Left | Left layer |
| `F` | Front | Front layer facing you |
| `B` | Back | Rear layer facing away |
| `M` | Middle | Vertical center slice between `L` and `R` (follows `L`) |
| `E` | Equator | Horizontal center slice between `U` and `D` (follows `D`) |
| `S` | Standing | Center slice between `F` and `B` (follows `F`) |

---

## Move Modifiers

| Modifier | Example | Meaning |
| :---: | :---: | --- |
| *(none)* | `R` | 90° clockwise turn |
| `'` (prime) | `R'` | 90° counter-clockwise turn |
| `2` | `R2` | 180° double turn (direction does not matter) |

---

## Built-In Quick Algorithms

### 3×3 Sequences

| Name | Notation | Moves |
| --- | --- | :---: |
| **Sexy Move** | `R U R' U'` | 4 |
| **F2L Insert** | `U R U' R'` | 4 |
| **OLL (Sune)** | `R U R' U R U2 R'` | 7 |
| **PLL (U-Perm)** | `R U' R U R U R U' R' U' R2` | 11 |
| **T-Perm** | `R U R' U' R' F R2 U' R' U' R U R' F'` | 14 |

### 2×2 Sequences

| Name | Notation | Moves |
| --- | --- | :---: |
| **Sexy Move** | `R U R' U'` | 4 |
| **Sune (OLL)** | `R U R' U R U2 R'` | 7 |
| **Anti-Sune** | `R U2 R' U' R U' R'` | 7 |
| **Y-Perm** | `F R U' R' U' R U R' F' R U R' U' R' F R F'` | 17 |
| **T-Perm** | `R U R' U' R' F R2 U' R' U' R U R' F'` | 14 |

---

## Default Scramble Lengths

| Cube Size | Scramble Length |
| :---: | :---: |
| **2×2** | 14 moves |
| **3×3** | 25 moves |
| **4×4** *(engine supported)* | 40 moves |
