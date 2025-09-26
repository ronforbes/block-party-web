# Panel Attack — Web Clone Technical Architecture

> Fast, deterministic, multiplayer puzzle action on the open web with a modern 3D sheen.

---

## 1) Overview

- **Platform:** Web (desktop + mobile)
- **Rendering:** WebGL2 via **Three.js** (2D fallback available)
- **Language:** **TypeScript** end-to-end
- **Networking:** **WebSocket** (authoritative server), optional client prediction
- **Data:** Redis (ephemeral), Postgres (persistent)
- **Build/Deploy:** Vite (client), Node (server), Vercel/Cloudflare (static), Fly.io/Render (WS)
- **Observability:** Sentry (errors), OpenTelemetry→Honeycomb (traces), Plausible (analytics)

**Goals:** low-latency multiplayer, deterministic sim, <3 MB cold load, 60 FPS on mid mobile.

**Non‑Goals (MVP):** full rollback netcode; rich social graph; complex anti‑cheat.

---

## 2) High-Level Architecture (Text Diagram)

```
+----------------------+         +-------------------+
|  Browser Client      |<------->|  WS/API Gateway   |
|  (TypeScript)        |  WS     |  (Node.js)        |
+----------+-----------+         +-----+-------------+
           |                           |
           | snapshots/deltas          | RPC/queues
           v                           v
     +-----+----------+          +-----+-------------+
     |  Renderer      |          |  Game Sim Worker  |
     |  (Three.js)    |          |  (Authoritative)  |
     +----------------+          +-------------------+
           ^                           |
           | HUD/inputs                | state/ratings
           |                           v
+----------+-----------+        +------+--------+    +------------+
|   UI / ECS Core      |        |   Redis      |    |  Postgres  |
|   (Rules, NetClient) |        | (sessions)   |    | (users/MMR)|
+----------------------+        +---------------+    +------------+
```

---

## 3) Client Architecture

### 3.1 App Shell & Routing
- Minimal router (`/play`, `/match/:id`, `/spectate/:id`, `/settings`, `/credits`).
- State kept slim; gameplay state isolated in ECS.

### 3.2 ECS Core
- **Components:** `Transform`, `Panel`, `Board`, `Cursor`, `Effect`, `NetSync`, `Avatar`
- **Systems:** `InputSystem`, `RulesSystem`, `AnimationSystem`, `RenderSystem`, `NetClientSystem`
- Rules are **pure functions**; no wall-clock dependencies; deterministic with seeded RNG.

### 3.3 Renderer (Three.js)
- Panels batched using `InstancedMesh`.
- Post-processing: FXAA (optional), configurable effects quality.
- Accessibility: color‑blind palette swap (material uniforms).

### 3.4 Networking Client
- WebSocket wrapper with backoff reconnect.
- Input queue with `seq` and frame tagging.
- Snapshot/delta handler with interpolation for **visual-only** transforms.
- Latency/Jitter metrics surfaced in HUD.

### 3.5 Performance Budgets
- Cold payload (gzipped): **< 3 MB**
- Draw calls: **< 100**
- Mobile frame budget: **avg <16.6 ms**, **p95 <25 ms**
- Texture cap: **≤ 2K**, KTX2 (BasisU) compression

---

## 4) Server Architecture

### 4.1 Services
- **Gateway (REST + WS):** auth (optional guest), matchmaking REST, WS upgrade.
- **Matchmaker:** per-region queues; forms lobbies.
- **Game-Sim Worker:** authoritative tick loop @20 Hz; validates inputs; produces deltas/snapshots.
- **Ratings/Leaderboard:** Elo or Glicko2 update post‑match.
- **Telemetry collector:** minimal; can piggyback on Gateway logs initially.

### 4.2 Data Stores
- **Redis:** session tokens, `match:<id>:state` (compact), queue lists, rate limits.
- **Postgres:** users, matches, rating history, leaderboards, reports.

### 4.3 Tick Loop
- Server sim ticks every **50 ms** (20 Hz).
- Broadcast **delta** each tick; send **snapshot** every N ticks (e.g., 4) for recovery.
- State hashing for debug builds to detect drift.

---

## 5) Netcode Design

- **Authoritative server** owns truth; clients send **inputs** only.
- **Seeded PRNG** shared via `match_found` event → deterministic generation.
- **Client prediction**: (optional) local cursor movement only; gameplay outcomes from server.
- **Rejoin window**: client can reconnect ≤10 s; receives latest snapshot → resumes.

**Message Types (JSON)**
```ts
// Client → Server
type C2S =
  | { t: "join_queue"; region: string; mode: "quick" | "private" }
  | { t: "leave_queue" }
  | { t: "create_private" }
  | { t: "join_private"; code: string }
  | { t: "input"; seq: number; frame: number; payload: number } // bitfield
  | { t: "pong"; at: number };

// Server → Client
type S2C =
  | { t: "queue_update"; estWaitMs: number }
  | { t: "match_found"; matchId: string; seed: number; players: string[] }
  | { t: "snapshot"; tick: number; state: ArrayBuffer }
  | { t: "delta"; tick: number; ops: Uint16Array }
  | { t: "garbage"; amount: number; lanes: number[] }
  | { t: "result"; winner: string; stats: any }
  | { t: "ping"; at: number }
  | { t: "error"; code: string; msg: string };
```

