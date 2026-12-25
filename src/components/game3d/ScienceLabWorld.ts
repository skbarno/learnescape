"use client";

import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { LabInteractable, LabLevelKit } from "@/lib/lab-kit-schema";
import {
  createDoorCodeBannerTexture,
  createMonitorTexture,
  createPosterTexture,
  createWhiteboardTexture,
} from "./LabTextures";

export interface AabbCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface StationHandle {
  stationNumber: number;
  meta: LabInteractable;
  group: THREE.Group;
  hitMeshes: THREE.Object3D[];
  haloRing: THREE.Mesh;
  floatingIcon: THREE.Mesh;
  setSolved: (done: boolean) => void;
  animate: (elapsed: number, dt: number, isSolved: boolean, isFocused: boolean) => void;
}

export interface BuiltScienceLabWorld {
  colliders: AabbCollider[];
  cameraWallMeshes: THREE.Object3D[];
  interactableMeshes: THREE.Object3D[];
  stations: StationHandle[];
  setExitDoorOpen: (open: boolean) => void;
  updateDoorCodeBanner: (digits: (string | null)[]) => void;
  updateGuideArrow: (playerX: number, playerZ: number, target: LabInteractable | null, elapsed: number) => void;
  animateProps: (elapsed: number, dt: number) => void;
  dispose: () => void;
}

function makeColliderFromCenter(x: number, z: number, rx: number, rz: number): AabbCollider {
  return { minX: x - rx, maxX: x + rx, minZ: z - rz, maxZ: z + rz };
}

function loadPbrRepeatTexture(
  loader: THREE.TextureLoader,
  url: string,
  rx: number,
  ry: number,
  isColor: boolean,
  track: THREE.Texture[]
): THREE.Texture {
  const tex = loader.load(url);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  track.push(tex);
  return tex;
}

/**
 * Builds an enclosed, multi-room, modular Science Lab inside Three.js from validated LabLevelKit JSON.
 */
