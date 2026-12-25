"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import * as THREE from "three";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import { GeneratedEscapeRoom } from "@/lib/escape-room-generator";
import { getCharacterById, CHARACTERS_3D } from "@/lib/characters";
import { loadMixamoCharacter, LoadedMixamoCharacter } from "./MixamoCharacterLoader";
import { Chamber1Recall } from "@/components/game/Chamber1Recall";
import { Chamber2Puzzle } from "@/components/game/Chamber2Puzzle";
import { Chamber4KhataVision } from "@/components/game/Chamber4KhataVision";
import { EscapeDebriefModal } from "@/components/game/EscapeDebriefModal";
import { InteractiveSimTask } from "@/components/game/InteractiveSimTask";
import { CreativeQuestionPanel } from "@/components/game/CreativeQuestionPanel";
import { getCreativeQuestionForChapter } from "@/lib/task-schemas";
import { compileLevelBlueprint } from "@/lib/level-blueprint";
import {
  loadVoiceSettings,
  saveVoiceSettings,
  speakGuideLine,
  stopVoiceSpeech,
  VoiceSettings,
} from "@/lib/voice-guide";
import {
  PRESET_QUICK_MESSAGES,
  verifyAntiCheatStationClaim,
  EscapePlayMode,
} from "@/lib/multiplayer-engine";
import {
  createOrJoinFirestoreRoom,
  updateFirestorePlayerProgress,
  pushFirestoreQuickMessage,
  subscribeToFirestoreRoom,
  RemoteMultiplayerRoom,
} from "@/lib/firebase-client";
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
  Pause,
  Play,
  Volume2,
  VolumeX,
  Compass,
} from "lucide-react";

interface ArenaGame3DProps {
  room: GeneratedEscapeRoom;
  initialArenaType?: "orbital" | "alchemy" | "labyrinth" | "citadel" | "eco_city";
  initialMultiplayer?: boolean;
  initialMode?: EscapePlayMode;
  roomCode?: string;
}

type ArenaType = "orbital" | "alchemy" | "labyrinth" | "citadel" | "eco_city";

