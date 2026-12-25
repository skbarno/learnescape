# 3D Assets, PBR Textures & Open Licenses (`docs/ASSETS.md`)

All 3D models, PBR texture maps, HDRI lighting environments, and character assets used in Learnescape come from verified permissive or CC0 licenses, with zero ripped game assets.

| Asset / Source | Local File / Directory | License | Usage in Learnescape |
|---|---|---|---|
| **Floor Tiles 06 (1K Diff/Nor/Rough)** | `public/textures/lab/floor_tiles_*.jpg` | **CC0 (Poly Haven)** | Tiled Science Lab floor PBR materials with realistic roughness and normal reflections |
| **Painted Plaster Wall (1K Diff/Nor/Rough)** | `public/textures/lab/lab_wall_*.jpg` | **CC0 (Poly Haven)** | Enclosed 3-room lab walls with architectural surface depth |
| **Wood Table 001 (1K Diff/Nor/Rough)** | `public/textures/lab/wood_bench_*.jpg` | **CC0 (Poly Haven)** | Workbench tops and professor/notebook desk wooden finishes |
| **Metal Plate (1K Diff/Rough)** | `public/textures/lab/metal_plate_*.jpg` | **CC0 (Poly Haven)** | Heavy security Exit Door frame, server racks, and precision caliper body |
| **School Desk 01 (1K GLTF + PBR)** | `public/models/lab/SchoolDesk_01/` | **CC0 (Poly Haven)** | Student & lab workstation furniture across Room 1 |
| **School Chair 01 (1K GLTF + PBR)** | `public/models/lab/SchoolChair_01/` | **CC0 (Poly Haven)** | Classroom & workstation seating across Rooms 1, 2, and 3 |
| **Shelf 01 (1K GLTF + PBR)** | `public/models/lab/Shelf_01/` | **CC0 (Poly Haven)** | Storage shelves for apparatus and physics archive volumes |
| **Wooden Table 01 (1K GLTF + PBR)** | `public/models/lab/WoodenTable_01/` | **CC0 (Poly Haven)** | Secondary apparatus & safety glassware workbench in Main Lab |
| **Studio Small 09 (1K HDRI)** | `public/hdri/studio_small_09_1k.hdr` | **CC0 (Poly Haven)** | Physically based environment reflections & ACES Filmic tone mapping |
| **Michelle (`Michelle.glb`)** | `public/models/characters/Michelle.glb` | Mixamo / Three.js Examples (MIT) | Primary friendly explorer/scholar rig (`Diya Explorer`, `Tasnim Scholar`) |
| **XBot (`Xbot.glb`)** | `public/models/characters/Xbot.glb` | Mixamo / Three.js Examples (MIT) | Stylised friendly lab-bot rig (`Orin Lab-Bot`) |
| **Soldier (`Soldier.glb`)** | `public/models/characters/Soldier.glb` | Mixamo / Three.js Examples (MIT) | Used strictly as an invisible skeletal animation clip donor (`Idle`/`Walk`/`Run` shared clips); never rendered to students |
| **Lab Posters, Instruments & Interactive Props** | `src/components/game3d/ScienceLabWorld.ts` | Original Project Code (MIT) | Procedural canvas-textured Chapter 1 posters, Whiteboard, 3D Vernier Caliper, 3D Micrometer Screw Gauge, Computer Monitors, Beakers & Wall Clock |

## Attribution Links
- Poly Haven Textures & Models (CC0 Public Domain): https://polyhaven.com/textures & https://polyhaven.com/models
- Three.js MIT Examples & GLTF Rigged Models: https://github.com/mrdoob/three.js/tree/dev/examples/models/gltf
