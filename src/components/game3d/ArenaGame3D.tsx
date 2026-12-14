"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import * as THREE from "three";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import { GeneratedEscapeRoom } from "@/lib/escape-room-generator";
import { getCharacterById, CHARACTERS_3D } from "@/lib/characters";
import { loadMixamoCharacter, LoadedMixamoCharacter } from "./MixamoCharacterLoader";
import { Chamber1Recall } from "@/components/game/Chamber1Recall";
import { Chamber2Puzzle } from "@/components/game/Chamber2Puzzle";
import { Chamber3Simulation } from "@/components/game/Chamber3Simulation";
import { Chamber4KhataVision } from "@/components/game/Chamber4KhataVision";
import { EscapeDebriefModal } from "@/components/game/EscapeDebriefModal";
import {
  Clock,
  Coins,
  ArrowLeft,
  Users,
  CheckCircle2,
  Lock,
  Unlock,
  Terminal,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  ChevronLeft,
  X,
  Gamepad2,
} from "lucide-react";

interface ArenaGame3DProps {
  room: GeneratedEscapeRoom;
  initialArenaType?: "orbital" | "alchemy" | "labyrinth" | "citadel";
  initialMultiplayer?: boolean;
  roomCode?: string;
}

type ArenaType = "orbital" | "alchemy" | "labyrinth" | "citadel";

function themeToArena(slug: GeneratedEscapeRoom["themeSlug"]): ArenaType {
  if (slug === "chemistry_lab") return "alchemy";
  if (slug === "crypto_vault") return "labyrinth";
  if (slug === "bengal_archive" || slug === "biology_cell") return "citadel";
  return "orbital";
}

