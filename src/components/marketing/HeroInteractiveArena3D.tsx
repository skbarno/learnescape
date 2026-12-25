"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import { motion, useReducedMotion } from "framer-motion";
import { CHARACTERS_3D, Character3DConfig } from "@/lib/characters";
import { EXAM_MCQS } from "@/lib/task-schemas";
import { loadMixamoCharacter, LoadedMixamoCharacter } from "@/components/game3d/MixamoCharacterLoader";
import { createMonitorTexture, createWhiteboardTexture } from "@/components/game3d/LabTextures";
import { MathText } from "@/components/shared/MathText";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Coins,
  Sparkles,
  CheckCircle2,
  X,
  Video,
  Box,
  MousePointerClick,
  Zap,
} from "lucide-react";

interface HeroInteractiveArena3DProps {
  language: "bn" | "en";
}

const STATION_SPECS = [
  {
    idx: 0,
    x: -2.35,
    z: -1.35,
    colorHex: "#10b981",
    formula: "SI: m · kg · s",
    labelBn: "স্টেশন ১: হোয়াইটবোর্ড",
    labelEn: "Station 1: Whiteboard",
    mcqIndex: 0,
  },
  {
    idx: 1,
    x: 0,
    z: -2.4,
    colorHex: "#06b6d4",
    formula: "VC = s / n",
    labelBn: "স্টেশন ২: ভার্নিয়ার",
    labelEn: "Station 2: Vernier Bench",
    mcqIndex: 1,
  },
  {
    idx: 2,
    x: 2.35,
    z: -1.35,
    colorHex: "#f59e0b",
    formula: "v = u + at",
    labelBn: "স্টেশন ৩: কম্পিউটার",
    labelEn: "Station 3: Computer Desk",
    mcqIndex: 2,
  },
];

const OUTFIT_COLORS = [
  { id: "emerald", hex: "#10b981", labelBn: "সবুজ", labelEn: "Emerald" },
  { id: "cyan", hex: "#06b6d4", labelBn: "নীল", labelEn: "Cyan" },
  { id: "gold", hex: "#f59e0b", labelBn: "সোনালি", labelEn: "Gold" },
];