export function buildScienceLabWorld(
  scene: THREE.Scene,
  kit: LabLevelKit,
  lowQuality: boolean
): BuiltScienceLabWorld {
  const colliders: AabbCollider[] = [];
  const cameraWallMeshes: THREE.Object3D[] = [];
  const interactableMeshes: THREE.Object3D[] = [];
  const stations: StationHandle[] = [];
  const trackedTextures: THREE.Texture[] = [];
  const trackedGeos: THREE.BufferGeometry[] = [];
  const trackedMats: THREE.Material[] = [];

  const trackMesh = (m: THREE.Mesh, isWall = false, cast = true, receive = true) => {
    m.castShadow = !lowQuality && cast;
    m.receiveShadow = receive;
    trackedGeos.push(m.geometry);
    if (Array.isArray(m.material)) trackedMats.push(...m.material);
    else trackedMats.push(m.material);
    if (isWall) cameraWallMeshes.push(m);
    return m;
  };

  const texLoader = new THREE.TextureLoader();

  // CC0 Poly Haven 1K PBR Materials
  const floorMat = new THREE.MeshStandardMaterial({
    map: loadPbrRepeatTexture(texLoader, "/textures/lab/floor_tiles_diff_1k.jpg", 7, 13, true, trackedTextures),
    normalMap: lowQuality
      ? null
      : loadPbrRepeatTexture(texLoader, "/textures/lab/floor_tiles_nor_1k.jpg", 7, 13, false, trackedTextures),
    roughnessMap: loadPbrRepeatTexture(texLoader, "/textures/lab/floor_tiles_rough_1k.jpg", 7, 13, false, trackedTextures),
    roughness: 0.42,
    metalness: 0.14,
  });

  const themeWallHex =
    kit.worldTheme === "ancient_library"
      ? 0xf3e4c3
      : kit.worldTheme === "eco_city"
      ? 0xcfeeda
      : 0xdce7e3;
  const themeTrimHex =
    kit.worldTheme === "ancient_library"
      ? 0x5c3a1e
      : kit.worldTheme === "eco_city"
      ? 0x14532d
      : 0x1e3a34;
  const themeCeilingHex =
    kit.worldTheme === "ancient_library"
      ? 0x2c1e12
      : kit.worldTheme === "eco_city"
      ? 0x10281c
      : 0x1f2e2b;

  const wallMat = new THREE.MeshStandardMaterial({
    color: themeWallHex,
    map: loadPbrRepeatTexture(texLoader, "/textures/lab/lab_wall_diff_1k.jpg", 6, 2, true, trackedTextures),
    normalMap: lowQuality
      ? null
      : loadPbrRepeatTexture(texLoader, "/textures/lab/lab_wall_nor_1k.jpg", 6, 2, false, trackedTextures),
    roughnessMap: loadPbrRepeatTexture(texLoader, "/textures/lab/lab_wall_rough_1k.jpg", 6, 2, false, trackedTextures),
    roughness: 0.85,
    metalness: 0.04,
  });

  const woodMat = new THREE.MeshStandardMaterial({
    map: loadPbrRepeatTexture(texLoader, "/textures/lab/wood_bench_diff_1k.jpg", 2, 1, true, trackedTextures),
    normalMap: lowQuality
      ? null
      : loadPbrRepeatTexture(texLoader, "/textures/lab/wood_bench_nor_1k.jpg", 2, 1, false, trackedTextures),
    roughnessMap: loadPbrRepeatTexture(texLoader, "/textures/lab/wood_bench_rough_1k.jpg", 2, 1, false, trackedTextures),
    roughness: 0.58,
    metalness: 0.08,
  });

  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    map: loadPbrRepeatTexture(texLoader, "/textures/lab/metal_plate_diff_1k.jpg", 2, 2, true, trackedTextures),
    roughnessMap: loadPbrRepeatTexture(texLoader, "/textures/lab/metal_plate_rough_1k.jpg", 2, 2, false, trackedTextures),
    roughness: 0.36,
    metalness: 0.78,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: themeTrimHex,
    roughness: 0.45,
    metalness: 0.35,
  });

  const ceilingMat = new THREE.MeshStandardMaterial({
    color: themeCeilingHex,
    roughness: 0.85,
    metalness: 0.1,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xa7f3d0,
    transparent: true,
    opacity: 0.24,
    roughness: 0.08,
    metalness: 0.1,
  });

  trackedMats.push(floorMat, wallMat, woodMat, metalMat, trimMat, ceilingMat, glassMat);

  // 1. CONTINUOUS TILED LAB FLOOR & CEILING (x: -11..11, z: -24..15 => 22m x 39m)
  const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(22.4, 39.4), floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.set(0, 0, -4.5);
  trackMesh(floorMesh, false, false, true);
  scene.add(floorMesh);

  const ceilingMesh = new THREE.Mesh(new THREE.PlaneGeometry(22.4, 39.4), ceilingMat);
  ceilingMesh.rotation.x = Math.PI / 2;
  ceilingMesh.position.set(0, 4.4, -4.5);
  trackMesh(ceilingMesh, true, false, false);
  scene.add(ceilingMesh);

  // Perimeter Exterior Walls (height 4.4m)
  const addWallBox = (x: number, y: number, z: number, w: number, h: number, d: number, isCollider = true) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
    m.position.set(x, y, z);
    trackMesh(m, true, false, true);
    scene.add(m);

    const base = new THREE.Mesh(new THREE.BoxGeometry(w + 0.03, 0.28, d + 0.03), trimMat);
    base.position.set(x, 0.14, z);
    trackMesh(base, false, false, true);
    scene.add(base);

    if (isCollider) {
      colliders.push(makeColliderFromCenter(x, z, w / 2 + 0.38, d / 2 + 0.38));
    }
  };

  // Back wall (z = 15), West wall (x = -11), East wall (x = +11)
  addWallBox(0, 2.2, 15.1, 22.4, 4.4, 0.45);
  addWallBox(-11.1, 2.2, -4.5, 0.45, 4.4, 39.6);
  addWallBox(11.1, 2.2, -4.5, 0.45, 4.4, 39.6);

  // North Front Wall around Exit Doorway (z = -24.1, gap for Exit Door x: -2.2..+2.2)
  addWallBox(-6.6, 2.2, -24.1, 8.8, 4.4, 0.45);
  addWallBox(6.6, 2.2, -24.1, 8.8, 4.4, 0.45);
  addWallBox(0, 3.85, -24.1, 4.4, 1.1, 0.45, false);

  // Interior Partition Wall Helper (with center Doorway + Observation Glass Windows!)
  const buildPartitionWall = (zPos: number, labelPrefix: string) => {
    // Solid pillars left/right of doorway & window sills
    // Left solid bay (-11 to -2.2): lower wall 1.1m, glass window 1.1m..2.85m, header 2.85m..4.4m
    addWallBox(-6.6, 0.55, zPos, 8.8, 1.1, 0.36, true);
    addWallBox(-6.6, 3.65, zPos, 8.8, 1.5, 0.36, false);
    addWallBox(-10.1, 2.2, zPos, 1.8, 4.4, 0.36, false);
    addWallBox(-2.5, 2.2, zPos, 0.6, 4.4, 0.36, true);

    // Right solid bay (+2.2 to +11)
    addWallBox(6.6, 0.55, zPos, 8.8, 1.1, 0.36, true);
    addWallBox(6.6, 3.65, zPos, 8.8, 1.5, 0.36, false);
    addWallBox(10.1, 2.2, zPos, 1.8, 4.4, 0.36, false);
    addWallBox(2.5, 2.2, zPos, 0.6, 4.4, 0.36, true);

    // Header above doorway (x: -2.2 to +2.2)
    addWallBox(0, 3.75, zPos, 4.4, 1.3, 0.36, false);

    // Metal doorway frame
    const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.1, 0.46), trimMat);
    frameL.position.set(-2.15, 1.55, zPos);
    const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.1, 0.46), trimMat);
    frameR.position.set(2.15, 1.55, zPos);
    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(4.46, 0.16, 0.46), trimMat);
    frameTop.position.set(0, 3.1, zPos);
    [frameL, frameR, frameTop].forEach((m) => {
      trackMesh(m, false, false, true);
      scene.add(m);
    });

    // Observation Glass Windows
    [-6.0, 6.0].forEach((gx) => {
      const glass = new THREE.Mesh(new THREE.BoxGeometry(6.4, 1.75, 0.06), glassMat);
      glass.position.set(gx, 1.98, zPos);
      trackMesh(glass, false, false, false);
      scene.add(glass);
    });

    void labelPrefix;
  };

  buildPartitionWall(2.0, "main-to-inst");
  buildPartitionWall(-11.0, "inst-to-ctrl");

  // Ceiling Recessed LED Light Troffers & Room Lights
  const ledPanelMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xe6fffa,
    emissiveIntensity: 1.5,
  });
  trackedMats.push(ledPanelMat);

  kit.rooms.forEach((rm, rIdx) => {
    rm.ceilingLightZ.forEach((lz) => {
      [-4.2, 4.2].forEach((lx) => {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 0.8), ledPanelMat);
        panel.position.set(lx, 4.35, lz);
        trackMesh(panel, false, false, false);
        scene.add(panel);
      });
      const pt = new THREE.PointLight(rIdx === 2 ? 0xd1fae5 : 0xf0fdfa, 4.5, 16, 1.4);
      pt.position.set(0, 4.0, lz);
      scene.add(pt);
    });
  });

  // Security Corridor Laser Barrier at Doorway z=-11 (deactivates when Computer Terminal Station 4 is solved)
  const corridorBarrierGroup = new THREE.Group();
  const beamMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xf43f5e,
    emissiveIntensity: 2.0,
    transparent: true,
    opacity: 0.78,
  });
  trackedMats.push(beamMat);
  [0.9, 1.6, 2.3].forEach((by) => {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 4.1, 8), beamMat);
    rod.rotation.z = Math.PI / 2;
    rod.position.set(0, by, -11.0);
    trackMesh(rod, false, false, false);
    corridorBarrierGroup.add(rod);
  });
  scene.add(corridorBarrierGroup);

  // Room 1->2 Overhead Conduit Light Beam (illuminates green when Whiteboard Station 1 is solved)
  const conduitMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    emissive: 0x0f172a,
    emissiveIntensity: 0.3,
  });
  trackedMats.push(conduitMat);
  const conduitTube = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 18.0), conduitMat);
  conduitTube.position.set(-6.5, 4.28, -4.5);
  trackMesh(conduitTube, false, false, false);
  scene.add(conduitTube);

  // Decorative & Educational Props (Posters, Beakers safely in trays, Analog Wall Clock)
  let clockSecondHand: THREE.Mesh | null = null;

  kit.props.forEach((p) => {
    if (p.hasCollider && p.colliderSize) {
      colliders.push(makeColliderFromCenter(p.position[0], p.position[2], p.colliderSize[0] + 0.35, p.colliderSize[1] + 0.35));
    }

    if (p.propType === "poster_si" || p.propType === "poster_vernier" || p.propType === "poster_screw") {
      const pTex = createPosterTexture(p.propType);
      trackedTextures.push(pTex);
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(1.75, 2.2, 0.06),
        new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.4 })
      );
      board.position.set(p.position[0], p.position[1], p.position[2]);
      board.rotation.y = p.rotationY;
      trackMesh(board, false, false, true);
      scene.add(board);
      return;
    }

    if (p.propType === "wall_clock") {
      const clockGroup = new THREE.Group();
      clockGroup.position.set(p.position[0], p.position[1], p.position[2]);
      clockGroup.rotation.y = p.rotationY;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.1, 24), metalMat);
      rim.rotation.x = Math.PI / 2;
      const face = new THREE.Mesh(
        new THREE.CylinderGeometry(0.48, 0.48, 0.12, 24),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
      );
      face.rotation.x = Math.PI / 2;
      const hand = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, 0.36, 0.03),
        new THREE.MeshStandardMaterial({ color: 0x059669 })
      );
      hand.position.set(0, 0.14, 0.07);
      clockSecondHand = hand;
      [rim, face, hand].forEach((m) => {
        trackMesh(m, false, false, false);
        clockGroup.add(m);
      });
      scene.add(clockGroup);
      return;
    }

    if (p.propType === "beaker_tray") {
      const trayGrp = new THREE.Group();
      trayGrp.position.set(p.position[0], p.position[1], p.position[2]);
      const tray = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, 0.65), metalMat);
      trackMesh(tray, false, true, true);
      trayGrp.add(tray);

      const liquidColors = [0x10b981, 0x0ea5e9, 0xf59e0b];
      [-0.3, 0, 0.3].forEach((bx, idx) => {
        const glassShell = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.11, 0.36, 16),
          glassMat
        );
        glassShell.position.set(bx, 0.21, 0);
        const liq = new THREE.Mesh(
          new THREE.CylinderGeometry(0.09, 0.09, 0.2, 12),
          new THREE.MeshStandardMaterial({
            color: liquidColors[idx],
            emissive: liquidColors[idx],
            emissiveIntensity: 0.35,
            roughness: 0.2,
          })
        );
        liq.position.set(bx, 0.14, 0);
        [glassShell, liq].forEach((m) => {
          trackMesh(m, false, false, false);
          trayGrp.add(m);
        });
      });
      scene.add(trayGrp);
      return;
    }

    // CC0 Poly Haven GLTF Furniture Props (SchoolDesk_01, SchoolChair_01, Shelf_01, WoodenTable_01)
    if (
      p.propType === "SchoolDesk_01" ||
      p.propType === "SchoolChair_01" ||
      p.propType === "Shelf_01" ||
      p.propType === "WoodenTable_01"
    ) {
      const holder = new THREE.Group();
      holder.position.set(p.position[0], p.position[1], p.position[2]);
      holder.rotation.y = p.rotationY;
      holder.scale.setScalar(p.scale);
      scene.add(holder);

      const gltfUrl = `/models/lab/${p.propType}/${p.propType}_1k.gltf`;
      const gltfLoader = new GLTFLoader();
      gltfLoader.load(
        gltfUrl,
        (gltf) => {
          gltf.scene.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
              child.castShadow = !lowQuality;
              child.receiveShadow = true;
            }
          });
          holder.add(gltf.scene);
        },
        undefined,
        () => {
          // Graceful wooden proxy if GLTF fails offline
          const fallbackBox = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.85, 0.7), woodMat);
          fallbackBox.position.y = 0.425;
          trackMesh(fallbackBox);
          holder.add(fallbackBox);
        }
      );
    }
  });

  // Track interactive state-linked meshes across stations
  let vernierDrawerMesh: THREE.Mesh | null = null;
  let vernierJawMesh: THREE.Mesh | null = null;
  let screwThimbleMesh: THREE.Mesh | null = null;
  let screwBeaconMesh: THREE.Mesh | null = null;
  let whiteboardPanelMesh: THREE.Mesh | null = null;
  let monitorScreenMeshes: THREE.Mesh[] = [];
  let profDrawerMesh: THREE.Mesh | null = null;
  let scannerRingMesh: THREE.Mesh | null = null;
  let exitLeftLeaf: THREE.Mesh | null = null;
  let exitRightLeaf: THREE.Mesh | null = null;
  let exitDoorOpened = false;
  let doorBannerMesh: THREE.Mesh | null = null;

  const customBoardLabel = kit.chapterId !== "phy-c9-ch01" ? kit.titleEn : undefined;
  const whiteTexLocked = createWhiteboardTexture(false, customBoardLabel);
  const whiteTexSolved = createWhiteboardTexture(true, customBoardLabel);
  const monTexLocked = createMonitorTexture(false);
  const monTexSolved = createMonitorTexture(true);
  const codeSlots = Math.max(1, kit.interactables.length - 1);
  const initialDoorTex = createDoorCodeBannerTexture(Array(codeSlots).fill(null));
  trackedTextures.push(whiteTexLocked, whiteTexSolved, monTexLocked, monTexSolved, initialDoorTex);

  // Build All Meaningful Lab Interactables
  kit.interactables.forEach((st) => {
    const isExitDoor = st.kind === "exit_door_final";
    const grp = new THREE.Group();
    grp.position.set(st.position[0], st.position[1], st.position[2]);
    scene.add(grp);

    const accentHex = new THREE.Color(st.accentColorHex).getHex();
    const hitMeshes: THREE.Object3D[] = [];
    const registerHit = (obj: THREE.Object3D) => {
      obj.userData.stationNumber = st.stationNumber;
      hitMeshes.push(obj);
      interactableMeshes.push(obj);
    };

    // Halo Floor Ring + Floating Marker Crystal
    const haloMat = new THREE.MeshStandardMaterial({
      color: accentHex,
      emissive: accentHex,
      emissiveIntensity: 1.5,
    });
    const haloRing = new THREE.Mesh(
      new THREE.TorusGeometry(isExitDoor ? 2.1 : 1.45, 0.055, 8, 32),
      haloMat
    );
    haloRing.rotation.x = Math.PI / 2;
    haloRing.position.y = 0.04;
    trackMesh(haloRing, false, false, false);
    grp.add(haloRing);

    const iconMat = new THREE.MeshStandardMaterial({
      color: accentHex,
      emissive: accentHex,
      emissiveIntensity: 1.9,
      roughness: 0.2,
    });
    const floatingIcon = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), iconMat);
    floatingIcon.position.y = isExitDoor ? 3.55 : 2.55;
    trackMesh(floatingIcon, false, false, false);
    grp.add(floatingIcon);
    registerHit(floatingIcon);

    // Station-specific Detailed Lab Props & Colliders
    if (st.kind === "whiteboard_si_match") {
      colliders.push(makeColliderFromCenter(st.position[0], st.position[2], 1.7, 0.6));
      const standL = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.3, 8), metalMat);
      standL.position.set(-1.3, 1.15, 0);
      const standR = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.3, 8), metalMat);
      standR.position.set(1.3, 1.15, 0);
      const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.55, 0.1), metalMat);
      boardFrame.position.set(0, 1.65, 0);
      const boardFace = new THREE.Mesh(
        new THREE.PlaneGeometry(2.6, 1.35),
        new THREE.MeshStandardMaterial({ map: whiteTexLocked, roughness: 0.25 })
      );
      boardFace.position.set(0, 1.65, 0.06);
      whiteboardPanelMesh = boardFace;
      [standL, standR, boardFrame, boardFace].forEach((m) => {
        trackMesh(m);
        grp.add(m);
        registerHit(m);
      });
    } else if (st.kind === "vernier_caliper_sim") {
      colliders.push(makeColliderFromCenter(st.position[0], st.position[2], 1.35, 0.85));
      const benchTop = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 1.2), woodMat);
      benchTop.position.set(0, 0.96, 0);
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.9, 1.05), trimMat);
      body.position.set(0, 0.45, 0);
      const drawer = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.28, 0.08), metalMat);
      drawer.position.set(0, 0.65, 0.54);
      vernierDrawerMesh = drawer;

      // 3D Steel Vernier Caliper Instrument resting on bench
      const calBeam = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, 0.14), metalMat);
      calBeam.position.set(0, 1.12, 0);
      const fixedJaw = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.34), metalMat);
      fixedJaw.position.set(-0.48, 1.12, 0.1);
      const slideJaw = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.36), iconMat.clone());
      slideJaw.position.set(-0.08, 1.13, 0.1);
      vernierJawMesh = slideJaw;

      [benchTop, body, drawer, calBeam, fixedJaw, slideJaw].forEach((m) => {
        trackMesh(m);
        grp.add(m);
        registerHit(m);
      });
    } else if (st.kind === "screw_gauge_sim") {
      colliders.push(makeColliderFromCenter(st.position[0], st.position[2], 1.2, 0.85));
      const pedestal = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.95, 1.05), metalMat);
      pedestal.position.set(0, 0.475, 0);
      const slab = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 1.15), woodMat);
      slab.position.set(0, 0.99, 0);
      // 3D Micrometer C-Frame + Rotating Thimble
      const uFrame = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.045, 10, 20, Math.PI), metalMat);
      uFrame.rotation.z = Math.PI / 2;
      uFrame.position.set(-0.12, 1.25, 0);
      const thimble = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.34, 16), metalMat);
      thimble.rotation.z = Math.PI / 2;
      thimble.position.set(0.24, 1.25, 0);
      screwThimbleMesh = thimble;
      const beacon = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 16, 16),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 1.6 })
      );
      beacon.position.set(-0.62, 1.18, 0.3);
      screwBeaconMesh = beacon;

      [pedestal, slab, uFrame, thimble, beacon].forEach((m) => {
        trackMesh(m);
        grp.add(m);
        registerHit(m);
      });
    } else if (st.kind === "computer_terminal_mcq") {
      colliders.push(makeColliderFromCenter(st.position[0], st.position[2], 1.35, 0.95));
      const desk = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.88, 1.1), trimMat);
      desk.position.set(0, 0.44, 0);
      const top = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 1.2), woodMat);
      top.position.set(0, 0.92, 0);
      const kb = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.04, 0.24), metalMat);
      kb.position.set(0, 0.98, 0.28);

      monitorScreenMeshes = [];
      [-0.45, 0.45].forEach((mx, idx) => {
        const casing = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.48, 0.06), trimMat);
        casing.position.set(mx, 1.32, -0.2);
        casing.rotation.y = idx === 0 ? 0.14 : -0.14;
        const screen = new THREE.Mesh(
          new THREE.PlaneGeometry(0.68, 0.4),
          new THREE.MeshStandardMaterial({ map: monTexLocked, emissive: 0xffffff, emissiveMap: monTexLocked, emissiveIntensity: 0.7 })
        );
        screen.position.set(mx, 1.32, -0.165);
        screen.rotation.y = idx === 0 ? 0.14 : -0.14;
        monitorScreenMeshes.push(screen);
        [casing, screen].forEach((m) => {
          trackMesh(m);
          grp.add(m);
          registerHit(m);
        });
      });
      [desk, top, kb].forEach((m) => {
        trackMesh(m);
        grp.add(m);
        registerHit(m);
      });
    } else if (st.kind === "professor_desk_cq") {
      colliders.push(makeColliderFromCenter(st.position[0], st.position[2], 1.4, 0.95));
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.88, 1.15), woodMat);
      base.position.set(0, 0.44, 0);
      const drawer = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.3, 0.08), metalMat);
      drawer.position.set(0.45, 0.62, 0.6);
      profDrawerMesh = drawer;
      const bookStack = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.18, 0.32),
        new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.6 })
      );
      bookStack.position.set(-0.55, 0.98, 0.1);
      const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.48, 8), metalMat);
      lampStem.position.set(0.68, 1.12, -0.2);
      const lampHead = new THREE.Mesh(
        new THREE.ConeGeometry(0.2, 0.18, 12),
        new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0xa855f7, emissiveIntensity: 1.4 })
      );
      lampHead.position.set(0.68, 1.38, -0.2);
      [base, drawer, bookStack, lampStem, lampHead].forEach((m) => {
        trackMesh(m);
        grp.add(m);
        registerHit(m);
      });
    } else if (st.kind === "notebook_desk_vision") {
      colliders.push(makeColliderFromCenter(st.position[0], st.position[2], 1.35, 0.9));
      const desk = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.9, 1.1), trimMat);
      desk.position.set(0, 0.45, 0);
      const matSheet = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.03, 0.78),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })
      );
      matSheet.position.set(0, 0.92, 0.05);
      const archPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 8), metalMat);
      archPole.position.set(0, 1.36, -0.35);
      const scanRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.035, 10, 24),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.6 })
      );
      scanRing.rotation.x = Math.PI / 2;
      scanRing.position.set(0, 1.55, 0.05);
      scannerRingMesh = scanRing;

      [desk, matSheet, archPole, scanRing].forEach((m) => {
        trackMesh(m);
        grp.add(m);
        registerHit(m);
      });
    } else if (st.kind === "exit_door_final") {
      // Heavy Security Exit Door Frame + Sliding Leaves + 6-Digit LED Banner
      const leftLeaf = new THREE.Mesh(new THREE.BoxGeometry(2.05, 3.1, 0.24), metalMat);
      leftLeaf.position.set(-1.02, 1.55, -0.7);
      const rightLeaf = new THREE.Mesh(new THREE.BoxGeometry(2.05, 3.1, 0.24), metalMat);
      rightLeaf.position.set(1.02, 1.55, -0.7);
      exitLeftLeaf = leftLeaf;
      exitRightLeaf = rightLeaf;

      const banner = new THREE.Mesh(
        new THREE.PlaneGeometry(3.6, 0.9),
        new THREE.MeshStandardMaterial({
          map: initialDoorTex,
          emissive: 0xffffff,
          emissiveMap: initialDoorTex,
          emissiveIntensity: 0.75,
        })
      );
      banner.position.set(0, 3.65, -0.45);
      doorBannerMesh = banner;

      const daylightPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(4.2, 3.2),
        new THREE.MeshBasicMaterial({ color: 0xd1fae5 })
      );
      daylightPlane.position.set(0, 1.6, -1.0);

      [leftLeaf, rightLeaf, banner, daylightPlane].forEach((m) => {
        trackMesh(m, false, true, true);
        grp.add(m);
        registerHit(m);
      });
    }

    const handle: StationHandle = {
      stationNumber: st.stationNumber,
      meta: st,
      group: grp,
      hitMeshes,
      haloRing,
      floatingIcon,
      setSolved: (done: boolean) => {
        const solvedColor = 0x10b981;
        const hMat = haloRing.material as THREE.MeshStandardMaterial;
        const iMat = floatingIcon.material as THREE.MeshStandardMaterial;
        const nextHex = done ? solvedColor : accentHex;
        hMat.color.setHex(nextHex);
        hMat.emissive.setHex(nextHex);
        iMat.color.setHex(nextHex);
        iMat.emissive.setHex(nextHex);

        if (st.kind === "whiteboard_si_match" && whiteboardPanelMesh) {
          const wMat = whiteboardPanelMesh.material as THREE.MeshStandardMaterial;
          wMat.map = done ? whiteTexSolved : whiteTexLocked;
          wMat.needsUpdate = true;
          conduitMat.color.setHex(done ? 0x10b981 : 0x334155);
          conduitMat.emissive.setHex(done ? 0x10b981 : 0x0f172a);
          conduitMat.emissiveIntensity = done ? 1.8 : 0.3;
        }
        if (st.kind === "computer_terminal_mcq") {
          corridorBarrierGroup.visible = !done;
          monitorScreenMeshes.forEach((scr) => {
            const sm = scr.material as THREE.MeshStandardMaterial;
            sm.map = done ? monTexSolved : monTexLocked;
            sm.emissiveMap = done ? monTexSolved : monTexLocked;
            sm.needsUpdate = true;
          });
        }
        if (st.kind === "screw_gauge_sim" && screwBeaconMesh) {
          const bm = screwBeaconMesh.material as THREE.MeshStandardMaterial;
          bm.color.setHex(done ? 0x10b981 : 0xf59e0b);
          bm.emissive.setHex(done ? 0x10b981 : 0xf59e0b);
        }
        if (st.kind === "notebook_desk_vision" && scannerRingMesh) {
          const rm = scannerRingMesh.material as THREE.MeshStandardMaterial;
          rm.color.setHex(done ? 0x10b981 : 0x38bdf8);
          rm.emissive.setHex(done ? 0x10b981 : 0x38bdf8);
        }
      },
      animate: (elapsed: number, dt: number, isSolved: boolean, isFocused: boolean) => {
        floatingIcon.rotation.y += dt * 1.4;
        const baseY = st.kind === "exit_door_final" ? 3.45 : 2.45;
        floatingIcon.position.y = baseY + Math.sin(elapsed * 2.8 + st.stationNumber) * 0.14;
        const sScale = isFocused ? 1.28 : 1.0;
        haloRing.scale.lerp(new THREE.Vector3(sScale, sScale, sScale), 0.15);

        if (st.kind === "vernier_caliper_sim") {
          if (vernierJawMesh) {
            vernierJawMesh.position.x = -0.08 + Math.sin(elapsed * 1.4) * 0.08;
          }
          if (vernierDrawerMesh) {
            const targetZ = isSolved ? 0.92 : 0.54;
            vernierDrawerMesh.position.z += (targetZ - vernierDrawerMesh.position.z) * 0.1;
          }
        }
        if (st.kind === "screw_gauge_sim" && screwThimbleMesh) {
          screwThimbleMesh.rotation.x += dt * (isSolved ? 0.4 : 1.6);
        }
        if (st.kind === "professor_desk_cq" && profDrawerMesh) {
          const targetZ = isSolved ? 1.02 : 0.6;
          profDrawerMesh.position.z += (targetZ - profDrawerMesh.position.z) * 0.1;
        }
        if (st.kind === "notebook_desk_vision" && scannerRingMesh) {
          scannerRingMesh.position.y = 1.45 + Math.sin(elapsed * 2.4) * 0.1;
        }
      },
    };

    stations.push(handle);
  });

  // 3D Floor Objective Arrow Chevron pointing player cleanly to next unsolved station
  const guideChevron = new THREE.Mesh(
    new THREE.ConeGeometry(0.28, 0.65, 4),
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 1.9,
      transparent: true,
      opacity: 0.92,
    })
  );
  guideChevron.rotation.x = Math.PI / 2;
  guideChevron.position.set(0, 0.18, 11.2);
  trackMesh(guideChevron, false, false, false);
  scene.add(guideChevron);

  // Subtle Floating Lab Dust Particles
  const dustCount = lowQuality ? 40 : 110;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 20;
    dustPos[i * 3 + 1] = 0.6 + Math.random() * 3.4;
    dustPos[i * 3 + 2] = -22 + Math.random() * 35;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  trackedGeos.push(dustGeo);
  const dustMat = new THREE.PointsMaterial({
    color: 0xd1fae5,
    size: 0.045,
    transparent: true,
    opacity: 0.45,
  });
  trackedMats.push(dustMat);
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  scene.add(dustPoints);

  return {
    colliders,
    cameraWallMeshes,
    interactableMeshes,
    stations,
    setExitDoorOpen: (open: boolean) => {
      exitDoorOpened = open;
    },
    updateDoorCodeBanner: (digits: (string | null)[]) => {
      if (!doorBannerMesh) return;
      const nextTex = createDoorCodeBannerTexture(digits);
      trackedTextures.push(nextTex);
      const bMat = doorBannerMesh.material as THREE.MeshStandardMaterial;
      bMat.map = nextTex;
      bMat.emissiveMap = nextTex;
      bMat.needsUpdate = true;
    },
    updateGuideArrow: (px, pz, target, elapsed) => {
      if (!target) {
        guideChevron.visible = false;
        return;
      }
      guideChevron.visible = true;
      const dx = target.position[0] - px;
      const dz = target.position[2] - pz;
      const dist = Math.hypot(dx, dz) || 1;
      const ux = dx / dist;
      const uz = dz / dist;
      guideChevron.position.set(px + ux * 1.45, 0.22 + Math.sin(elapsed * 4) * 0.04, pz + uz * 1.45);
      guideChevron.rotation.set(Math.PI / 2, 0, -Math.atan2(ux, uz));
    },
    animateProps: (elapsed, dt) => {
      if (clockSecondHand) {
        clockSecondHand.rotation.z = -elapsed * 0.35;
      }
      dustPoints.rotation.y = elapsed * 0.012;
      if (exitLeftLeaf && exitRightLeaf) {
        const targetOffset = exitDoorOpened ? 2.75 : 1.02;
        exitLeftLeaf.position.x += (-targetOffset - exitLeftLeaf.position.x) * Math.min(1, dt * 3.5);
        exitRightLeaf.position.x += (targetOffset - exitRightLeaf.position.x) * Math.min(1, dt * 3.5);
      }
    },
    dispose: () => {
      trackedTextures.forEach((t) => t.dispose());
      trackedGeos.forEach((g) => g.dispose());
      trackedMats.forEach((m) => m.dispose());
    },
  };
}
