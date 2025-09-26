# block-party-web

A prototype workspace for the Panel Attack web clone.

## Prerequisites

- Node.js 20+
- [pnpm](https://pnpm.io/) 8+

## Install & Run

```bash
pnpm install
pnpm dev
```

The dev server starts on http://localhost:5173. Open the page to see the static game board rendered with instanced Three.js panels and the ECS world preloaded with placeholder panel data.

### Tests

```bash
pnpm test
```

Runs the Vitest suite covering the deterministic rules engine and interaction helpers.

## Project Structure

```
/apps
  /client        # Vite + Three.js prototype client
/packages        # Shared code + schema packages (placeholders for now)
```

The client entrypoint (`apps/client/src/main.ts`) boots a minimal ECS world, spawns a static board (`apps/client/src/game/staticBoard.ts`), and renders it through an instanced mesh (`apps/client/src/render/boardRenderer.ts`).