export const HeroInteractiveArena3D: React.FC<HeroInteractiveArena3DProps> = ({ language }) => {
  const reduced = useReducedMotion();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const rigRef = useRef<LoadedMixamoCharacter | null>(null);
  const orbitRef = useRef<{ yaw: number; pitch: number; dragging: boolean; lastX: number; lastY: number }>({
    yaw: 0,
    pitch: 0.28,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  const [charIdx, setCharIdx] = useState(0);
  const [outfitHex, setOutfitHex] = useState<string>(CHARACTERS_3D[0].accentHex);
  const [videoFallback, setVideoFallback] = useState<boolean>(false);
  const [sceneReady, setSceneReady] = useState<boolean>(false);
  const [activeStation, setActiveStation] = useState<number | null>(null);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [solvedStations, setSolvedStations] = useState<number[]>([]);
  const [coins, setCoins] = useState<number>(125);
  const [xp, setXp] = useState<number>(240);
  const [rewardBurst, setRewardBurst] = useState<string | null>(null);

  const activeChar: Character3DConfig = {
    ...(CHARACTERS_3D[charIdx] || CHARACTERS_3D[0]),
    accentHex: outfitHex,
  };

  // Respect weak connections / saveData / reduced motion automatically
  useEffect(() => {
    if (reduced) {
      setVideoFallback(true);
      return;
    }
    const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
    if (nav.connection?.saveData || (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 2)) {
      setVideoFallback(true);
    }
  }, [reduced]);

  useEffect(() => {
    if (videoFallback) return;
    const container = mountRef.current;
    if (!container) return;

    let disposed = false;
    let renderer: THREE.WebGLRenderer | null = null;
    let frameId = 0;

    // Lazy mount slightly after first paint so LCP stays fast
    const startTimer = setTimeout(() => {
      if (disposed || !container) return;

      try {
        const w = container.clientWidth || 560;
        const h = container.clientHeight || 420;
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x091311);
        scene.fog = new THREE.FogExp2(0x091311, 0.045);

        const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 60);
        renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
        renderer.setSize(w, h);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.15;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        container.innerHTML = "";
        container.appendChild(renderer.domElement);

        // HDRI studio reflections
        const pmrem = new THREE.PMREMGenerator(renderer);
        let envTex: THREE.Texture | null = null;
        new RGBELoader().load(
          "/hdri/studio_small_09_1k.hdr",
          (hdr) => {
            if (disposed) {
              hdr.dispose();
              return;
            }
            envTex = pmrem.fromEquirectangular(hdr).texture;
            scene.environment = envTex;
            scene.environmentIntensity = 1.1;
            hdr.dispose();
            pmrem.dispose();
          },
          undefined,
          () => pmrem.dispose()
        );

        // Vibrant rim & studio lights
        scene.add(new THREE.HemisphereLight(0xd1fae5, 0x111827, 1.0));
        const sun = new THREE.DirectionalLight(0xfff7ed, 2.2);
        sun.position.set(4, 8, 5);
        sun.castShadow = true;
        sun.shadow.mapSize.set(1024, 1024);
        scene.add(sun);

        const rimGold = new THREE.PointLight(0xf59e0b, 3.2, 16);
        rimGold.position.set(-4, 3, -3);
        scene.add(rimGold);

        const rimTeal = new THREE.PointLight(0x10b981, 3.2, 16);
        rimTeal.position.set(4, 3, -2);
        scene.add(rimTeal);

        // Enclosed Science Lab Diorama (CC0 Poly Haven PBR textures + real Lab Stations)
        const texLoader = new THREE.TextureLoader();
        const labFloorTex = texLoader.load("/textures/lab/floor_tiles_diff_1k.jpg");
        labFloorTex.wrapS = THREE.RepeatWrapping;
        labFloorTex.wrapT = THREE.RepeatWrapping;
        labFloorTex.repeat.set(4, 3);
        labFloorTex.colorSpace = THREE.SRGBColorSpace;

        const labFloor = new THREE.Mesh(
          new THREE.PlaneGeometry(9.2, 6.8),
          new THREE.MeshStandardMaterial({ map: labFloorTex, roughness: 0.42, metalness: 0.14 })
        );
        labFloor.rotation.x = -Math.PI / 2;
        labFloor.position.set(0, 0, -0.4);
        labFloor.receiveShadow = true;
        scene.add(labFloor);

        const labWallTex = texLoader.load("/textures/lab/lab_wall_diff_1k.jpg");
        labWallTex.wrapS = THREE.RepeatWrapping;
        labWallTex.wrapT = THREE.RepeatWrapping;
        labWallTex.repeat.set(3, 1);
        labWallTex.colorSpace = THREE.SRGBColorSpace;

        const wallMat = new THREE.MeshStandardMaterial({
          color: 0xd1e2dd,
          map: labWallTex,
          roughness: 0.85,
        });
        const backWall = new THREE.Mesh(new THREE.BoxGeometry(9.2, 3.6, 0.25), wallMat);
        backWall.position.set(0, 1.8, -3.7);
        backWall.receiveShadow = true;
        scene.add(backWall);

        const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.6, 6.8), wallMat);
        leftWall.position.set(-4.5, 1.8, -0.4);
        scene.add(leftWall);

        const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.6, 6.8), wallMat);
        rightWall.position.set(4.5, 1.8, -0.4);
        scene.add(rightWall);

        const ceilLight = new THREE.Mesh(
          new THREE.BoxGeometry(4.6, 0.08, 0.55),
          new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xd1fae5, emissiveIntensity: 1.5 })
        );
        ceilLight.position.set(0, 3.45, -1.6);
        scene.add(ceilLight);

        const woodTex = texLoader.load("/textures/lab/wood_bench_diff_1k.jpg");
        woodTex.colorSpace = THREE.SRGBColorSpace;
        const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.55 });
        const trimMetal = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.35 });
        const wbTex = createWhiteboardTexture(false);
        const monTex = createMonitorTexture(false);

        // 3 Interactive Lab Object Stations (Whiteboard, Vernier Workbench, Computer Terminal)
        const clickableMeshes: THREE.Object3D[] = [];
        const stationCrystals: THREE.Mesh[] = [];

        STATION_SPECS.forEach((st) => {
          const group = new THREE.Group();
          group.position.set(st.x, 0, st.z);

          const haloRing = new THREE.Mesh(
            new THREE.TorusGeometry(0.82, 0.035, 8, 28),
            new THREE.MeshStandardMaterial({ color: st.colorHex, emissive: st.colorHex, emissiveIntensity: 1.3 })
          );
          haloRing.rotation.x = Math.PI / 2;
          haloRing.position.y = 0.025;
          group.add(haloRing);

          if (st.idx === 0) {
            // Lab Whiteboard Prop
            const board = new THREE.Mesh(
              new THREE.BoxGeometry(1.7, 1.0, 0.08),
              trimMetal
            );
            board.position.set(0, 1.35, 0);
            board.rotation.y = 0.28;
            const face = new THREE.Mesh(
              new THREE.PlaneGeometry(1.56, 0.86),
              new THREE.MeshStandardMaterial({ map: wbTex, roughness: 0.25 })
            );
            face.position.set(0, 1.35, 0.05);
            face.rotation.y = 0.28;
            [board, face].forEach((m) => {
              m.userData = { stationIdx: st.idx };
              m.castShadow = true;
              group.add(m);
              clickableMeshes.push(m);
            });
          } else if (st.idx === 1) {
            // Vernier Workbench Prop
            const deskBody = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.72, 0.85), trimMetal);
            deskBody.position.set(0, 0.36, 0);
            const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.08, 0.92), woodMat);
            deskTop.position.set(0, 0.76, 0);
            const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.06, 0.14), trimMetal);
            caliper.position.set(-0.1, 0.84, 0.12);
            [deskBody, deskTop, caliper].forEach((m) => {
              m.userData = { stationIdx: st.idx };
              m.castShadow = true;
              group.add(m);
              clickableMeshes.push(m);
            });
          } else {
            // Computer Terminal Desk Prop
            const desk = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.74, 0.82), woodMat);
            desk.position.set(0, 0.37, 0);
            desk.rotation.y = -0.28;
            const mon = new THREE.Mesh(
              new THREE.PlaneGeometry(0.84, 0.48),
              new THREE.MeshStandardMaterial({ map: monTex, emissive: 0xffffff, emissiveMap: monTex, emissiveIntensity: 0.75 })
            );
            mon.position.set(0, 1.08, 0);
            mon.rotation.y = -0.28;
            [desk, mon].forEach((m) => {
              m.userData = { stationIdx: st.idx };
              m.castShadow = true;
              group.add(m);
              clickableMeshes.push(m);
            });
          }

          const crystal = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.16, 0),
            new THREE.MeshStandardMaterial({
              color: st.colorHex,
              emissive: st.colorHex,
              emissiveIntensity: 1.4,
              roughness: 0.15,
            })
          );
          crystal.position.y = 2.05;
          crystal.userData = { stationIdx: st.idx };
          group.add(crystal);
          clickableMeshes.push(crystal);
          stationCrystals.push(crystal);

          // Floating formula card canvas sprite
          const c = document.createElement("canvas");
          c.width = 256;
          c.height = 72;
          const ctx = c.getContext("2d");
          if (ctx) {
            ctx.fillStyle = "rgba(9, 19, 17, 0.88)";
            ctx.fillRect(4, 4, 248, 64);
            ctx.strokeStyle = st.colorHex;
            ctx.lineWidth = 4;
            ctx.strokeRect(4, 4, 248, 64);
            ctx.fillStyle = "#f8fafc";
            ctx.font = "bold 28px monospace";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(st.formula, 128, 37);
          }
          const spriteMat = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true });
          const sprite = new THREE.Sprite(spriteMat);
          sprite.position.set(0, 1.75, 0);
          sprite.scale.set(1.35, 0.38, 1);
          sprite.userData = { stationIdx: st.idx };
          group.add(sprite);
          clickableMeshes.push(sprite);

          scene.add(group);
        });

        // 5 Spinning Gold Collectible Coins
        const coinMeshes: THREE.Mesh[] = [];
        for (let i = 0; i < 5; i++) {
          const ang = (i / 5) * Math.PI * 2;
          const coin = new THREE.Mesh(
            new THREE.CylinderGeometry(0.18, 0.18, 0.05, 18),
            new THREE.MeshStandardMaterial({
              color: 0xfbbf24,
              emissive: 0xd97706,
              emissiveIntensity: 0.45,
              metalness: 0.8,
              roughness: 0.2,
            })
          );
          coin.rotation.x = Math.PI / 2;
          coin.position.set(Math.cos(ang) * 1.9, 0.62, Math.sin(ang) * 1.45);
          coinMeshes.push(coin);
          scene.add(coin);
        }

        // Soft ambient particles
        const partCount = 55;
        const pGeo = new THREE.BufferGeometry();
        const pPos = new Float32Array(partCount * 3);
        for (let i = 0; i < partCount; i++) {
          pPos[i * 3] = (Math.random() - 0.5) * 9;
          pPos[i * 3 + 1] = Math.random() * 3.8 + 0.2;
          pPos[i * 3 + 2] = (Math.random() - 0.5) * 9;
        }
        pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
        const particles = new THREE.Points(
          pGeo,
          new THREE.PointsMaterial({ color: 0x34d399, size: 0.08, transparent: true, opacity: 0.7 })
        );
        scene.add(particles);

        // Friendly stylized hero rig walking around plaza center
        const heroAnchor = new THREE.Group();
        heroAnchor.position.set(0, 0, 1.3);
        scene.add(heroAnchor);

        loadMixamoCharacter(activeChar)
          .then((rig) => {
            if (disposed) return;
            rigRef.current = rig;
            rig.fadeTo("walk", 0.2);
            heroAnchor.add(rig.root);
            setSceneReady(true);
          })
          .catch(() => {
            if (!disposed) setVideoFallback(true);
          });

        // Raycaster click handler on canvas
        const raycaster = new THREE.Raycaster();
        const pointer = new THREE.Vector2();
        let downPos = { x: 0, y: 0 };

        const onPointerDown = (e: PointerEvent) => {
          orbitRef.current.dragging = true;
          orbitRef.current.lastX = e.clientX;
          orbitRef.current.lastY = e.clientY;
          downPos = { x: e.clientX, y: e.clientY };
        };
        const onPointerMove = (e: PointerEvent) => {
          if (!orbitRef.current.dragging) return;
          orbitRef.current.yaw = Math.max(
            -0.48,
            Math.min(0.48, orbitRef.current.yaw - (e.clientX - orbitRef.current.lastX) * 0.008)
          );
          orbitRef.current.pitch = Math.max(
            0.14,
            Math.min(0.42, orbitRef.current.pitch + (e.clientY - orbitRef.current.lastY) * 0.005)
          );
          orbitRef.current.lastX = e.clientX;
          orbitRef.current.lastY = e.clientY;
        };
        const onPointerUp = (e: PointerEvent) => {
          orbitRef.current.dragging = false;
          const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
          if (dist < 6 && renderer) {
            const rect = renderer.domElement.getBoundingClientRect();
            pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
            raycaster.setFromCamera(pointer, camera);
            const hits = raycaster.intersectObjects(clickableMeshes, false);
            if (hits.length > 0 && typeof hits[0].object.userData.stationIdx === "number") {
              setActiveStation(hits[0].object.userData.stationIdx);
              setSelectedOpt(null);
            }
          }
        };

        const domEl = renderer.domElement;
        domEl.addEventListener("pointerdown", onPointerDown);
        window.addEventListener("pointermove", onPointerMove);
        window.addEventListener("pointerup", onPointerUp);

        const clock = new THREE.Clock();
        const animate = () => {
          if (disposed || !renderer) return;
          frameId = requestAnimationFrame(animate);
          const dt = Math.min(clock.getDelta(), 0.05);
          const t = clock.elapsedTime;

          // Walk hero gently in a friendly figure-8/circle track
          const walkAngle = t * 0.55;
          const nx = Math.sin(walkAngle) * 1.45;
          const nz = Math.cos(walkAngle) * 0.85 + 0.6;
          const dx = nx - heroAnchor.position.x;
          const dz = nz - heroAnchor.position.z;
          heroAnchor.position.set(nx, 0, nz);
          if (Math.hypot(dx, dz) > 0.001) {
            heroAnchor.rotation.y = Math.atan2(dx, dz);
          }

          if (rigRef.current) {
            rigRef.current.mixer.update(dt);
          }

          stationCrystals.forEach((cr, idx) => {
            cr.rotation.y += dt * 1.4;
            cr.position.y = 1.05 + Math.sin(t * 2 + idx) * 0.08;
          });
          coinMeshes.forEach((cm, idx) => {
            cm.rotation.z += dt * 2.4;
            cm.position.y = 0.6 + Math.sin(t * 3 + idx * 0.9) * 0.07;
          });
          particles.rotation.y += dt * 0.05;

          const camDist = w < 460 ? 7.6 : 6.4;
          const yaw = orbitRef.current.yaw;
          const pitch = orbitRef.current.pitch;
          camera.position.set(
            Math.sin(yaw) * Math.cos(pitch) * camDist,
            Math.sin(pitch) * camDist + 0.8,
            Math.cos(yaw) * Math.cos(pitch) * camDist
          );
          camera.lookAt(0, 0.85, -0.3);

          renderer.render(scene, camera);
        };
        animate();

        const onResize = () => {
          if (!container || !renderer) return;
          const nw = container.clientWidth;
          const nh = container.clientHeight;
          if (!nw || !nh) return;
          camera.aspect = nw / nh;
          camera.updateProjectionMatrix();
          renderer.setSize(nw, nh);
        };
        window.addEventListener("resize", onResize);

        return () => {
          domEl.removeEventListener("pointerdown", onPointerDown);
          window.removeEventListener("pointermove", onPointerMove);
          window.removeEventListener("pointerup", onPointerUp);
          window.removeEventListener("resize", onResize);
          envTex?.dispose();
        };
      } catch {
        if (!disposed) setVideoFallback(true);
      }
    }, 140);

    return () => {
      disposed = true;
      clearTimeout(startTimer);
      cancelAnimationFrame(frameId);
      rigRef.current?.dispose();
      rigRef.current = null;
      if (renderer) renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [charIdx, outfitHex, videoFallback]);

  const activeTask =
    activeStation !== null
      ? EXAM_MCQS[STATION_SPECS[activeStation]?.mcqIndex % EXAM_MCQS.length] || EXAM_MCQS[0]
      : null;

  const handleSelectOption = (idx: number) => {
    if (!activeTask || activeStation === null) return;
    setSelectedOpt(idx);
    if (idx === activeTask.correctIndex) {
      if (!solvedStations.includes(activeStation)) {
        setSolvedStations((p) => [...p, activeStation]);
        setCoins((c) => c + 50);
        setXp((x) => x + 80);
        rigRef.current?.fadeTo("victory", 0.25);
        setRewardBurst(language === "bn" ? "+৫০ কয়েন · +৮০ পয়েন্ট" : "+50 Coins · +80 XP");
        setTimeout(() => {
          setRewardBurst(null);
          rigRef.current?.fadeTo("walk", 0.35);
        }, 2200);
      }
    }
  };

  return (
    <div className="relative rounded-2xl border border-primary/30 bg-[#091311]/95 shadow-[0_20px_60px_-15px_rgba(16,185,129,0.28)] overflow-hidden">
      {/* Top Game HUD Bar (XP Bar + Gold Coins + Level + Mode Toggle) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-black/40 px-4 py-2.5 text-xs">
        <div className="flex items-center gap-2.5">
          <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/40 gap-1 font-mono">
            <Zap className="h-3 w-3" />
            <span>{language === "bn" ? "লেভেল ৪" : "Level 4"}</span>
          </Badge>
          <div className="flex items-center gap-1.5">
            <div className="w-20 h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 to-amber-400 transition-all duration-500"
                style={{ width: `${Math.min(100, Math.round((xp / 400) * 100))}%` }}
              />
            </div>
            <span className="font-mono text-[11px] text-emerald-300">{language === "bn" ? `${xp} পয়েন্ট` : `${xp} XP`}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-0.5 font-mono font-bold text-amber-300">
            <Coins className="h-3.5 w-3.5 text-amber-400" />
            <span>{coins}</span>
          </div>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => setVideoFallback((v) => !v)}
            className="h-7 px-2 text-[11px] text-slate-300 hover:text-white gap-1"
            title={language === "bn" ? "৩ডি বা ভিডিও মোড" : "Switch 3D / Video Preview"}
          >
            {videoFallback ? <Box className="h-3.5 w-3.5" /> : <Video className="h-3.5 w-3.5" />}
            <span>{videoFallback ? (language === "bn" ? "৩ডি দৃশ্য" : "3D") : (language === "bn" ? "ভিডিও" : "Video")}</span>
          </Button>
        </div>
      </div>

      {/* Main 3D Plaza Viewport (or Real Gameplay Video Fallback) */}
      <div className="relative h-[380px] sm:h-[430px] w-full bg-[#091311]">
        {!sceneReady && !videoFallback && (
          <img
            src="/media/hero-poster.png"
            alt="Learnescape 3D Science Plaza Preview"
            className="absolute inset-0 h-full w-full object-cover opacity-80"
          />
        )}

        {videoFallback ? (
          <video
            autoPlay
            loop
            muted
            playsInline
            poster="/media/hero-poster.png"
            className="h-full w-full object-cover"
          >
            <source src="/media/hero-gameplay.webm" type="video/webm" />
          </video>
        ) : (
          <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
        )}

        {/* Reward Toast Overlay */}
        {rewardBurst && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.9 }}
            animate={{ opacity: 1, y: -10, scale: 1 }}
            className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 z-20 rounded-full border border-amber-400/60 bg-amber-500/90 px-4 py-1.5 text-xs font-bold text-slate-950 shadow-lg flex items-center gap-1.5"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{rewardBurst}</span>
          </motion.div>
        )}

        {/* Quick Clickable Station Pills inside Viewport */}
        {activeStation === null && (
          <div className="absolute bottom-3 inset-x-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
            <div className="flex flex-wrap gap-1.5 pointer-events-auto">
              {STATION_SPECS.map((st) => {
                const done = solvedStations.includes(st.idx);
                return (
                  <button
                    key={st.idx}
                    type="button"
                    onClick={() => {
                      setActiveStation(st.idx);
                      setSelectedOpt(null);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/75 backdrop-blur-md px-2.5 py-1 text-[11px] font-medium text-white hover:border-amber-400/70 transition-colors"
                  >
                    {done ? (
                      <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                    ) : (
                      <MousePointerClick className="h-3 w-3 text-amber-400" />
                    )}
                    <span>{language === "bn" ? st.labelBn : st.labelEn}</span>
                  </button>
                );
              })}
            </div>
            <span className="hidden sm:inline-block rounded-full bg-black/60 px-2.5 py-1 text-[10px] text-slate-300 font-mono">
              {language === "bn" ? "ড্র্যাগ করে ঘোরাও · ক্লিকে প্রশ্ন" : "Drag to orbit · Click station"}
            </span>
          </div>
        )}

        {/* Live Engine Station Overlay Task */}
        {activeTask && activeStation !== null && (
          <div className="absolute inset-x-3 bottom-3 z-30 rounded-xl border border-emerald-400/40 bg-[#0b1815]/95 backdrop-blur-lg p-4 text-xs shadow-2xl space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-0.5">
                <span className="text-[10px] font-mono text-amber-400">
                  {activeTask.sourceBookBn} · পৃ. {activeTask.pageNumber}
                </span>
                <div className="font-semibold text-white text-sm">
                  <MathText text={language === "bn" ? activeTask.promptBn : activeTask.promptEn} />
                </div>
              </div>
              <button
                type="button"
                aria-label="Close task overlay"
                onClick={() => setActiveStation(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {(language === "bn" ? activeTask.optionsBn : activeTask.optionsEn).map((opt, idx) => {
                const chosen = selectedOpt === idx;
                const isRight = idx === activeTask.correctIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectOption(idx)}
                    className={`rounded-lg border px-2.5 py-2 text-left transition-colors ${
                      selectedOpt === null
                        ? "border-white/15 bg-white/5 text-slate-200 hover:border-emerald-400/60"
                        : isRight
                        ? "border-emerald-400 bg-emerald-500/20 text-emerald-200 font-semibold"
                        : chosen
                        ? "border-rose-400 bg-rose-500/20 text-rose-200"
                        : "border-white/10 bg-white/5 text-slate-400"
                    }`}
                  >
                    <MathText text={opt} />
                  </button>
                );
              })}
            </div>

            {selectedOpt !== null && (
              <div className="text-[11px] font-medium text-emerald-300">
                {selectedOpt === activeTask.correctIndex
                  ? language === "bn"
                    ? "সঠিক উত্তর! +৫০ কয়েন ও +৮০ XP যোগ হয়েছে।"
                    : "Correct! +50 Coins & +80 XP added."
                  : language === "bn"
                  ? activeTask.hintLadderBn[0]
                  : activeTask.hintLadderEn[0]}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Character & Outfit Color Switcher */}
      <div className="border-t border-white/10 bg-black/50 px-4 py-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="font-semibold text-white">
            {language === "bn" ? activeChar.nameBn : activeChar.nameEn}{" "}
            <span className="font-normal text-slate-400">
              ({language === "bn" ? activeChar.titleBn : activeChar.titleEn})
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-slate-400 mr-1">
              {language === "bn" ? "পোশাক:" : "Outfit:"}
            </span>
            {OUTFIT_COLORS.map((col) => (
              <button
                key={col.id}
                type="button"
                aria-label={language === "bn" ? col.labelBn : col.labelEn}
                onClick={() => setOutfitHex(col.hex)}
                className={`h-4 w-4 rounded-full border transition-transform ${
                  outfitHex === col.hex ? "scale-125 border-white ring-2 ring-white/40" : "border-white/30"
                }`}
                style={{ backgroundColor: col.hex }}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {CHARACTERS_3D.map((char, idx) => (
            <button
              key={char.id}
              type="button"
              onClick={() => {
                setCharIdx(idx);
                setOutfitHex(char.accentHex);
              }}
              className={`rounded-lg border px-2.5 py-2 text-left transition-colors ${
                charIdx === idx
                  ? "border-emerald-400/70 bg-emerald-500/15"
                  : "border-white/10 bg-white/5 hover:border-white/25"
              }`}
            >
              <div className="truncate text-xs font-semibold text-white">
                {language === "bn" ? char.nameBn : char.nameEn}
              </div>
              <div className="text-[10px] text-amber-300 font-mono">
                {char.rarity} · {char.price === 0 ? "Free" : `${char.price}c`}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