function playGameSfx(kind: "coin" | "unlock" | "victory", muted: boolean) {
  if (typeof window === "undefined" || muted) return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = kind === "victory" ? "triangle" : "sine";
    const t = ctx.currentTime;
    if (kind === "coin") {
      osc.frequency.setValueAtTime(880, t);
      osc.frequency.exponentialRampToValueAtTime(1174, t + 0.08);
    } else if (kind === "unlock") {
      osc.frequency.setValueAtTime(523, t);
      osc.frequency.setValueAtTime(659, t + 0.08);
      osc.frequency.setValueAtTime(784, t + 0.16);
    } else {
      osc.frequency.setValueAtTime(523, t);
      osc.frequency.setValueAtTime(659, t + 0.1);
      osc.frequency.setValueAtTime(784, t + 0.2);
      osc.frequency.setValueAtTime(1046, t + 0.3);
    }
    gain.gain.setValueAtTime(0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(t + 0.48);
    setTimeout(() => ctx.close().catch(() => {}), 550);
  } catch {
    // ignore WebAudio restrictions
  }
}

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
  initialMode = "solo",
  roomCode = "924810",
}) => {
  const { language } = useLanguage();
  const { user, addReward } = useAuth();
  const [playMode] = useState<EscapePlayMode>(
    initialMode !== "solo" ? initialMode : initialMultiplayer ? "race" : "solo"
  );
  const [quickChatToast, setQuickChatToast] = useState<string | null>(null);
  const [sessionId] = useState(() => `${room.id}_${Date.now()}`);

  const equippedChar = getCharacterById(user?.equippedCharacterId);
  const rivalChar = CHARACTERS_3D.find((c) => c.id !== equippedChar.id) || CHARACTERS_3D[1] || CHARACTERS_3D[0];

  const [arenaType, setArenaType] = useState<ArenaType>(
    initialArenaType || themeToArena(room.themeSlug)
  );
  const [multiplayerOn, setMultiplayerOn] = useState<boolean>(initialMultiplayer);
  const [completedTasks, setCompletedTasks] = useState<number[]>([]);
  const [activeTaskModal, setActiveTaskModal] = useState<number | null>(null);
  const [station3SubTab, setStation3SubTab] = useState<"sim" | "cq">("sim");
  const [nearbyStation, setNearbyStation] = useState<number | null>(null);
  const [sessionCoins, setSessionCoins] = useState<number>(0);
  const [sessionXp, setSessionXp] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(room.totalTimeSeconds || 900);
  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const [isEscaped, setIsEscaped] = useState<boolean>(false);
  const [rivalProgress, setRivalProgress] = useState<number>(0);
  const [remoteRoom, setRemoteRoom] = useState<RemoteMultiplayerRoom | null>(null);
  const [firestoreConnected, setFirestoreConnected] = useState(false);
  const [bannerAlert, setBannerAlert] = useState<string | null>(null);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [qualityPreset, setQualityPreset] = useState<"high" | "low">("high");
  const [introTimeLeft, setIntroTimeLeft] = useState<number>(4);
  const [playerRadarPos, setPlayerRadarPos] = useState<{ x: number; z: number; yaw: number }>({
    x: 0,
    z: 16,
    yaw: Math.PI,
  });
  const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>(() => loadVoiceSettings());
  const [guideCaption, setGuideCaption] = useState<string | null>(null);

  const blueprint = compileLevelBlueprint(room, arenaType);
  const pausedRef = useRef<boolean>(false);
  const introLeftRef = useRef<number>(4);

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

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  // Intro 4s flyover + In-game Sathi Welcome Voice Guide
  useEffect(() => {
    const introText =
      language === "bn"
        ? `স্বাগতম! আমি সাথী। ${room.titleBn} জয় করতে সামনে থাকা ১, ২ ও ৩ নম্বর স্টেশনে গিয়ে E চাপো বা বাটনে ক্লিক করো।`
        : `Welcome! I am Sathi. Approach Stations 1, 2, and 3 and press E or tap the prompt to unlock ${room.titleEn}.`;
    setGuideCaption(introText);
    const stopSpeech = speakGuideLine(introText, language, voiceSettings);

    const timer = setInterval(() => {
      setIntroTimeLeft((prev) => {
        const next = Math.max(0, prev - 1);
        introLeftRef.current = next;
        return next;
      });
    }, 1000);
    return () => {
      clearInterval(timer);
      stopSpeech();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room.id, language]);

  const speakInGameNote = useCallback(
    (msgBn: string, msgEn: string) => {
      const text = language === "bn" ? msgBn : msgEn;
      setGuideCaption(text);
      speakGuideLine(text, language, voiceSettings);
    },
    [language, voiceSettings]
  );

  const showAlert = useCallback((msg: string) => {
    setBannerAlert(msg);
    setTimeout(() => setBannerAlert(null), 2400);
  }, []);

  // Countdown timer (respects pause)
  useEffect(() => {
    if (isEscaped || isPaused || timeLeft <= 0) return;
    const id = setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
      setElapsedTime((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [isEscaped, isPaused, timeLeft]);

  // Live Cross-Device Firestore Room Sync (multiplayer_rooms/{roomCode})
  useEffect(() => {
    if (!multiplayerOn) return;
    const handleKey = user?.username || `guest_${roomCode.slice(-3)}`;
    const modeToUse: "race" | "coop" = playMode === "coop" ? "coop" : "race";
    let unsub: (() => void) | null = null;
    let active = true;

    createOrJoinFirestoreRoom({
      roomCode,
      chapterId: room.id,
      mode: modeToUse,
      handle: handleKey,
      characterId: equippedChar.id,
    }).then((res) => {
      if (!active) return;
      if (res.connected && res.room) {
        setFirestoreConnected(true);
        setRemoteRoom(res.room);
      }
      unsub = subscribeToFirestoreRoom(roomCode, (updated) => {
        if (!active) return;
        setFirestoreConnected(true);
        setRemoteRoom(updated);
        const lastMsg = updated.messages?.[updated.messages.length - 1];
        if (lastMsg && lastMsg.sender !== handleKey && Date.now() - lastMsg.ts < 8000) {
          setQuickChatToast(`@${lastMsg.sender}: ${lastMsg.text}`);
        }
      });
    });

    return () => {
      active = false;
      if (unsub) unsub();
    };
  }, [multiplayerOn, roomCode, room.id, playMode, user?.username, equippedChar.id]);

  // Simulated AI Rival / Co-Op Teammate Task Progress (fills in when no human peers joined yet)
  useEffect(() => {
    if (!multiplayerOn || isEscaped) return;
    const id = setInterval(() => {
      setRivalProgress((prev) => Math.min(95, prev + 4));
    }, 2800);
    return () => clearInterval(id);
  }, [multiplayerOn, isEscaped]);

  // In Co-Op mode, AI Classmate teammate assists by clearing Station 2 at ~10s if not already solved
  useEffect(() => {
    if (playMode !== "coop" || isEscaped) return;
    const timer = setTimeout(() => {
      setCompletedTasks((prev) => {
        if (prev.includes(2)) return prev;
        showAlert(
          language === "bn"
            ? "এআই সহপাঠী (@sathi_ai_01) কো-অপ মিশনে স্টেশন ২ সমাধান করেছে!"
            : "AI classmate (@sathi_ai_01) cleared Station 2 in Co-Op!"
        );
        return [...prev, 2];
      });
    }, 10000);
    return () => clearTimeout(timer);
  }, [playMode, isEscaped, language, showAlert]);

  // Keyboard listener
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsPaused((p) => !p);
        return;
      }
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

    const width = container.clientWidth || 1000;
    const height = container.clientHeight || 680;

    const scene = new THREE.Scene();

    // Arena palette per 3D world theme (PBR architectural finish, no cheap flat neon grid)
    const paletteMap: Record<
      ArenaType,
      { bg: number; fog: number; tileA: string; tileB: string; wall: number; accent: number }
    > = {
      orbital: {
        bg: 0x0b131e,
        fog: 0x0f1a28,
        tileA: "#162436",
        tileB: "#1e324a",
        wall: 0x243b53,
        accent: 0x38bdf8,
      },
      alchemy: {
        bg: 0x091915,
        fog: 0x0c211c,
        tileA: "#112922",
        tileB: "#17372e",
        wall: 0x1d4036,
        accent: 0x10b981,
      },
      labyrinth: {
        bg: 0x1a140d,
        fog: 0x241b11,
        tileA: "#2b2116",
        tileB: "#3a2c1d",
        wall: 0x4b3826,
        accent: 0xf59e0b,
      },
      citadel: {
        bg: 0x16120c,
        fog: 0x1f1910,
        tileA: "#2b241a",
        tileB: "#3a3022",
        wall: 0x5c4b37,
        accent: 0xfbbf24,
      },
      eco_city: {
        bg: 0x0b1a14,
        fog: 0x10271d,
        tileA: "#163125",
        tileB: "#1d4030",
        wall: 0x265c42,
        accent: 0x34d399,
      },
    };

    const pal = paletteMap[arenaType];
    scene.background = new THREE.Color(pal.bg);
    scene.fog = new THREE.FogExp2(pal.fog, 0.018);

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 160);
    const renderer = new THREE.WebGLRenderer({ antialias: qualityPreset === "high", powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(qualityPreset === "high" ? Math.min(window.devicePixelRatio, 2) : 1);
    renderer.shadowMap.enabled = qualityPreset === "high";
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // CC0 Studio HDRI reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    let envTex: THREE.Texture | null = null;
    new RGBELoader().load(
      "/hdri/studio_small_09_1k.hdr",
      (hdr) => {
        if (cancelled) {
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

    // Balanced Studio & Sun Lighting
    scene.add(new THREE.HemisphereLight(0xf1f5f9, 0x1f2937, 0.9));
    const dirLight = new THREE.DirectionalLight(0xfffbeb, 2.0);
    dirLight.position.set(14, 24, 16);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    dirLight.shadow.camera.left = -26;
    dirLight.shadow.camera.right = 26;
    dirLight.shadow.camera.top = 26;
    dirLight.shadow.camera.bottom = -26;
    scene.add(dirLight);

    const accentPoint = new THREE.PointLight(pal.accent, 5, 45);
    accentPoint.position.set(0, 8, -4);
    scene.add(accentPoint);

    // Procedural Tiled PBR Floor Texture (Clean architectural slabs instead of flat neon wire)
    const tileCanvas = document.createElement("canvas");
    tileCanvas.width = 256;
    tileCanvas.height = 256;
    const ctx2d = tileCanvas.getContext("2d");
    if (ctx2d) {
      ctx2d.fillStyle = pal.tileA;
      ctx2d.fillRect(0, 0, 256, 256);
      ctx2d.fillStyle = pal.tileB;
      ctx2d.fillRect(4, 4, 120, 120);
      ctx2d.fillRect(132, 132, 120, 120);
      ctx2d.strokeStyle = "rgba(255,255,255,0.08)";
      ctx2d.lineWidth = 2;
      ctx2d.strokeRect(2, 2, 252, 252);
    }
    const floorTex = new THREE.CanvasTexture(tileCanvas);
    floorTex.wrapS = THREE.RepeatWrapping;
    floorTex.wrapT = THREE.RepeatWrapping;
    floorTex.repeat.set(14, 14);
    floorTex.colorSpace = THREE.SRGBColorSpace;

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(54, 54),
      new THREE.MeshStandardMaterial({
        map: floorTex,
        roughness: 0.62,
        metalness: 0.18,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Arena Architectural Perimeter Walls
    const railMat = new THREE.MeshStandardMaterial({
      color: pal.wall,
      roughness: 0.5,
      metalness: 0.35,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: pal.accent,
      emissive: pal.accent,
      emissiveIntensity: 0.9,
    });
    const wallPositions: [number, number, number, number][] = [
      [0, -24, 48, 0.8],
      [0, 24, 48, 0.8],
      [-24, 0, 0.8, 48],
      [24, 0, 0.8, 48],
    ];
    wallPositions.forEach(([x, z, w, d]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 2.2, d), railMat);
      m.position.set(x, 1.1, z);
      m.receiveShadow = true;
      m.castShadow = true;
      scene.add(m);
      const topTrim = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, d), trimMat);
      topTrim.position.set(x, 2.26, z);
      scene.add(topTrim);
    });

    // Mode-specific 3D Scenery & Obstacles
    const colliders: { x: number; z: number; rx: number; rz: number }[] = [];
    const envMat = new THREE.MeshStandardMaterial({
      color: pal.wall,
      roughness: 0.45,
      metalness: 0.4,
    });
    const envGlowMat = new THREE.MeshStandardMaterial({
      color: pal.accent,
      emissive: pal.accent,
      emissiveIntensity: 1.0,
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

      // Modular World-Specific Hero Landmarks (Bio Solar Trees for Eco City, Arches for Library/Science)
      if (arenaType === "eco_city") {
        const treeCoords: [number, number][] = [
          [-18, 14],
          [18, 14],
          [-18, -16],
          [18, -16],
        ];
        const canopyMat = new THREE.MeshStandardMaterial({
          color: 0x10b981,
          roughness: 0.45,
          metalness: 0.1,
        });
        treeCoords.forEach(([tx, tz]) => {
          const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.45, 3.2, 8), envMat);
          trunk.position.set(tx, 1.6, tz);
          scene.add(trunk);
          const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.85, 0), canopyMat);
          crown.position.set(tx, 3.9, tz);
          scene.add(crown);
        });
      }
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
    const coinGeo = new THREE.OctahedronGeometry(0.42, 0);
    coinCoords.forEach(([x, z]) => {
      const mesh = new THREE.Mesh(coinGeo, coinMat);
      mesh.scale.set(0.85, 1.25, 0.85);
      mesh.position.set(x, 1.05, z);
      mesh.castShadow = true;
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

      // Coin Pickups (spinning 3D energy gems)
      coins.forEach((c) => {
        if (c.collected) return;
        c.mesh.rotation.y += 0.04;
        c.mesh.position.y = 1.05 + Math.sin(elapsed * 3 + c.x) * 0.16;
        if (Math.hypot(px - c.x, pz - c.z) < 1.35) {
          c.collected = true;
          c.mesh.visible = false;
          setSessionCoins((prev) => prev + 15);
          addReward(10, 15);
          playGameSfx("coin", voiceSettings.muted);
          showAlert(language === "bn" ? "+১৫ কয়েন অর্জিত!" : "+15 GOLD COINS");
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

      // Radar HUD throttle (~6Hz to keep React zero-overhead on mid-range Android)
      if (Math.floor(elapsed * 6) !== Math.floor((elapsed - dt) * 6)) {
        setPlayerRadarPos({ x: px, z: pz, yaw: rotY });
      }

      // Pause freezes motion cleanly
      if (pausedRef.current) {
        renderer.render(scene, camera);
        return;
      }

      // Cinematic 4-sec Intro Camera Sweep from Vault down to Player
      const yaw = cameraYawRef.current;
      if (introLeftRef.current > 0) {
        const angle = elapsed * 0.45;
        camera.position.lerp(
          new THREE.Vector3(Math.sin(angle) * 14, 9.5, Math.cos(angle) * 14 - 4),
          0.08
        );
        camera.lookAt(0, 1.4, -4);
      } else {
        const camDist = 4.65;
        const camTargetX = px + Math.sin(yaw) * camDist;
        const camTargetZ = pz + Math.cos(yaw) * camDist;
        camera.position.lerp(new THREE.Vector3(camTargetX, py + 2.25, camTargetZ), 0.15);
        camera.lookAt(px, py + 1.25, pz);
      }

      stars.rotation.y += 0.0005;
      renderer.render(scene, camera);
    };

    animate();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 500;
      if (h <= 0 || w <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);
    const resizeObserver =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(onResize) : null;
    if (resizeObserver) resizeObserver.observe(container);

    return () => {
      cancelled = true;
      window.removeEventListener("resize", onResize);
      if (resizeObserver) resizeObserver.disconnect();
      cancelAnimationFrame(frameId);
      if (playerMixamo) playerMixamo.dispose();
      if (rivalMixamo) rivalMixamo.dispose();
      if (envTex) envTex.dispose();
      floorTex.dispose();
      if (bc) bc.close();
      renderer.dispose();
    };
    }, [arenaType, multiplayerOn, equippedChar, rivalChar, roomCode, user?.username, addReward, language, showAlert, qualityPreset, voiceSettings.muted]);

  const handleTaskComplete = (taskNum: number) => {
    if (!completedTasks.includes(taskNum)) {
      const guard = verifyAntiCheatStationClaim(sessionId, taskNum, elapsedTime);
      if (!guard.allowed) {
        showAlert(guard.reasonBn || "Validation notice");
        setActiveTaskModal(null);
        return;
      }
      const next = [...completedTasks, taskNum];
      setCompletedTasks(next);

      if (multiplayerOn) {
        const myHandle = user?.username || `guest_${roomCode.slice(-3)}`;
        updateFirestorePlayerProgress({
          roomCode,
          handle: myHandle,
          characterId: equippedChar.id,
          progressPct: Math.round((next.length / 4) * 100),
          stationsCleared: next,
          escaped: taskNum >= 4,
        });
      }

      if (taskNum < 4) {
        setSessionCoins((prev) => prev + 50);
        setSessionXp((prev) => prev + 80);
        addReward(80, 50);
        playGameSfx("unlock", voiceSettings.muted);
        speakInGameNote(
          `দারুণ! স্টেশন ${taskNum} সমাধান হয়েছে। ${blueprint.sourceCitationBn} থেকে +৫০ কয়েন পেয়েছ।`,
          `Great job! Station ${taskNum} cleared from ${blueprint.sourceCitationEn}. +50 Coins.`
        );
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
        playGameSfx("victory", voiceSettings.muted);
        speakInGameNote(
          `অভিনন্দন! তুমি পুরো ${room.titleBn} অধ্যায় সফলভাবে এস্কেপ করেছো!`,
          `Congratulations! You mastered and escaped ${room.titleEn}!`
        );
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
    <div className="h-full min-h-0 w-full overflow-hidden bg-background text-foreground flex flex-col">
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
                <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-primary/20 border border-primary/40 text-primary">
                  {language === "bn" ? "৩ডি এস্কেপ" : "3D ESCAPE"}
                </span>
                <span className="text-xs text-muted-foreground">
                  {language === "bn" ? equippedChar.nameBn : equippedChar.nameEn}
                </span>
              </div>
              <h1 className="text-sm sm:text-base font-extrabold text-white truncate max-w-[260px] sm:max-w-md">
                {language === "bn" ? room.titleBn : room.titleEn}
              </h1>
            </div>
          </div>

          {/* World Mode Switcher (3 Distinct Worlds) */}
          <div className="hidden xl:flex items-center gap-1.5 bg-white/5 p-1 rounded-xl border border-white/10">
            {(["orbital", "citadel", "eco_city"] as ArenaType[]).map((mode) => {
              const labelBn: Record<ArenaType, string> = {
                orbital: "বিজ্ঞান গবেষণাগার",
                alchemy: "রসায়ন ল্যাব",
                labyrinth: "গোলকধাঁধা",
                citadel: "প্রাচীন গ্রন্থাগার",
                eco_city: "সবুজ বায়ো শহর",
              };
              const labelEn: Record<ArenaType, string> = {
                orbital: "Science Complex",
                alchemy: "Reaction Bay",
                labyrinth: "Labyrinth",
                citadel: "Ancient Library",
                eco_city: "Eco City",
              };
              return (
                <button
                  key={mode}
                  onClick={() => setArenaType(mode)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                    arenaType === mode
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  {language === "bn" ? labelBn[mode] : labelEn[mode]}
                </button>
              );
            })}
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
                {multiplayerOn
                  ? language === "bn"
                    ? "এআই সহপাঠী: চালু"
                    : "AI Classmate ON"
                  : language === "bn"
                  ? "একক / সহপাঠী রেস"
                  : "Solo / AI Classmate Race"}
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

            {/* Pause / Settings Button */}
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={language === "bn" ? "বিরতি ও সেটিংস" : "Pause & Settings"}
              className="p-2 rounded-xl bg-white/5 border border-white/15 text-white hover:bg-white/10"
            >
              {isPaused ? <Play className="w-4 h-4 text-primary" /> : <Pause className="w-4 h-4" />}
            </button>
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
                    showAlert(
                      language === "bn"
                        ? "প্রথমে ১, ২ ও ৩ নম্বর স্টেশন সমাধান করো!"
                        : "Clear Stations 1, 2 & 3 first!"
                    );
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
                      {language === "bn"
                        ? num === 4
                          ? "ধাপ ০৪: ভল্ট"
                          : `ধাপ ০${num}`
                        : num === 4
                        ? "Task 04: Vault"
                        : `Task 0${num}`}
                    </div>
                    <div className="text-[11px] font-semibold truncate">
                      {language === "bn"
                        ? num === 1
                          ? "প্রাথমিক প্রশ্ন"
                          : num === 2
                          ? "সূত্রের ধাঁধা"
                          : num === 3
                          ? "প্রয়োগ মিশন"
                          : "খাতা যাচাই"
                        : num === 1
                        ? "Recall Node"
                        : num === 2
                        ? "Formula Lock"
                        : num === 3
                        ? "Lab Sim"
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

        {/* Live Multiplayer Race / Co-Op Bar + Safe Preset Quick-Chat */}
        {multiplayerOn && (
          <div className="max-w-7xl w-full mx-auto px-4 pb-2 z-20 space-y-2">
            <div className="p-2.5 rounded-xl bg-[#0B0816]/90 border border-cyan-500/30 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              <div className="space-y-1">
                <div className="flex justify-between font-mono text-[11px]">
                  <span className="text-cyan-300 font-bold">
                    @{user?.username || `guest_${roomCode.slice(-3)}`} ({playMode === "coop" ? (language === "bn" ? "কো-অপ" : "Co-Op") : (language === "bn" ? "রেস" : "Race")} · Room {roomCode})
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

              {Object.values(remoteRoom?.players || {})
                .filter((p) => p.handle !== (user?.username || `guest_${roomCode.slice(-3)}`))
                .map((peer) => (
                  <div key={peer.handle} className="space-y-1" data-testid={`remote-peer-${peer.handle}`}>
                    <div className="flex justify-between font-mono text-[11px]">
                      <span className="text-emerald-300 font-bold">
                        @{peer.handle} (Live Peer)
                      </span>
                      <span className="text-white font-bold">{peer.progressPct}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-emerald-400 transition-all"
                        style={{ width: `${peer.progressPct}%` }}
                      />
                    </div>
                  </div>
                ))}

              {Object.values(remoteRoom?.players || {}).filter(
                (p) => p.handle !== (user?.username || `guest_${roomCode.slice(-3)}`)
              ).length === 0 && (
                <div className="space-y-1">
                  <div className="flex justify-between font-mono text-[11px]">
                    <span className="text-rose-300 font-bold">
                      {language === "bn" ? "এআই সহপাঠী" : "AI Classmate"} (@sathi_ai_01) -{" "}
                      {language === "bn" ? rivalChar.nameBn : rivalChar.nameEn}
                    </span>
                    <span className="text-white font-bold">{playMode === "coop" ? playerProgressPct : rivalProgress}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-rose-500 to-amber-500 transition-all"
                      style={{ width: `${playMode === "coop" ? playerProgressPct : rivalProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Safe Preset Quick-Chat & Emote Strip (Synced to Firestore) */}
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              {firestoreConnected && (
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono text-[10px]">
                  Firestore Live Sync
                </span>
              )}
              {PRESET_QUICK_MESSAGES.map((qm) => (
                <button
                  key={qm.id}
                  type="button"
                  onClick={() => {
                    const txt = language === "bn" ? qm.textBn : qm.textEn;
                    const sender = user?.username || `guest_${roomCode.slice(-3)}`;
                    setQuickChatToast(`@${sender}: ${txt}`);
                    pushFirestoreQuickMessage({ roomCode, sender, text: txt });
                    setTimeout(() => setQuickChatToast(null), 2600);
                  }}
                  className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-primary/25 border border-white/15 text-slate-200 transition-colors"
                >
                  {language === "bn" ? qm.textBn : qm.textEn}
                </button>
              ))}
              {quickChatToast && (
                <span className="ml-auto px-3 py-1 rounded-full bg-primary text-primary-foreground font-semibold">
                  {quickChatToast}
                </span>
              )}
            </div>
          </div>
        )}

        {/* 3D WebGL Full-Viewport Canvas Container */}
        <div className="relative flex-1 min-h-0 mx-2 sm:mx-4 mb-3 rounded-2xl overflow-hidden border border-border bg-card shadow-elevated">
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
            className="w-full h-full cursor-grab active:cursor-grabbing"
          />

          {/* Top Floating Banner Alert */}
          {bannerAlert && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 px-5 py-2 rounded-full bg-background/90 border border-primary/50 text-primary text-xs font-semibold shadow-elevated backdrop-blur-md">
              {bannerAlert}
            </div>
          )}

          {/* Controls Helper Top-Left (Bangla-first) */}
          <div className="absolute top-3 left-3 z-20 px-3 py-2 rounded-xl bg-black/65 backdrop-blur-md border border-white/15 text-[11px] text-slate-200 space-y-0.5 pointer-events-none">
            <div className="flex items-center gap-1.5 text-primary font-bold">
              <Gamepad2 className="w-3.5 h-3.5" />
              <span>{language === "bn" ? "কন্ট্রোল" : "CONTROLS"}</span>
            </div>
            <div>{language === "bn" ? "WASD / তীর: চলাচল" : "WASD / Arrows: Move"}</div>
            <div>{language === "bn" ? "SPACE: লাফ দিন" : "SPACE: Jump Lasers"}</div>
            <div>{language === "bn" ? "টেনে ক্যামেরা ঘোরান" : "Drag: Orbit Camera"}</div>
          </div>

          {/* Mini-Map Radar & Objective Compass Bearing (Top-Right) */}
          <div className="absolute top-3 right-3 z-20 flex flex-col items-end gap-2">
            <div className="w-24 h-24 rounded-xl bg-black/75 border border-primary/40 relative overflow-hidden backdrop-blur-md">
              {/* Station dots mapped from [-24..24] -> [0..96px] */}
              {[
                { num: 1, x: -11, z: 5 },
                { num: 2, x: 11, z: 5 },
                { num: 3, x: 0, z: -10 },
                { num: 4, x: 0, z: -19 },
              ].map((st) => {
                const done = completedTasks.includes(st.num);
                return (
                  <div
                    key={st.num}
                    className={`absolute w-2.5 h-2.5 rounded-full -translate-x-1/2 -translate-y-1/2 ${
                      done ? "bg-emerald-400" : st.num === 4 ? "bg-amber-400" : "bg-cyan-400"
                    }`}
                    style={{ left: `${((st.x + 24) / 48) * 100}%`, top: `${((st.z + 24) / 48) * 100}%` }}
                  />
                );
              })}
              {/* Live Player Dot */}
              <div
                className="absolute w-3 h-3 rounded-full bg-white border-2 border-primary -translate-x-1/2 -translate-y-1/2 shadow"
                style={{
                  left: `${Math.min(94, Math.max(6, ((playerRadarPos.x + 24) / 48) * 100))}%`,
                  top: `${Math.min(94, Math.max(6, ((playerRadarPos.z + 24) / 48) * 100))}%`,
                }}
              />
              <span className="absolute bottom-1 right-1.5 text-[9px] font-mono text-primary/80">
                RADAR
              </span>
            </div>

            {/* Nearest Unsolved Objective Compass Indicator */}
            {(() => {
              const stationTargets = [
                { num: 1, x: -11, z: 5 },
                { num: 2, x: 11, z: 5 },
                { num: 3, x: 0, z: -10 },
                { num: 4, x: 0, z: -19 },
              ];
              const nextSt = stationTargets.find((s) => !completedTasks.includes(s.num));
              if (!nextSt) return null;
              const dist = Math.round(Math.hypot(nextSt.x - playerRadarPos.x, nextSt.z - playerRadarPos.z));
              return (
                <div className="px-2.5 py-1 rounded-lg bg-black/75 border border-white/15 text-[11px] text-white flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-primary" />
                  <span>
                    {language === "bn" ? `লক্ষ্য: স্টেশন ${nextSt.num} (${dist} মি.)` : `Next: St.${nextSt.num} (${dist}m)`}
                  </span>
                </div>
              );
            })()}
          </div>

          {/* Cinematic 4s Intro Skip Pill + In-Game Sathi Bangla Voice Caption Bar */}
          {introTimeLeft > 0 ? (
            <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 px-4 py-2 rounded-full bg-black/80 border border-primary/40 text-xs text-white backdrop-blur-md">
              <span>{language === "bn" ? `জগৎ পরিচিতি (${introTimeLeft}সে.)...` : `Level Intro (${introTimeLeft}s)...`}</span>
              <button
                type="button"
                onClick={() => {
                  introLeftRef.current = 0;
                  setIntroTimeLeft(0);
                }}
                className="px-2.5 py-0.5 rounded-full bg-primary text-primary-foreground font-semibold"
              >
                {language === "bn" ? "স্কিপ" : "Skip"}
              </button>
            </div>
          ) : (
            guideCaption && (
              <div className="hidden sm:flex absolute bottom-4 left-1/2 -translate-x-1/2 z-20 max-w-xl items-center gap-3 px-4 py-2 rounded-2xl bg-black/75 border border-primary/35 text-xs text-slate-100 backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => {
                    const next = { ...voiceSettings, muted: !voiceSettings.muted };
                    setVoiceSettings(next);
                    saveVoiceSettings(next);
                    if (next.muted) stopVoiceSpeech();
                  }}
                  aria-label="Toggle voice guide mute"
                  className="text-primary shrink-0"
                >
                  {voiceSettings.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <span className="line-clamp-2">
                  <strong className="text-primary mr-1">{language === "bn" ? "সাথী:" : "Sathi:"}</strong>
                  {guideCaption}
                </span>
                <button
                  type="button"
                  onClick={() => setGuideCaption(null)}
                  className="text-slate-400 hover:text-white shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )
          )}

          {/* Interactive Prompt When Standing Near Terminal */}
          {nearbyStation !== null && !completedTasks.includes(nearbyStation) && (
            <div className="absolute bottom-24 sm:bottom-8 left-1/2 -translate-x-1/2 z-30">
              <button
                onClick={handleOpenNearby}
                className="px-6 py-3 rounded-2xl bg-primary text-primary-foreground font-bold text-sm shadow-elevated hover:scale-105 transition-transform flex items-center gap-2"
              >
                <Terminal className="w-4 h-4" />
                <span>
                  {nearbyStation === 4
                    ? language === "bn"
                      ? "[E] ভল্ট দরজা খুলুন"
                      : "[E] OPEN VAULT PORTAL"
                    : language === "bn"
                    ? `[E] স্টেশন ${nearbyStation} এর প্রশ্ন দেখুন`
                    : `[E] OPEN STATION ${nearbyStation}`}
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
              className="px-4 py-3 rounded-2xl bg-black/75 border border-primary/50 text-primary text-xs font-bold active:bg-primary active:text-primary-foreground"
            >
              {language === "bn" ? "লাফ" : "JUMP"}
            </button>
          </div>
        </div>
      </div>

      {/* Pause & Graphics Quality Settings Overlay */}
      {isPaused && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-primary/40 bg-card p-6 space-y-4 text-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-foreground">
                {language === "bn" ? "গেম বিরতি ও সেটিংস" : "Paused & Settings"}
              </h2>
              <button type="button" onClick={() => setIsPaused(false)} className="text-muted-foreground hover:text-foreground">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between rounded-xl border border-border p-3">
                <span>{language === "bn" ? "গ্রাফিক্স মান" : "Graphics Quality"}</span>
                <div className="flex gap-1.5">
                  {(["high", "low"] as const).map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setQualityPreset(q)}
                      className={`px-2.5 py-1 rounded-lg font-semibold ${
                        qualityPreset === q ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {q === "high" ? (language === "bn" ? "উচ্চ (HD)" : "High") : (language === "bn" ? "হালকা (৩০fps)" : "Smooth 30fps")}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-border p-3">
                <span>{language === "bn" ? "সাথী ভয়েস ও শব্দ" : "Voice Guide & SFX"}</span>
                <button
                  type="button"
                  onClick={() => {
                    const next = { ...voiceSettings, muted: !voiceSettings.muted };
                    setVoiceSettings(next);
                    saveVoiceSettings(next);
                    if (next.muted) stopVoiceSpeech();
                  }}
                  className="px-3 py-1 rounded-lg border border-border font-semibold"
                >
                  {voiceSettings.muted ? (language === "bn" ? "বন্ধ" : "Muted") : (language === "bn" ? "চালু" : "Active")}
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsPaused(false)}
              className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold"
            >
              {language === "bn" ? "খেলা চালিয়ে যাও" : "Resume Game"}
            </button>
          </div>
        </div>
      )}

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
                  ? language === "bn"
                    ? "ভল্ট পুরস্কার: +২৫০ কয়েন ও এস্কেপ জয়"
                    : "Vault Reward: +250 Coins & Escape Victory"
                  : language === "bn"
                  ? `স্টেশন ০${activeTaskModal} পুরস্কার: +৫০ কয়েন`
                  : `Station 0${activeTaskModal} Reward: +50 Coins`}
              </span>
            </div>

            {activeTaskModal === 1 && (
              <Chamber1Recall
                chapterId={room.id}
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
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2 border-b border-border/60 pb-3">
                  <button
                    type="button"
                    onClick={() => setStation3SubTab("sim")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      station3SubTab === "sim"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted/40 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {language === "bn" ? "১. ৩ডি ল্যাব সিমুলেশন" : "1. 3D Lab Simulation"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStation3SubTab("cq")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      station3SubTab === "cq"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted/40 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {language === "bn" ? "২. সৃজনশীল প্রশ্ন (ক, খ, গ, ঘ)" : "2. Creative Question (CQ a-d)"}
                  </button>
                </div>

                {station3SubTab === "sim" ? (
                  <InteractiveSimTask
                    chapterId={room.id}
                    onComplete={() => handleTaskComplete(3)}
                  />
                ) : (
                  <CreativeQuestionPanel
                    task={getCreativeQuestionForChapter(room.id)}
                    onComplete={() => handleTaskComplete(3)}
                  />
                )}
              </div>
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