export const ArenaGame3D: React.FC<ArenaGame3DProps> = ({
  room,
  initialArenaType,
  initialMultiplayer = false,
  roomCode = "924810",
}) => {
  const { language } = useLanguage();
  const { user, addReward } = useAuth();

  const equippedChar = getCharacterById(user?.equippedCharacterId);
  const rivalChar = CHARACTERS_3D.find((c) => c.id !== equippedChar.id) || CHARACTERS_3D[3];

  const [arenaType, setArenaType] = useState<ArenaType>(
    initialArenaType || themeToArena(room.themeSlug)
  );
  const [multiplayerOn, setMultiplayerOn] = useState<boolean>(initialMultiplayer);
  const [completedTasks, setCompletedTasks] = useState<number[]>([]);
  const [activeTaskModal, setActiveTaskModal] = useState<number | null>(null);
  const [nearbyStation, setNearbyStation] = useState<number | null>(null);
  const [sessionCoins, setSessionCoins] = useState<number>(0);
  const [sessionXp, setSessionXp] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(room.totalTimeSeconds || 900);
  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const [isEscaped, setIsEscaped] = useState<boolean>(false);
  const [rivalProgress, setRivalProgress] = useState<number>(0);
  const [bannerAlert, setBannerAlert] = useState<string | null>(null);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const keysRef = useRef<Record<string, boolean>>({});
  const completedRef = useRef<number[]>([]);
  const activeModalRef = useRef<number | null>(null);
  const cameraYawRef = useRef<number>(0);
  const isDraggingRef = useRef<boolean>(false);
  const lastDragXRef = useRef<number>(0);

  useEffect(() => {
    completedRef.current = completedTasks;
  }, [completedTasks]);

  useEffect(() => {
    activeModalRef.current = activeTaskModal;
  }, [activeTaskModal]);

  const showAlert = useCallback((msg: string) => {
    setBannerAlert(msg);
    setTimeout(() => setBannerAlert(null), 2400);
  }, []);

  // Countdown timer
  useEffect(() => {
    if (isEscaped || timeLeft <= 0) return;
    const id = setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
      setElapsedTime((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [isEscaped, timeLeft]);

  // Simulated AI Rival Task Progress (plus optional BroadcastChannel sync)
  useEffect(() => {
    if (!multiplayerOn || isEscaped) return;
    const id = setInterval(() => {
      setRivalProgress((prev) => Math.min(95, prev + 4));
    }, 2800);
    return () => clearInterval(id);
  }, [multiplayerOn, isEscaped]);

  // Keyboard listener
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      keysRef.current[k] = true;
      if ((k === "e" || k === "enter") && activeModalRef.current === null) {
        // Trigger nearby terminal if close
        setNearbyStation((current) => {
          if (current !== null) {
            if (current === 4 && [1, 2, 3].some((n) => !completedRef.current.includes(n))) {
              showAlert(
                language === "bn"
                  ? "প্রথমে টার্মিনাল ১, ২ এবং ৩ আনলক করুন!"
                  : "Complete Terminals 1, 2 & 3 first to unlock the Vault Gate!"
              );
            } else if (!completedRef.current.includes(current)) {
              setActiveTaskModal(current);
            }
          }
          return current;
        });
      }
    };
    const up = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };

    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [language, showAlert]);

  // Main Three.js 3D Arena Scene
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 900;
    const height = container.clientHeight || 540;

    const scene = new THREE.Scene();

    // Arena palette per 3D game mode
    const paletteMap: Record<
      ArenaType,
      { bg: number; fog: number; grid1: number; grid2: number; floor: number; accent: number }
    > = {
      orbital: {
        bg: 0x030014,
        fog: 0x05021a,
        grid1: 0x9333ea,
        grid2: 0x1e1b4b,
        floor: 0x09051a,
        accent: 0xa855f7,
      },
      alchemy: {
        bg: 0x021217,
        fog: 0x03181f,
        grid1: 0x06b6d4,
        grid2: 0x0e3a47,
        floor: 0x051a22,
        accent: 0x22d3ee,
      },
      labyrinth: {
        bg: 0x0d0718,
        fog: 0x100820,
        grid1: 0xf59e0b,
        grid2: 0x3b2608,
        floor: 0x0f0b1c,
        accent: 0xf59e0b,
      },
      citadel: {
        bg: 0x02140f,
        fog: 0x031a13,
        grid1: 0x10b981,
        grid2: 0x0d382a,
        floor: 0x061913,
        accent: 0x34d399,
      },
    };

    const pal = paletteMap[arenaType];
    scene.background = new THREE.Color(pal.bg);
    scene.fog = new THREE.FogExp2(pal.fog, 0.022);

    const camera = new THREE.PerspectiveCamera(56, width / height, 0.1, 160);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.75));
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.4);
    dirLight.position.set(12, 24, 14);
    dirLight.castShadow = true;
    scene.add(dirLight);

    const accentPoint = new THREE.PointLight(pal.accent, 6, 40);
    accentPoint.position.set(0, 6, 0);
    scene.add(accentPoint);

    // Floor & Cyber Grid
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(54, 54),
      new THREE.MeshStandardMaterial({
        color: pal.floor,
        roughness: 0.7,
        metalness: 0.3,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(52, 26, pal.grid1, pal.grid2);
    grid.position.y = 0.02;
    scene.add(grid);

    // Arena Boundary Glow Rails
    const railMat = new THREE.MeshStandardMaterial({
      color: pal.accent,
      emissive: pal.accent,
      emissiveIntensity: 1.5,
    });
    const wallPositions: [number, number, number, number][] = [
      [0, -24, 48, 0.4],
      [0, 24, 48, 0.4],
      [-24, 0, 0.4, 48],
      [24, 0, 0.4, 48],
    ];
    wallPositions.forEach(([x, z, w, d]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 1.2, d), railMat);
      m.position.set(x, 0.6, z);
      scene.add(m);
    });

    // Mode-specific 3D Scenery & Obstacles
    const colliders: { x: number; z: number; rx: number; rz: number }[] = [];
    const envMat = new THREE.MeshStandardMaterial({
      color: 0x16122b,
      roughness: 0.4,
      metalness: 0.7,
    });
    const envGlowMat = new THREE.MeshStandardMaterial({
      color: pal.accent,
      emissive: pal.accent,
      emissiveIntensity: 1.3,
    });

    if (arenaType === "labyrinth") {
      const mazeWalls: [number, number, number, number][] = [
        [-6, -4, 1.2, 10],
        [6, -4, 1.2, 10],
        [0, 2, 8, 1.2],
        [-12, 4, 6, 1.2],
        [12, 4, 6, 1.2],
      ];
      mazeWalls.forEach(([x, z, w, d]) => {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(w, 2.8, d), envMat);
        wall.position.set(x, 1.4, z);
        scene.add(wall);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.14, d + 0.08), envGlowMat);
        cap.position.set(x, 2.85, z);
        scene.add(cap);
        colliders.push({ x, z, rx: w / 2 + 0.5, rz: d / 2 + 0.5 });
      });
    } else {
      // Decorative Reactor Pillars / Monoliths
      const pillarCoords: [number, number][] = [
        [-16, -12],
        [16, -12],
        [-16, 10],
        [16, 10],
        [0, -2],
      ];
      pillarCoords.forEach(([x, z]) => {
        const height = arenaType === "citadel" ? 6.5 : 4.2;
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.2, height, 6), envMat);
        pillar.position.set(x, height / 2, z);
        scene.add(pillar);

        const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.08, 8, 24), envGlowMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.set(x, height - 0.6, z);
        scene.add(ring);

        if (arenaType === "alchemy") {
          const orb = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 16), envGlowMat);
          orb.position.set(x, height + 0.8, z);
          scene.add(orb);
        }

        colliders.push({ x, z, rx: 1.45, rz: 1.45 });
      });
    }

    // 4 Interactive Task Stations in 3D Space
    const stationsMeta = [
      { num: 1, x: -11, z: 5, color: 0x06b6d4 },
      { num: 2, x: 11, z: 5, color: 0xa855f7 },
      { num: 3, x: 0, z: -10, color: 0xf59e0b },
      { num: 4, x: 0, z: -19, color: 0x10b981 }, // Final Khata Vault Portal
    ];

    const stationMeshes: {
      num: number;
      x: number;
      z: number;
      ring: THREE.Mesh;
      crystal: THREE.Mesh;
    }[] = [];

    stationsMeta.forEach((st) => {
      const mat = new THREE.MeshStandardMaterial({
        color: st.color,
        emissive: st.color,
        emissiveIntensity: 1.8,
      });

      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(st.num === 4 ? 2.4 : 1.7, st.num === 4 ? 2.6 : 1.9, 0.2, 16),
        new THREE.MeshStandardMaterial({ color: 0x110d22, metalness: 0.8, roughness: 0.2 })
      );
      pad.position.set(st.x, 0.1, st.z);
      scene.add(pad);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(st.num === 4 ? 2.3 : 1.65, 0.08, 10, 32),
        mat.clone()
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.set(st.x, 0.25, st.z);
      scene.add(ring);

      const crystal = new THREE.Mesh(
        st.num === 4
          ? new THREE.TorusGeometry(1.7, 0.18, 12, 32)
          : new THREE.OctahedronGeometry(0.65, 0),
        mat.clone()
      );
      crystal.position.set(st.x, st.num === 4 ? 2.2 : 1.9, st.z);
      scene.add(crystal);

      stationMeshes.push({ num: st.num, x: st.x, z: st.z, ring, crystal });
    });

    // Collectible Spinning 3D Gold Coins
    const coinCoords: [number, number][] = [
      [-5, 11],
      [5, 11],
      [-9, 9],
      [9, 9],
      [-11, -2],
      [11, -2],
      [-5, -5],
      [5, -5],
      [-8, -14],
      [8, -14],
      [0, 6],
      [0, -15],
    ];

    const coinMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.4,
      metalness: 0.9,
      roughness: 0.15,
    });

    const coins: { mesh: THREE.Mesh; x: number; z: number; collected: boolean }[] = [];
    coinCoords.forEach(([x, z]) => {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 16), coinMat);
      mesh.rotation.x = Math.PI / 2;
      mesh.position.set(x, 1.0, z);
      scene.add(mesh);
      coins.push({ mesh, x, z, collected: false });
    });

    // 2 Moving Laser Hazards (can jump over!)
    const laserMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 2.4,
    });
    const laser1 = new THREE.Mesh(new THREE.BoxGeometry(10, 0.25, 0.25), laserMat);
    laser1.position.set(0, 0.65, -6);
    scene.add(laser1);

    const laser2 = new THREE.Mesh(new THREE.BoxGeometry(10, 0.25, 0.25), laserMat);
    laser2.position.set(0, 0.65, 9);
    scene.add(laser2);

    // Player & Rival Real Mixamo Character Rigs (No Primitive Boxes)
    const playerAnchor = new THREE.Group();
    playerAnchor.position.set(0, 0, 16);
    scene.add(playerAnchor);

    const rivalAnchor = new THREE.Group();
    rivalAnchor.position.set(3, 0, 16);
    rivalAnchor.visible = multiplayerOn;
    scene.add(rivalAnchor);

    let playerMixamo: LoadedMixamoCharacter | null = null;
    let rivalMixamo: LoadedMixamoCharacter | null = null;
    let cancelled = false;

    loadMixamoCharacter(equippedChar)
      .then((rig) => {
        if (cancelled) {
          rig.dispose();
          return;
        }
        playerMixamo = rig;
        playerAnchor.add(rig.root);
      })
      .catch(() => {});

    loadMixamoCharacter(rivalChar)
      .then((rig) => {
        if (cancelled) {
          rig.dispose();
          return;
        }
        rivalMixamo = rig;
        rivalAnchor.add(rig.root);
      })
      .catch(() => {});

    // Cross-tab BroadcastChannel for real browser-tab multiplayer!
    let bc: BroadcastChannel | null = null;
    let remotePeerPos: { x: number; y: number; z: number; rotY: number; lastSeen: number } | null = null;
    if (typeof window !== "undefined" && "BroadcastChannel" in window) {
      bc = new BroadcastChannel(`learnescape_arena_${roomCode}`);
      bc.onmessage = (ev) => {
        if (ev.data && ev.data.sender !== user?.username) {
          remotePeerPos = {
            x: ev.data.x,
            y: ev.data.y,
            z: ev.data.z,
            rotY: ev.data.rotY,
            lastSeen: Date.now(),
          };
        }
      };
    }

    // Starfield particles
    const starGeo = new THREE.BufferGeometry();
    const starCount = 160;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 60;
      starPos[i * 3 + 1] = Math.random() * 18 + 1;
      starPos[i * 3 + 2] = (Math.random() - 0.5) * 60;
    }
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    const stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: pal.accent, size: 0.14, transparent: true, opacity: 0.65 })
    );
    scene.add(stars);

    // Physics state
    let px = 0;
    let py = 0;
    let pz = 16;
    let vy = 0;
    let onGround = true;
    let rotY = Math.PI;
    let lastHazardHit = 0;
    let lastBroadcast = 0;

    // Rival waypoints
    const rivalWaypoints: [number, number][] = [
      [-11, 5],
      [11, 5],
      [0, -10],
      [0, -19],
    ];
    let rivalWpIndex = 0;
    let rx = 3;
    let rz = 16;

    const clock = new THREE.Clock();
    let frameId = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Player Movement (disabled while solving terminal modal)
      let moveX = 0;
      let moveZ = 0;

      if (activeModalRef.current === null) {
        const keys = keysRef.current;
        if (keys["w"] || keys["arrowup"]) moveZ -= 1;
        if (keys["s"] || keys["arrowdown"]) moveZ += 1;
        if (keys["a"] || keys["arrowleft"]) moveX -= 1;
        if (keys["d"] || keys["arrowright"]) moveX += 1;

        if ((keys[" "] || keys["space"]) && onGround) {
          vy = 8.4;
          onGround = false;
        }
      }

      const speed = 8.5 + (equippedChar.speedStat - 80) * 0.08;
      let speedMag = Math.hypot(moveX, moveZ);

      if (speedMag > 0.01) {
        moveX /= speedMag;
        moveZ /= speedMag;

        // Rotate input vector by camera yaw
        const yaw = cameraYawRef.current;
        const worldDX = moveX * Math.cos(yaw) + moveZ * Math.sin(yaw);
        const worldDZ = -moveX * Math.sin(yaw) + moveZ * Math.cos(yaw);

        const nextX = Math.max(-22.5, Math.min(22.5, px + worldDX * speed * dt));
        const nextZ = Math.max(-22.5, Math.min(22.5, pz + worldDZ * speed * dt));

        // Collider check
        let blocked = false;
        for (const c of colliders) {
          if (Math.abs(nextX - c.x) < c.rx && Math.abs(nextZ - c.z) < c.rz) {
            blocked = true;
            break;
          }
        }

        if (!blocked) {
          px = nextX;
          pz = nextZ;
        }
        rotY = Math.atan2(worldDX, worldDZ);
      }

      // Gravity & Jump
      vy -= 20 * dt;
      py += vy * dt;
      if (py <= 0) {
        py = 0;
        vy = 0;
        onGround = true;
      }

      playerAnchor.position.set(px, py, pz);
      playerAnchor.rotation.y = rotY;
      if (playerMixamo) {
        playerMixamo.fadeTo(speedMag > 0.05 ? "run" : "idle", 0.2);
        playerMixamo.mixer.update(dt);
      }

      // Broadcast player position for multi-tab multiplayer
      if (bc && Date.now() - lastBroadcast > 60) {
        lastBroadcast = Date.now();
        bc.postMessage({
          sender: user?.username || "player",
          x: px,
          y: py,
          z: pz,
          rotY,
        });
      }

      // Rival AI / Remote Peer movement
      rivalAnchor.visible = multiplayerOn;
      if (multiplayerOn) {
        if (remotePeerPos && Date.now() - remotePeerPos.lastSeen < 2500) {
          rivalAnchor.position.set(remotePeerPos.x, remotePeerPos.y, remotePeerPos.z);
          rivalAnchor.rotation.y = remotePeerPos.rotY;
        } else {
          const [tx, tz] = rivalWaypoints[rivalWpIndex];
          const dx = tx - rx;
          const dz = tz - rz;
          const dist = Math.hypot(dx, dz);
          if (dist < 0.8) {
            rivalWpIndex = (rivalWpIndex + 1) % rivalWaypoints.length;
          } else {
            rx += (dx / dist) * 5.2 * dt;
            rz += (dz / dist) * 5.2 * dt;
            rivalAnchor.position.set(rx, 0, rz);
            rivalAnchor.rotation.y = Math.atan2(dx, dz);
          }
        }
        if (rivalMixamo) {
          rivalMixamo.fadeTo("run", 0.2);
          rivalMixamo.mixer.update(dt);
        }
      }

      // Moving Lasers
      laser1.position.x = Math.sin(elapsed * 2.1) * 8;
      laser2.position.x = Math.cos(elapsed * 1.8) * 8;

      if (py < 0.7 && Date.now() - lastHazardHit > 2500) {
        const hit1 =
          Math.abs(px - laser1.position.x) < 5.1 && Math.abs(pz - laser1.position.z) < 0.5;
        const hit2 =
          Math.abs(px - laser2.position.x) < 5.1 && Math.abs(pz - laser2.position.z) < 0.5;
        if (hit1 || hit2) {
          lastHazardHit = Date.now();
          vy = 5;
          onGround = false;
          setTimeLeft((t) => Math.max(0, t - 10));
          showAlert(
            language === "bn"
              ? "লেজার আঘাত! -১০ সেকেন্ড পেনাল্টি (Space চেপে লাফ দিন)"
              : "Laser Hit! -10s Penalty (Press SPACE to jump lasers)"
          );
        }
      }

      // Coin Pickups
      coins.forEach((c) => {
        if (c.collected) return;
        c.mesh.rotation.z += 0.05;
        c.mesh.position.y = 1.0 + Math.sin(elapsed * 3 + c.x) * 0.18;
        if (Math.hypot(px - c.x, pz - c.z) < 1.35) {
          c.collected = true;
          c.mesh.visible = false;
          setSessionCoins((prev) => prev + 15);
          addReward(10, 15);
          showAlert("+15 GOLD COINS");
        }
      });

      // Station Visual Updates & Proximity Detection
      let closestNum: number | null = null;
      stationMeshes.forEach((st) => {
        const isDone = completedRef.current.includes(st.num);
        const ringMat = st.ring.material as THREE.MeshStandardMaterial;
        const cryMat = st.crystal.material as THREE.MeshStandardMaterial;

        if (isDone) {
          ringMat.color.setHex(0x10b981);
          ringMat.emissive.setHex(0x10b981);
          cryMat.color.setHex(0x10b981);
          cryMat.emissive.setHex(0x10b981);
        }

        if (st.num !== 4) {
          st.crystal.rotation.y += 0.025;
          st.crystal.position.y = 1.9 + Math.sin(elapsed * 2 + st.num) * 0.2;
        } else {
          st.crystal.rotation.z += 0.015;
        }

        const dist = Math.hypot(px - st.x, pz - st.z);
        if (dist < (st.num === 4 ? 2.9 : 2.2)) {
          closestNum = st.num;
        }
      });
      setNearbyStation(closestNum);

      // Chase Camera Follow
      const yaw = cameraYawRef.current;
      const camDist = 7.8;
      const camTargetX = px + Math.sin(yaw) * camDist;
      const camTargetZ = pz + Math.cos(yaw) * camDist;
      camera.position.lerp(new THREE.Vector3(camTargetX, py + 4.4, camTargetZ), 0.12);
      camera.lookAt(px, py + 1.3, pz);

      stars.rotation.y += 0.0005;
      renderer.render(scene, camera);
    };

    animate();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelled = true;
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(frameId);
      if (playerMixamo) playerMixamo.dispose();
      if (rivalMixamo) rivalMixamo.dispose();
      if (bc) bc.close();
      renderer.dispose();
    };
  }, [arenaType, multiplayerOn, equippedChar, rivalChar, roomCode, user?.username, addReward, language, showAlert]);

  const handleTaskComplete = (taskNum: number) => {
    if (!completedTasks.includes(taskNum)) {
      const next = [...completedTasks, taskNum];
      setCompletedTasks(next);

      if (taskNum < 4) {
        setSessionCoins((prev) => prev + 50);
        setSessionXp((prev) => prev + 80);
        addReward(80, 50);
        showAlert(
          language === "bn"
            ? `টার্মিনাল ${taskNum} আনলক! +৫০ গোল্ড কয়েন ও +৮০ এক্সপি অর্জিত`
            : `Terminal ${taskNum} Cleared! +50 Gold Coins & +80 XP`
        );
      } else {
        // Final Vault Portal Cleared -> Victory!
        const bonusCoins = 250;
        const bonusXp = room.xpReward || 350;
        setSessionCoins((prev) => prev + bonusCoins);
        setSessionXp((prev) => prev + bonusXp);
        addReward(bonusXp, bonusCoins, 4, 1);
        setIsEscaped(true);
      }
    }
    setActiveTaskModal(null);
  };

  const handlePenalty = (seconds: number) => {
    setTimeLeft((prev) => Math.max(0, prev - seconds));
  };

  const handleOpenNearby = () => {
    if (nearbyStation === null) return;
    const preTasksDone = [1, 2, 3].every((n) => completedTasks.includes(n));
    if (nearbyStation === 4 && !preTasksDone) {
      showAlert(
        language === "bn"
          ? "ভল্ট পোর্টাল খুলতে আগে ১, ২ ও ৩ নম্বর টার্মিনাল সমাধান করুন!"
          : "Clear Terminals 1, 2 & 3 first before opening the Vault Gate!"
      );
      return;
    }
    setActiveTaskModal(nearbyStation);
  };

  const handleReplay = () => {
    setCompletedTasks([]);
    setSessionCoins(0);
    setSessionXp(0);
    setTimeLeft(room.totalTimeSeconds || 900);
    setElapsedTime(0);
    setIsEscaped(false);
    setRivalProgress(0);
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const playerProgressPct = Math.round((completedTasks.length / 4) * 100);
  const preTasksReady = [1, 2, 3].every((n) => completedTasks.includes(n));

  return (
    <div className="min-h-screen bg-[#030014] text-slate-100 flex flex-col">
      {/* Top 3D Game HUD Bar */}
      <div className="border-b border-purple-500/25 bg-[#0B0816]/95 backdrop-blur-md px-4 py-3 z-30">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/app"
              className="p-2 rounded-xl bg-white/5 border border-white/10 hover:border-purple-400 text-slate-300 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-purple-600/30 border border-purple-400/40 text-purple-200">
                  3D GAME ARENA
                </span>
                <span className="text-xs font-mono text-cyan-400">
                  {equippedChar.nameEn}
                </span>
              </div>
              <h1 className="text-sm sm:text-base font-extrabold text-white truncate max-w-[260px] sm:max-w-md">
                {language === "bn" ? room.titleBn : room.titleEn}
              </h1>
            </div>
          </div>

          {/* World Mode Switcher */}
          <div className="hidden xl:flex items-center gap-1.5 bg-white/5 p-1 rounded-xl border border-white/10">
            {(["orbital", "alchemy", "labyrinth", "citadel"] as ArenaType[]).map((mode) => (
              <button
                key={mode}
                onClick={() => setArenaType(mode)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold uppercase transition-all ${
                  arenaType === mode
                    ? "bg-purple-600 text-white shadow-glow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          {/* Right HUD Counters */}
          <div className="flex items-center gap-2.5">
            {/* Gold Coins Wallet */}
            <div className="px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-center gap-1.5">
              <Coins className="w-4 h-4 text-amber-400" />
              <span className="font-mono text-xs font-extrabold text-amber-300">
                {(user?.goldCoins ?? 0).toLocaleString()} (+{sessionCoins})
              </span>
            </div>

            {/* Multiplayer Toggle */}
            <button
              onClick={() => setMultiplayerOn(!multiplayerOn)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all ${
                multiplayerOn
                  ? "bg-cyan-500/20 border-cyan-400/50 text-cyan-300 shadow-cyanGlow"
                  : "bg-white/5 border-white/10 text-slate-300 hover:border-purple-400"
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {multiplayerOn ? "1v1 Rival ON" : "Solo / Enable 1v1"}
              </span>
            </button>

            {/* Countdown Clock */}
            <div
              className={`px-3 py-1.5 rounded-xl font-mono text-xs font-bold border flex items-center gap-1.5 ${
                timeLeft < 180
                  ? "bg-red-500/20 border-red-500 text-red-300 animate-pulse"
                  : "bg-white/5 border-white/15 text-white"
              }`}
            >
              <Clock className="w-3.5 h-3.5 text-purple-400" />
              <span>{formatTimer(timeLeft)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main 3D Viewport Area */}
      <div className="relative flex-1 flex flex-col">
        {/* Top Mission Tracker Strip */}
        <div className="max-w-7xl w-full mx-auto px-4 pt-3 pb-2 grid grid-cols-2 sm:grid-cols-4 gap-2 z-20">
          {[1, 2, 3, 4].map((num) => {
            const done = completedTasks.includes(num);
            const isNear = nearbyStation === num;
            const lockedVault = num === 4 && !preTasksReady;

            return (
              <button
                key={num}
                onClick={() => {
                  if (lockedVault) {
                    showAlert("Clear Terminals 1, 2 & 3 first!");
                  } else if (!done) {
                    setActiveTaskModal(num);
                  }
                }}
                className={`p-2.5 rounded-xl border text-left transition-all flex items-center justify-between ${
                  done
                    ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                    : isNear
                    ? "bg-purple-600/30 border-cyan-400 text-white shadow-cyanGlow animate-pulse"
                    : lockedVault
                    ? "bg-white/5 border-white/10 text-slate-500"
                    : "bg-[#0B0816] border-purple-500/30 text-slate-200 hover:border-purple-400"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  {done ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : lockedVault ? (
                    <Lock className="w-4 h-4 text-slate-500 shrink-0" />
                  ) : (
                    <Unlock className="w-4 h-4 text-cyan-400 shrink-0" />
                  )}
                  <div className="truncate">
                    <div className="text-[10px] font-mono font-bold uppercase">
                      {num === 4 ? "Task 04: Vault" : `Task 0${num}`}
                    </div>
                    <div className="text-[11px] font-semibold truncate">
                      {num === 1
                        ? "Recall Node"
                        : num === 2
                        ? "Cipher Lock"
                        : num === 3
                        ? "Crisis Sim"
                        : "Khata Proof"}
                    </div>
                  </div>
                </div>
                <span className="text-[10px] font-mono font-bold text-amber-400 shrink-0">
                  +{num === 4 ? 250 : 50}
                </span>
              </button>
            );
          })}
        </div>

        {/* Live Multiplayer Race Bar (if enabled) */}
        {multiplayerOn && (
          <div className="max-w-7xl w-full mx-auto px-4 pb-2 z-20">
            <div className="p-2.5 rounded-xl bg-[#0B0816]/90 border border-cyan-500/30 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="space-y-1">
                <div className="flex justify-between font-mono text-[11px]">
                  <span className="text-cyan-300 font-bold">
                    YOU (@{user?.username || "tanvir_09"}) - {equippedChar.nameEn}
                  </span>
                  <span className="text-white font-bold">{playerProgressPct}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-400 to-purple-500 transition-all"
                    style={{ width: `${playerProgressPct}%` }}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between font-mono text-[11px]">
                  <span className="text-rose-300 font-bold">
                    RIVAL (@farhan_ssc26) - {rivalChar.nameEn}
                  </span>
                  <span className="text-white font-bold">{rivalProgress}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-rose-500 to-amber-500 transition-all"
                    style={{ width: `${rivalProgress}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3D WebGL Canvas Container */}
        <div className="relative flex-1 min-h-[470px] mx-2 sm:mx-4 mb-4 rounded-3xl overflow-hidden border border-purple-500/35 bg-[#030014] shadow-elevated">
          <div
            ref={mountRef}
            onPointerDown={(e) => {
              isDraggingRef.current = true;
              lastDragXRef.current = e.clientX;
            }}
            onPointerMove={(e) => {
              if (!isDraggingRef.current) return;
              const dx = e.clientX - lastDragXRef.current;
              lastDragXRef.current = e.clientX;
              cameraYawRef.current -= dx * 0.008;
            }}
            onPointerUp={() => {
              isDraggingRef.current = false;
            }}
            onPointerLeave={() => {
              isDraggingRef.current = false;
            }}
            className="w-full h-full min-h-[470px] cursor-grab active:cursor-grabbing"
          />

          {/* Top Floating Banner Alert */}
          {bannerAlert && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 px-5 py-2 rounded-full bg-[#0B0816]/90 border border-amber-400/60 text-amber-300 text-xs font-mono font-bold shadow-goldGlow backdrop-blur-md">
              {bannerAlert}
            </div>
          )}

          {/* Controls Helper Top-Left */}
          <div className="absolute top-3 left-3 z-20 px-3 py-2 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 text-[11px] font-mono text-slate-300 space-y-0.5 pointer-events-none">
            <div className="flex items-center gap-1.5 text-purple-300 font-bold">
              <Gamepad2 className="w-3.5 h-3.5" />
              <span>CONTROLS</span>
            </div>
            <div>WASD / Arrows : Move 3D Hero</div>
            <div>SPACE : Jump over Lasers</div>
            <div>Drag Canvas : Rotate Camera</div>
          </div>

          {/* Interactive Prompt When Standing Near Terminal */}
          {nearbyStation !== null && !completedTasks.includes(nearbyStation) && (
            <div className="absolute bottom-24 sm:bottom-8 left-1/2 -translate-x-1/2 z-30">
              <button
                onClick={handleOpenNearby}
                className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-cyan-500 text-white font-extrabold text-sm shadow-glow hover:scale-105 transition-transform flex items-center gap-2 animate-bounce"
              >
                <Terminal className="w-4 h-4" />
                <span>
                  {nearbyStation === 4
                    ? "[E] OPEN KHATA VAULT PORTAL"
                    : `[E] HACK TERMINAL 0${nearbyStation}`}
                </span>
              </button>
            </div>
          )}

          {/* Mobile / Mouse Touch Controls (Bottom Corners) */}
          <div className="absolute bottom-4 left-4 z-20 grid grid-cols-3 gap-1 w-32 opacity-85">
            <div />
            <button
              onPointerDown={() => (keysRef.current["w"] = true)}
              onPointerUp={() => (keysRef.current["w"] = false)}
              onPointerLeave={() => (keysRef.current["w"] = false)}
              className="p-2.5 rounded-xl bg-black/70 border border-purple-500/40 text-white active:bg-purple-600 flex items-center justify-center"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
            <div />
            <button
              onPointerDown={() => (keysRef.current["a"] = true)}
              onPointerUp={() => (keysRef.current["a"] = false)}
              onPointerLeave={() => (keysRef.current["a"] = false)}
              className="p-2.5 rounded-xl bg-black/70 border border-purple-500/40 text-white active:bg-purple-600 flex items-center justify-center"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onPointerDown={() => (keysRef.current["s"] = true)}
              onPointerUp={() => (keysRef.current["s"] = false)}
              onPointerLeave={() => (keysRef.current["s"] = false)}
              className="p-2.5 rounded-xl bg-black/70 border border-purple-500/40 text-white active:bg-purple-600 flex items-center justify-center"
            >
              <ArrowDown className="w-4 h-4" />
            </button>
            <button
              onPointerDown={() => (keysRef.current["d"] = true)}
              onPointerUp={() => (keysRef.current["d"] = false)}
              onPointerLeave={() => (keysRef.current["d"] = false)}
              className="p-2.5 rounded-xl bg-black/70 border border-purple-500/40 text-white active:bg-purple-600 flex items-center justify-center"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="absolute bottom-4 right-4 z-20 flex items-center gap-2">
            <button
              onPointerDown={() => (keysRef.current[" "] = true)}
              onPointerUp={() => (keysRef.current[" "] = false)}
              className="px-4 py-3 rounded-2xl bg-black/70 border border-cyan-400/50 text-cyan-300 font-mono text-xs font-bold active:bg-cyan-600 active:text-white"
            >
              JUMP
            </button>
          </div>
        </div>
      </div>

      {/* Terminal Task Modal (Triggered in 3D World) */}
      {activeTaskModal !== null && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="relative w-full max-w-3xl bg-[#0B0816] border border-purple-500/50 rounded-3xl p-6 sm:p-8 shadow-elevated max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setActiveTaskModal(null)}
              className="absolute top-5 right-5 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="mb-4 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-mono font-bold">
              <Coins className="w-3.5 h-3.5" />
              <span>
                {activeTaskModal === 4
                  ? "REWARD: +250 GOLD COINS + ESCAPE VICTORY"
                  : `TERMINAL 0${activeTaskModal} REWARD: +50 GOLD COINS`}
              </span>
            </div>

            {activeTaskModal === 1 && (
              <Chamber1Recall
                data={room.chambers.chamber1}
                onComplete={() => handleTaskComplete(1)}
              />
            )}

            {activeTaskModal === 2 && (
              <Chamber2Puzzle
                data={room.chambers.chamber2}
                onComplete={() => handleTaskComplete(2)}
                onPenalty={handlePenalty}
              />
            )}

            {activeTaskModal === 3 && (
              <Chamber3Simulation
                data={room.chambers.chamber3}
                onComplete={() => handleTaskComplete(3)}
              />
            )}

            {activeTaskModal === 4 && (
              <Chamber4KhataVision
                data={room.chambers.chamber4}
                onComplete={() => handleTaskComplete(4)}
              />
            )}
          </div>
        </div>
      )}

      {/* Victory Debrief Modal */}
      {isEscaped && (
        <EscapeDebriefModal
          timeElapsedSeconds={elapsedTime}
          xpEarned={sessionXp}
          coinsEarned={sessionCoins}
          chapterTitleEn={room.titleEn}
          chapterTitleBn={room.titleBn}
          onPlayAgain={handleReplay}
        />
      )}
    </div>
  );
};
