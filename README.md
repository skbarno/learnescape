# Learnescape

**Learnescape** is an AI-native 3D gamified educational platform built by **Sandipta Karmakar Barno** & **Team Nexment Global** for the **LearnSphere AI (AI Teacher)** track at the International AI Builders Congress 2026.

- **Live Deployment:** [https://learnescape.web.app](https://learnescape.web.app)
- **Live Documentation:** [https://learnescape.web.app/docs](https://learnescape.web.app/docs)
- **Target Domain:** `learnescape.com`

---

## Core Architecture & Current Build Status

The 3D Battle & Learning Arena is being developed and verified step-by-step:

1. **Step 1 (Active):** Rigged Mixamo GLB humanoid character models (`Soldier.glb`, `Xbot.glb`, `Michelle.glb`) with shared cross-character locomotion/emote animations, CC0 HDRI studio lighting, ACES Filmic tone mapping, soft shadows, PBR materials, and a full-body unobstructed hero stage (`shadcn/ui`).
2. **Step 2 (Planned):** Character movement and camera controls in a test map.
3. **Step 3 (Planned):** Non-lethal energy blasters, AI bots, and curriculum supply-crate questions.
4. **Step 4 (Planned):** Full CC0 environment map, shrinking safe zone, minimap, hit effects, audio, and match rewards.
5. **Step 5 (Planned):** Real-time 2-8 player multiplayer synchronization.

### Repository Highlights

- **Frontend:** Next.js 15 (App Router, static export to `out/`), React 19, TypeScript, Tailwind CSS, `shadcn/ui`, Three.js WebGL.
- **3D Character Pipeline:** `src/components/game3d/MixamoCharacterLoader.ts` & `src/components/game3d/CharacterLobbyViewer.tsx` (`public/models/characters/` + `public/hdri/`).
- **MCP Servers (`/mcp`):** Five Model Context Protocol servers (`vision-evaluator`, `nctb-curriculum`, `chamber-engine`, `scholar-telemetry`, `classroom-sync`) built with `@modelcontextprotocol/sdk`.
- **Living Documentation (`/docs`):** `PRD.md`, `TRD.md`, `APP_FLOW.md`, `UI_UX_BRIEF.md`, `BACKEND_SCHEMA.md`, `IMPLEMENTATION_PLAN.md`, `AGENT_MEMORY.md`.

---

## Local Development

```bash
npm install
npm run dev
```

Build static export & preview:

```bash
npm run build
npx serve out -l 3001
```

## Asset Attribution

- **Character Models (`Soldier.glb`, `Xbot.glb`, `Michelle.glb`):** MIT-licensed Mixamo humanoid examples sourced from `mrdoob/three.js`.
- **Studio Environment (`studio_small_09_1k.hdr`):** CC0 Public Domain HDRI sourced from Poly Haven.
