# KUBIQ — Active Frontend

This directory contains the active **React + Vite** frontend for **KUBIQ — 3D Cube Studio & Solver**.

For full architecture, API endpoints, environment setup, and screenshots, see the root [README.md](../README.md).

## Commands

```bash
npm install      # Install frontend dependencies
npm run dev      # Start Vite dev server on http://localhost:5400
npm test         # Run Vitest unit tests
npm run build    # Build production bundle to dist/
```

From the repository root, `npm run dev` starts both the backend API (`:5200`) and this frontend (`:5400`).

## Structure

```text
frontend/src/
├── components/
│   ├── BrandLogo.jsx        # Monochrome isometric KUBIQ cube emblem + wordmark
│   ├── Navbar.jsx           # Landing page pill navigation bar
│   ├── PageNavbar.jsx       # Inner page pill navigation bar + theme toggle
│   ├── AuthModal.jsx        # Supabase Log In / Sign Up modal
│   ├── RubiksCube3D.jsx     # Landing-page interactive 3D hero cube
│   └── Hero / Features / Philosophy / Protocol / Team / CTA / Footer
├── context/
│   ├── ThemeContext.jsx     # Dark / Light mode persistence (localStorage)
│   └── AuthContext.jsx      # Supabase auth session & user stats state
├── cube/                    # Shared size-aware cube model and move engine
├── lib/                     # Supabase client, auth helpers, leaderboard queries
├── net/                     # API client for /api/v1/* endpoints
└── pages/
    ├── simulator/           # 3D Studio, Controls, 2D Cube Net, Inspector & hooks
    ├── step-by-step/        # GuidePanel & step dataset
    ├── StepByStepPage.jsx   # Split-view guided 3D solver
    ├── LearnPage.jsx        # Interactive notation & curriculum hub
    ├── LeaderboardPage.jsx  # Global 2x2 / 3x3 rankings
    └── ProfilePage.jsx      # Authenticated player stats & account management
```
