# Panel Attack — Web Clone PRD

## 1. Vision
Bring the addictive puzzle gameplay of Panel Attack to the web with a modern 3D aesthetic. Deliver instant-play accessibility, buttery smooth controls, and competitive online play. Position it as a lightweight but modern reimagination rather than a straight port.

---

## 2. Objectives & Key Results (OKRs)
**Objective 1 — Launch MVP**  
- KR1.1: Singleplayer vs CPU and private 1v1 matches.  
- KR1.2: <3s load time on mobile.  
- KR1.3: 1,000 unique players in first 30 days.

**Objective 2 — Multiplayer reliability**  
- KR2.1: Median match latency <120ms NA.  
- KR2.2: ≥99% match completion rate.

**Objective 3 — Modernize visuals & assets**  
- KR3.1: Launch with 3D panels, backgrounds, and effects.  
- KR3.2: Color-blind accessibility mode at launch.

---

## 3. Success Metrics
- DAU/MAU, retention D1/D7/D30.  
- Avg matches per session.  
- Match completion % (low drop rate).  
- Load time and FPS stability.  
- ARPDAU if monetized.

---

## 4. Target Audience
- **Primary:** Competitive puzzle fans, 16–35, looking for fast, skill-based matches.  
- **Secondary:** Streamers & community organizers who want tournaments.

Needs: instant play, responsive controls, clear visuals, fair matchmaking.

---

## 5. Scope
**MVP**  
- Core game rules (panels, chains, garbage).  
- Local play vs CPU.  
- Quickmatch + private invite 1v1.  
- Basic UI + HUD.  
- Placeholder → custom 3D assets.  
- Analytics + logging.

**v1 Enhancements**  
- Ranked matchmaking, leaderboards.  
- Replay saves, spectating.  
- Themed asset packs.  
- Cosmetic monetization.

---

## 6. User Stories
- As a visitor, I can click "Play" and enter a match in <10s.  
- As a player, my inputs feel instantaneous (<50ms latency).  
- As a competitor, I see opponent board + garbage in sync.  
- As a user, I invite a friend via link.  
- As a player, I can toggle color-blind mode.

---

## 7. Features & Acceptance Criteria
**Gameplay Core**: Deterministic rules; tested against golden states.  
**Controls**: Keyboard, touch; <50ms latency.  
**Multiplayer**: Authoritative server; no desyncs >0.1%.  
**UI**: Responsive across devices.  
**Assets**: New 3D panel set, backgrounds, effects.  
**Accessibility**: Color-blind palettes.  
**Analytics**: Match start/end, errors logged.

---

## 8. Technical Architecture
**Frontend**:  
- TypeScript + Vite.  
- Three.js for 3D rendering.  
- ECS pattern for game state.  
- WebSocket client for inputs + state sync.

**Backend**:  
- Node.js service with WebSocket.  
- Redis for sessions; Postgres for users + ratings.  
- Authoritative game sim at 20Hz tick.  
- Hosting: Fly.io/Render for WS; Vercel/Cloudflare for static.

**Assets**:  
- Modeled in Blender.  
- Exported as glTF/GLB.  
- Optimized with Meshopt + BasisU.

---

## 9. Milestones
**M0**: Bootstrap repo, health-check server, spinning cube client.  
**M1**: Rules engine + local CPU play.  
**M2**: Online matches (quickmatch + private).  
**M3**: 3D assets v1 integrated.  
**M4**: Beta launch (500 users).  
**M5**: Public launch with leaderboards + analytics.

---

## 10. Risks & Mitigation
- **Assets scope creep** → Greybox early, polish iteratively.  
- **Performance bottlenecks** → Use instancing, optimize textures, fallback 2D mode.  
- **Legal risks** → Use only new assets, keep original code licenses intact.  
- **Cheating** → Server validation of moves, seed-based RNG, rejoin handling.

---

## 11. Definition of Done (MVP)
- Playable matches online + offline.  
- 3D panels/backgrounds in-game.  
- Deterministic, tested rules engine.  
- Cold start <3MB payload.  
- 60 FPS on mid-tier phones.  
- License/credits page included.

---

