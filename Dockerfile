FROM node:22-bookworm-slim

# Install Python 3 for the 2x2 NxN solver bridge
RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 python3-venv python3-pip ca-certificates \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Build the Vite frontend
COPY frontend/package*.json ./frontend/
RUN npm --prefix frontend install --legacy-peer-deps
COPY frontend/ ./frontend/
RUN npm --prefix frontend run build

# Copy the Node API and vendored Python NxN solver
COPY backend/api/ ./backend/api/
COPY backend/vendor/ ./backend/vendor/

# Pre-warm the Python virtualenv so 2x2 solves work immediately without runtime pip install
RUN python3 -m venv /app/backend/vendor/rubiks-cube-NxNxN-solver/.venv \
  && /app/backend/vendor/rubiks-cube-NxNxN-solver/.venv/bin/pip install --no-cache-dir --upgrade pip kociemba \
  && touch /app/backend/vendor/rubiks-cube-NxNxN-solver/.venv/.solver-ready

ENV NODE_ENV=production
ENV PORT=10000

EXPOSE 10000

CMD ["node", "backend/api/src/prodServer.js"]
