# The Hunt

The Hunt is a polished full-stack turn-based strategy game: one Tiger against four Hunters on a connected triangular board. The Tiger wins by capture pressure and escape space; the Hunters win by trapping the Tiger until it has no legal move.

## Stack

- Frontend: React, TypeScript, Vite, TailwindCSS, Framer Motion
- Backend: Node.js, Express, TypeScript
- Database: MongoDB with Mongoose
- AI: Minimax with alpha-beta pruning and Easy, Medium, Hard difficulty

## Quick Start

```bash
npm run install:all
cp backend/.env.example backend/.env
npm run dev
```

Frontend: `http://localhost:5173`  
Backend: `http://localhost:4000`

MongoDB is optional for local play. If `MONGO_URI` is not reachable, the API continues running with in-memory match history.

## Environment Variables

Create `backend/.env`:

```bash
PORT=4000
MONGO_URI=mongodb://127.0.0.1:27017/the-hunt
CLIENT_ORIGIN=http://localhost:5173
```

## API

- `POST /game/start` creates a match record.
- `POST /game/move` stores a move for a match.
- `GET /game/history` returns recent completed matches.
- `POST /game/restart` archives a restarted match and creates a fresh one.

## Gameplay

- Choose Player vs AI, Local Multiplayer, or AI vs AI demo mode.
- Select a piece to show legal moves.
- Tiger can jump over hunters into empty connected vertices. Multi-capture chains are supported in one Tiger turn.
- Hunters move one edge and cannot capture.
- Undo rewinds the last move.
- Replay plays the full move list back on the board.
- Keyboard shortcuts:
  - `U`: undo
  - `R`: restart
  - `M`: toggle sound
  - `Escape`: close settings or clear selection

## Project Structure

```text
frontend/
  src/
    api/          API client
    components/   Reusable React UI
    game/         Board, rules, AI, reducer
    hooks/        Audio and keyboard hooks
    types/        Shared frontend types
backend/
  src/
    models/       MongoDB schemas
    routes/       Express routes
    services/     Match persistence
    types/        Backend type definitions
```

## Production Build

```bash
npm run build
npm run start --prefix backend
```

The backend serves the API. Deploy the frontend static build separately or behind the same reverse proxy.
