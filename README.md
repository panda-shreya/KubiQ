<div align="center">

  <img src="frontend/public/kubiq-favicon.svg" alt="KUBIQ logo" width="64" height="64" />

  <h1>KUBIQ</h1>

  <p><strong>Precision 3D Cube Studio &amp; Solver</strong></p>
  <p>
    A full-stack interactive 3D Rubik's Cube simulator, guided learning platform, and solver-backed workbench built with React, Three.js, WebAssembly, Python, and Supabase.
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-19-0B0B0C?style=flat-square&logo=react&logoColor=white" alt="React" />
    <img src="https://img.shields.io/badge/Three.js-R3F-0B0B0C?style=flat-square&logo=threedotjs&logoColor=white" alt="Three.js" />
    <img src="https://img.shields.io/badge/Vite-8-0B0B0C?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-3-0B0B0C?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Node.js-API-0B0B0C?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js" />
    <img src="https://img.shields.io/badge/WebAssembly-C++-0B0B0C?style=flat-square&logo=webassembly&logoColor=white" alt="WebAssembly" />
    <img src="https://img.shields.io/badge/Python-NxN_Solver-0B0B0C?style=flat-square&logo=python&logoColor=white" alt="Python" />
    <img src="https://img.shields.io/badge/Supabase-Auth_%26_DB-0B0B0C?style=flat-square&logo=supabase&logoColor=white" alt="Supabase" />
  </p>

</div>

<p align="center">
  <img src="docs/screenshots/simulator.png" alt="KUBIQ 3D Cube Studio in Dark Mode" width="100%" />
</p>

---

## Overview

**KUBIQ** pairs a minimal, monochrome matte-black and architectural-white studio interface with a real-time WebGL Rubik's Cube engine. By stripping distractions out of the UI chrome, the cube itself remains the focal point across both dark and light modes.

Every visual turn, scramble, automated solution, and AI coaching suggestion operates through a single deterministic, size-aware cube engine shared between the frontend and backend—keeping the 3D viewport, synchronized 2D cube net, and API validation strictly in sync.

## Key Features

- **Interactive 3D Studio (`/simulator`)**
  - Real-time 2×2 and 3×3 WebGL cube powered by Three.js and React Three Fiber.
  - Smooth per-layer pivot animations, direct drag-to-turn sticker controls, keyboard shortcuts, and tactile face/slice move buttons.
  - Synchronized **2D Cube Net** underneath the viewport so hidden faces remain visible at all times.
  - First-move-triggered chronometer for timed solves with automatic personal-best persistence when signed in.
  - Built-in 3-tab Inspector (`Guide`, `Algos`, `Controls`) and an automatic WebGL fallback panel.
  - Instant Dark / Light mode toggle persisted to `localStorage`.
- **Context-Aware AI Cube Coach**
  - In-studio assistant with `Hint`, `Guide`, `Solve`, and `Why` modes grounded in the live cube state, move history, and active tutorial step.
  - One-click **Apply Moves** execution for suggested sequences.
- **Step-by-Step Guided Solver (`/step-by-step`)**
  - Split-view walkthrough beside a live interactive 3D cube covering all beginner stages from Daisy through final edges.
  - Visual step animations and clickable algorithm cards that execute directly on the cube.
- **Interactive Learn Hub (`/learn`)**
  - Keyboard- and swipe-navigable curriculum covering solve structure, face/slice notation, modifiers, and reference sheets.
  - Click any notation tile to copy its symbol directly to the clipboard.
- **Profiles & Global Leaderboards (`/profile`, `/leaderboard`)**
  - Supabase-backed authentication and PostgreSQL persistence for Fastest, Average, and Total Solves across 2×2 and 3×3 cubes.
- **Replay-Validated Solver Pipeline**
  - Hybrid solver orchestration using C++ compiled to WebAssembly (3×3) and a Python NxN bridge (2×2 / 4×4 local support), replay-validated through the shared move engine before returning to the browser.

---

## Interface Gallery

| Landing Page | Platform Capabilities |
| :---: | :---: |
| ![KUBIQ Landing Page](docs/screenshots/landing.png) | ![KUBIQ Bento Features](docs/screenshots/features.png) |
| **Dark Mode Studio** | **Light Mode Studio** |
| ![KUBIQ 3D Studio Dark Mode](docs/screenshots/simulator.png) | ![KUBIQ 3D Studio Light Mode](docs/screenshots/simulator-light.png) |
| **Step-by-Step Guided Solver** | **Cube Notation Hub** |
| ![KUBIQ Step-by-Step Guide](docs/screenshots/step-guide.png) | ![KUBIQ Learn Hub Notation](docs/screenshots/learn-notation.png) |