---

## 6) Data Model (Postgres)

```sql
-- Users
CREATE TABLE users (
  id UUID PRIMARY KEY,
  handle TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Matches
CREATE TABLE matches (
  id UUID PRIMARY KEY,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ended_at TIMESTAMPTZ,
  region TEXT,
  result JSONB
);

-- Match participants
CREATE TABLE match_players (
  match_id UUID REFERENCES matches(id),
  user_id UUID REFERENCES users(id),
  side SMALLINT,
  rating_before INT,
  rating_after INT,
  PRIMARY KEY (match_id, user_id)
);

-- Ratings (Glicko2/Elo)
CREATE TABLE ratings (
  user_id UUID PRIMARY KEY REFERENCES users(id),
  mmr INT,
  mu FLOAT,
  sigma FLOAT,
  games INT DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Leaderboard view/table updated asynchronously
```

**Redis Keys**
- `queue:<region>` → list of user tokens
- `match:<id>:state` → serialized state snapshot
- `session:<user>` → current match ID, region, ws socket id

---

## 7) Rules Engine Contract

- Pure `step(state, inputs, rng)` → `nextState`
- Determinism enforced by unit tests + golden fixtures.
- Integer math where practical; float ops bounded and consistent.

```ts
interface Rules {
  step(s: State, inputs: Input[]): State;
  seedRng(seed: number): RNG;
}
```

---

## 8) 3D Asset Pipeline

- **Creation:** Blender → low‑poly; bake AO/Normals; stylized look.
- **Export:** glTF 2.0 / **.glb**; named nodes for panel variants.
- **Optimization:** Meshopt + KTX2 texture compression.
- **Load:** Three.js `GLTFLoader`; convert to `InstancedMesh` at runtime.
- **Versioning:** `asset-manifest.json`; filename hashes for cache busting.
- **Fallback:** 2D flat render path (Canvas2D) behind flag for low devices.

---

## 9) Observability & Telemetry

- **Errors:** Sentry (client + server) with release tags.
- **Traces:** OpenTelemetry SDK; important spans: match queue → match start → result.
- **Analytics:** Plausible events (match_start, match_end, dq, net_error).
- **Metrics:** p95 WS RTT, packet loss %, reconnect success %, FPS sample client-side (dev only).

---

## 10) Security & Compliance

- **Auth:** Guest tokens for MVP; JWT (short TTL) for WS auth.
- **Validation:** zod schemas for all WS messages; reject oversize/malformed frames.
- **Rate Limits:** IP/user throttles (Redis sliding window).
- **CSP:** strict CSP; no `eval`; versioned assets; Subresource Integrity for static.
- **Secrets:** env-injected via platform secret store; no secrets in repo.
- **Licensing:** Include `COPYING` + third‑party texts; only ship **new** assets.

---

## 11) Deployment & Environments

- **Client:** Vercel/Cloudflare Pages (immutable builds; cache headers).
- **Server:** Fly.io (or Render) with rolling deploys; health checks + autoscale min=1.
- **Envs:** `dev`, `staging`, `prod` with separate Redis/PG instances.
- **CI/CD:** GitHub Actions → build, test, size budgets, E2E (Playwright), Lighthouse CI, deploy on green main.

---

## 12) Local Development

- `pnpm dev` — client on Vite dev server; proxy to WS gateway.
- Docker for Postgres + Redis (`docker compose up`).
- Seed scripts to create test users/matches.
- Playwright for local E2E; k6 for WS load smoke.

---

## 13) Performance Strategy

- Ship minimal JS; code‑split routes; tree‑shake Three.js (only loaders/materials used).
- Instancing for panel meshes; pre-allocate buffers.
- Avoid layout thrash; render loop independent from React/UI (if used).
- Use `requestAnimationFrame`; throttle to 60 Hz; sim decoupled at 20 Hz.
- Texture atlases; compressed textures; lazy load non-critical assets.

---

## 14) Testing Hooks

- Determinism: state hash after scripted inputs must match golden hash.
- Chaos harness: inject RTT/jitter/loss/reorder; expect identical end state.
- Rejoin tests: simulate disconnect → resume from snapshot within 10s.
- FPS sampler: optional debug overlay for frame time; CI Lighthouse budgets.

---

## 15) Roadmap Hooks (Post‑MVP)

- **Ranked**: Glicko2 service, decay, seasons.
- **Replays**: input log per tick; server signs; deterministic replay viewer.
- **Spectate**: multi-snapshot stream with rate limit.
- **Themes Store**: asset packs; CDN signed URLs; entitlement checks.
- **WebRTC**: optional P2P voice (opinionated and opt-in).

---

## 16) Repo Layout

```
/apps
  /client
    /src
      ecs/
      game/       # rules, sim adapters
      net/
      render/
      ui/
      main.ts
  /server
    src/
      api/
      ws/
      matchmaker/
      sim/
      store/      # redis, pg
      util/
    Dockerfile
/packages
  /proto        # message types, zod schemas
  /shared       # rng, constants, utils
```

---

## 17) Definition of Ready (Architecture)

- Deterministic rules API agreed.
- WS protocol (types & zod schemas) published in `/packages/proto`.
- Perf budgets set; CI size guard configured.
- Asset pipeline validated with one GLB through to runtime InstancedMesh.

---

*This is the spine. Let’s add muscles with code.*