---

## System Architecture

```mermaid
flowchart LR
    UI["React + Vite Frontend\n(Three.js / R3F)"]
    Engine["Shared Cube Engine\n(frontend/src/cube)"]
    API["Node.js / Vercel API\n(/api/v1/*)"]
    WASM["C++ / WASM Solver\n(3x3)"]
    Py["Python NxN Bridge\n(2x2 / 4x4)"]
    DB["Supabase\n(Auth + Postgres)"]

    UI --> Engine
    UI --> API
    UI --> DB
    API --> Engine
    API --> WASM
    API --> Py
```

- **Shared Cube Contract**: `frontend/src/cube/` defines the canonical cube state model and move transforms used by both browser animations and server-side replay validation.
- **Hybrid Solvers**: `backend/api/src/solvers/wasmSolver.js` handles 3×3 WASM workflows, while `backend/api/src/solvers/pythonNxNSolver.js` bridges to the vendored NxN solver for non-3×3 sizes.
- **Serverless Adapters**: `api/` wraps the same API routes for Vercel deployment.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite 8, Tailwind CSS 3, React Router 7, Three.js, React Three Fiber, Drei, GSAP, Lucide Icons |
| **Backend API** | Node.js, Fastify-style route modules, Zod validation |
| **Solvers** | C++ compiled to WebAssembly (Emscripten), Python NxN solver bridge |
| **Auth & Data** | Supabase Auth, PostgreSQL, Prisma schema |
| **Deployment** | Vercel (static frontend + serverless API routes) |
| **Testing** | Vitest, Node test runner |

---

## Repository Structure

```text
.
├── frontend/                 Active React + Vite application (KUBIQ UI)
│   ├── public/               Favicon & static SVG assets
│   └── src/
│       ├── components/       Navbar, PageNavbar, AuthModal, BrandLogo, landing sections
│       ├── context/          AuthContext & ThemeContext providers
│       ├── cube/             Shared size-aware cube model and move engine
│       ├── lib/              Supabase client, auth helpers, and stats queries
│       ├── net/              Frontend API client
│       └── pages/            Simulator studio, Step-by-Step guide, Learn hub, Leaderboard, Profile
├── backend/
│   ├── api/                  Node API server, route handlers, AI coach, validation, tests
│   ├── src/cube/             C++ cube and solver bridge source
│   └── vendor/               Vendored third-party NxN solver
├── api/                      Vercel serverless adapters (/api/v1/*)
├── docs/screenshots/         Current application screenshots
├── frontend-legacy/          Earlier prototype kept for reference
└── scripts/                  Local dev runner starting API (:5200) and frontend (:5400)
```

---

## Getting Started

### Prerequisites

- **Node.js** 18+ and npm
- **Python** 3.x (optional, required only for local non-3×3 solver bridge support)
- A **Supabase** project (optional, required only for authentication, saved profile stats, and global leaderboards—the 3D studio, guide, and learn hub work without signing in)

### Installation

Install dependencies from the repository root:

```bash
npm install
npm --prefix frontend install
npm --prefix backend/api install
```

### Environment Configuration

Copy the example environment file for the frontend:

```bash
cp frontend/.env.example frontend/.env
```

Set your Supabase credentials in `frontend/.env`:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

### Run Locally

Start both the backend API and the Vite frontend together:

```bash
npm run dev
```

| Service | Local URL |
| --- | --- |
| **Frontend (KUBIQ)** | `http://localhost:5400` |
| **Backend API** | `http://localhost:5200` |

Vite automatically proxies `/api/v1/*` requests from port `5400` to port `5200`.

---

## API Reference

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/v1/health` | Service health check |
| `GET` | `/api/v1/cube/state/solved?size=3` | Return a solved cube state for the given size |
| `POST` | `/api/v1/cube/moves/apply` | Apply a move sequence to a cube state |
| `POST` | `/api/v1/cube/scramble` | Generate a scramble sequence and resulting state |
| `POST` | `/api/v1/cube/solve` | Solve a cube state with replay validation |
| `POST` | `/api/v1/ai/help` | Return context-aware AI coaching guidance |
| `POST` | `/api/v1/ai/move/validate` | Validate a candidate next move |

---

## Testing & Build

```bash
# Run frontend unit tests (Vitest)
npm --prefix frontend test

# Build frontend for production
npm --prefix frontend run build

# Run backend API tests
npm --prefix backend/api test
```

---

## Deployment

The repository includes a root `vercel.json` configuration that builds `frontend/dist` and rewrites `/api/v1/*` routes to the serverless adapter in `api/v1/[...path].js`. Add your `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` variables in your Vercel project settings to enable authentication and leaderboards in production.
