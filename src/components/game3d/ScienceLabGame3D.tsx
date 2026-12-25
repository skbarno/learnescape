"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { useLanguage } from "@/lib/language-context";
import { useAuth } from "@/lib/auth-context";
import { GeneratedEscapeRoom } from "@/lib/escape-room-generator";
import { getCharacterById, CHARACTERS_3D } from "@/lib/characters";
import { buildLabKitForChapter } from "@/lib/lab-kit-schema";
import { buildScienceLabWorld, BuiltScienceLabWorld } from "./ScienceLabWorld";
import { loadMixamoCharacter, LoadedMixamoCharacter } from "./MixamoCharacterLoader";
import { Chamber1Recall } from "@/components/game/Chamber1Recall";
import { Chamber4KhataVision } from "@/components/game/Chamber4KhataVision";
import { InteractiveSimTask } from "@/components/game/InteractiveSimTask";
import { CreativeQuestionPanel } from "@/components/game/CreativeQuestionPanel";
import { CustomStationTaskPanel } from "@/components/game/CustomStationTaskPanel";
import { EscapeDebriefModal } from "@/components/game/EscapeDebriefModal";
import {
  ExitDoorChallengeTask,
  ScrewGaugeZeroErrorTask,
  WhiteboardSiMatchTask,
} from "@/components/game/LabTaskPanels";
import { getCreativeQuestionForChapter } from "@/lib/task-schemas";
import { loadLearnerMemory, saveLearnerMemory } from "@/lib/learner-memory";
import { recordPilotEvent } from "@/lib/pilot-evidence";
import {
  loadVoiceSettings,
  saveVoiceSettings,
  speakGuideLine,
  stopVoiceSpeech,
  VOICE_STATUS_EVENT,
  VoiceSettings,
  VoiceStatusDetail,
} from "@/lib/voice-guide";
import {
  EscapePlayMode,
  PRESET_QUICK_MESSAGES,
  verifyAntiCheatStationClaim,
} from "@/lib/multiplayer-engine";
import {
  createOrJoinFirestoreRoom,
  pushFirestoreQuickMessage,
  RemoteMultiplayerRoom,
  subscribeToFirestoreRoom,
  updateFirestorePlayerProgress,
} from "@/lib/firebase-client";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  Clock,
  Coins,
  HelpCircle,
  KeyRound,
  Lock,
  Pause,
  Play,
  Sparkles,
  Terminal,
  Users,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";

interface ScienceLabGame3DProps {
  room: GeneratedEscapeRoom;
  initialMultiplayer?: boolean;
  initialMode?: EscapePlayMode;
  roomCode?: string;
}

function playLabSfx(kind: "unlock" | "wrong" | "hint" | "victory", muted: boolean) {
  if (typeof window === "undefined" || muted) return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const t = ctx.currentTime;

    if (kind === "wrong") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(190, t);
      osc.frequency.linearRampToValueAtTime(135, t + 0.24);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    } else if (kind === "hint") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(660, t);
      osc.frequency.exponentialRampToValueAtTime(880, t + 0.12);
      gain.gain.setValueAtTime(0.06, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
    } else if (kind === "unlock") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(523, t);
      osc.frequency.setValueAtTime(659, t + 0.08);
      osc.frequency.setValueAtTime(784, t + 0.16);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
    } else {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(523, t);
      osc.frequency.setValueAtTime(659, t + 0.1);
      osc.frequency.setValueAtTime(784, t + 0.2);
      osc.frequency.setValueAtTime(1046, t + 0.3);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
    }

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(t + 0.58);
    setTimeout(() => ctx.close().catch(() => {}), 650);
  } catch {
    // ignore WebAudio restrictions
  }
}

function toBnDigits(n: number): string {
  return String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)] || d);
}

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

export const ScienceLabGame3D: React.FC<ScienceLabGame3DProps> = ({
  room,
  initialMultiplayer = false,
  initialMode = "solo",
  roomCode = "924810",
}) => {
  const { language } = useLanguage();
  const { user, addReward } = useAuth();
  const labKit = useMemo(
    () => buildLabKitForChapter(room.id, room.titleBn, room.titleEn, room),
    [room]
  );
  const exitStationNum = useMemo(() => {
    const exitSt = labKit.interactables.find((s) => s.kind === "exit_door_final");
    return exitSt?.stationNumber ?? labKit.interactables[labKit.interactables.length - 1]?.stationNumber ?? 7;
  }, [labKit.interactables]);
  const preStationNums = useMemo(
    () => labKit.interactables.filter((s) => s.stationNumber !== exitStationNum).map((s) => s.stationNumber),
    [labKit.interactables, exitStationNum]
  );

  const equippedChar = getCharacterById(user?.equippedCharacterId);
  const rivalChar =
    CHARACTERS_3D.find((c) => c.id !== equippedChar.id) || CHARACTERS_3D[1] || CHARACTERS_3D[0];

  const [playMode] = useState<EscapePlayMode>(
    initialMode !== "solo" ? initialMode : initialMultiplayer ? "race" : "solo"
  );
  const [multiplayerOn, setMultiplayerOn] = useState<boolean>(initialMultiplayer);
  const [completedStations, setCompletedStations] = useState<number[]>([]);
  const [activeStationNum, setActiveStationNum] = useState<number | null>(null);
  const [nearbyStationNum, setNearbyStationNum] = useState<number | null>(null);
  const [objectivesExpanded, setObjectivesExpanded] = useState<boolean>(false);

  const [sessionCoins, setSessionCoins] = useState<number>(0);
  const [sessionXp, setSessionXp] = useState<number>(0);
  const [wrongAttempts, setWrongAttempts] = useState<number>(0);
  const [hintsUsed, setHintsUsed] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(labKit.timerSeconds);
  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const [isEscapedAnim, setIsEscapedAnim] = useState<boolean>(false);
  const [showDebrief, setShowDebrief] = useState<boolean>(false);
  const [postScorePct, setPostScorePct] = useState<number>(92);

  const [rivalSolvedCount, setRivalSolvedCount] = useState<number>(0);
  const [remoteRoom, setRemoteRoom] = useState<RemoteMultiplayerRoom | null>(null);
  const [firestoreConnected, setFirestoreConnected] = useState(false);
  const [quickChatToast, setQuickChatToast] = useState<string | null>(null);

  const [bannerAlert, setBannerAlert] = useState<string | null>(null);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [qualityPreset, setQualityPreset] = useState<"high" | "low">("high");
  const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>(() => loadVoiceSettings());
  const [voiceBlocked, setVoiceBlocked] = useState(false);

  useEffect(() => {
    const onVoiceStatus = (e: Event) => {
      const detail = (e as CustomEvent<VoiceStatusDetail>).detail;
      if (!detail) return;
      if (detail.status === "autoplay_blocked") setVoiceBlocked(true);
      else if (detail.status === "speaking" || detail.status === "ended") setVoiceBlocked(false);
    };
    window.addEventListener(VOICE_STATUS_EVENT, onVoiceStatus);
    return () => window.removeEventListener(VOICE_STATUS_EVENT, onVoiceStatus);
  }, []);
  const [guideCaption, setGuideCaption] = useState<string | null>(null);
  const [radarPos, setRadarPos] = useState<{ x: number; z: number }>({
    x: labKit.spawnPosition[0],
    z: labKit.spawnPosition[2],
  });
  const [guidedSecondsLeft, setGuidedSecondsLeft] = useState<number>(60);
  const [sessionId] = useState(() => `lab_${room.id}_${Date.now()}`);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<BuiltScienceLabWorld | null>(null);
  const keysRef = useRef<Record<string, boolean>>({});
  const completedRef = useRef<number[]>([]);
  const activeStationRef = useRef<number | null>(null);
  const escapeAnimRef = useRef<boolean>(false);
  const pausedRef = useRef<boolean>(false);
  const cameraYawRef = useRef<number>(0);
  const dragStartRef = useRef<{ x: number; y: number; moved: boolean }>({ x: 0, y: 0, moved: false });

  useEffect(() => {
    recordPilotEvent({
      eventType: "lesson_started",
      handleOrId: user?.username || sessionId,
      isSynthetic: user?.id === "tanvir-09-uuid",
      topicId: room.id,
      sessionCode: sessionId,
    });
  }, [room.id, sessionId, user?.id, user?.username]);

  useEffect(() => {
    completedRef.current = completedStations;
    if (worldRef.current) {
      worldRef.current.stations.forEach((st) => {
        st.setSolved(completedStations.includes(st.stationNumber));
      });
      const digits = preStationNums.map((n) => {
        const st = labKit.interactables.find((s) => s.stationNumber === n);
        return st && completedStations.includes(n) ? st.doorCodeDigit : null;
      });
      worldRef.current.updateDoorCodeBanner(digits);
    }
  }, [completedStations, labKit.interactables, preStationNums]);

  useEffect(() => {
    activeStationRef.current = activeStationNum;
  }, [activeStationNum]);

  useEffect(() => {
    escapeAnimRef.current = isEscapedAnim;
  }, [isEscapedAnim]);

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  // 60-Second Guided Start + Sathi Bangla Intro Story
  useEffect(() => {
    const storyLine = language === "bn" ? labKit.storyIntroBn : labKit.storyIntroEn;
    setGuideCaption(storyLine);
    const stopSpeech = speakGuideLine(storyLine, language, voiceSettings);

    const gTimer = setInterval(() => {
      setGuidedSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => {
      clearInterval(gTimer);
      stopSpeech();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room.id, language]);

  const showAlert = useCallback((msg: string) => {
    setBannerAlert(msg);
    setTimeout(() => setBannerAlert(null), 3200);
  }, []);

  const speakSathi = useCallback(
    (msgBn: string, msgEn: string) => {
      const txt = language === "bn" ? msgBn : msgEn;
      setGuideCaption(txt);
      speakGuideLine(txt, language, voiceSettings);
    },
    [language, voiceSettings]
  );

  // Countdown timer
  useEffect(() => {
    if (showDebrief || isEscapedAnim || isPaused || timeLeft <= 0) return;
    const id = setInterval(() => {
      setTimeLeft((t) => Math.max(0, t - 1));
      setElapsedTime((e) => e + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [showDebrief, isEscapedAnim, isPaused, timeLeft]);

  // Live Cross-Device Firestore Room Sync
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

  // Simulated AI Classmate pacing in Race/Co-Op if no remote human peer yet
  useEffect(() => {
    if (!multiplayerOn || showDebrief || isEscapedAnim) return;
    const id = setInterval(() => {
      setRivalSolvedCount((c) => Math.min(6, c + 1));
    }, 14000);
    return () => clearInterval(id);
  }, [multiplayerOn, showDebrief, isEscapedAnim]);

  // Co-Op split-lab helper: AI Classmate solves Station 3 (Screw Gauge) after 18s
  useEffect(() => {
    if (playMode !== "coop" || showDebrief || isEscapedAnim) return;
    const timer = setTimeout(() => {
      setCompletedStations((prev) => {
        if (prev.includes(3)) return prev;
        showAlert(
          language === "bn"
            ? "এআই সহপাঠী (@sathi_ai_01) কো-অপে স্ক্রু গজ স্টেশন (৩) সমাধান করেছে!"
            : "AI Classmate (@sathi_ai_01) cleared Station 3 (Screw Gauge) in Co-Op!"
        );
        return [...prev, 3];
      });
    }, 18000);
    return () => clearTimeout(timer);
  }, [playMode, showDebrief, isEscapedAnim, language, showAlert]);

  const preTasksReady = preStationNums.every((n) => completedStations.includes(n));

  const tryOpenStation = useCallback(
    (num: number) => {
      if (completedRef.current.includes(num)) {
        showAlert(
          language === "bn"
            ? `স্টেশন ${num} আগেই সমাধান হয়েছে! পরের লক্ষ্যে এগোও।`
            : `Station ${num} already solved! Move to the next objective.`
        );
        return;
      }
      if (num === exitStationNum && !preStationNums.every((n) => completedRef.current.includes(n))) {
        const remaining = preStationNums.filter((n) => !completedRef.current.includes(n)).length;
        playLabSfx("wrong", voiceSettings.muted);
        speakSathi(
          `বহির্গমন দরজা খুলতে হলে আগে বাকি ${remaining}টি ল্যাব স্টেশনের কোড সংগ্রহ করো!`,
          `Collect the remaining ${remaining} station digits before unlocking the Exit Door!`
        );
        showAlert(
          language === "bn"
            ? `এখনও ${remaining}টি স্টেশন বাকি! দরজার ${preStationNums.length}টি কোড সংগ্রহ করো।`
            : `${remaining} stations left! Collect all ${preStationNums.length} door digits first.`
        );
        return;
      }
      const targetMeta = labKit.interactables.find((s) => s.stationNumber === num);
      if (targetMeta && !voiceSettings.muted) {
        speakSathi(targetMeta.hintBn, targetMeta.hintEn);
      }
      setActiveStationNum(num);
    },
    [exitStationNum, labKit.interactables, language, preStationNums, showAlert, speakSathi, voiceSettings.muted]
  );

  // Keyboard listener (WASD + E to interact + Escape to pause)
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (activeStationRef.current !== null) {
          setActiveStationNum(null);
        } else {
          setIsPaused((p) => !p);
        }
        return;
      }
      const k = e.key.toLowerCase();
      keysRef.current[k] = true;
      if (k === "e" && activeStationRef.current === null && nearbyStationNum !== null) {
        tryOpenStation(nearbyStationNum);
      }
    };
    const onUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
    };
  }, [nearbyStationNum, tryOpenStation]);

  // Initialize Three.js Enclosed 3-Room Science Lab World
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const isLow = qualityPreset === "low";

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0c1614);
    scene.fog = new THREE.FogExp2(0x0e1916, 0.016);

    const width = mount.clientWidth || 1000;
    const height = mount.clientHeight || 620;
    const camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 90);
    camera.position.set(labKit.spawnPosition[0], 2.25, labKit.spawnPosition[2] + 3.6);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isLow,
      powerPreference: isLow ? "low-power" : "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isLow ? 1.0 : 1.75));
    renderer.shadowMap.enabled = !isLow;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    mount.innerHTML = "";
    mount.appendChild(renderer.domElement);

    // Subtle Bloom + ACES Output Composer on High quality
    let composer: EffectComposer | null = null;
    if (!isLow) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      composer.addPass(
        new UnrealBloomPass(new THREE.Vector2(width, height), 0.16, 0.4, 0.94)
      );
      composer.addPass(new OutputPass());
    }

    // CC0 Studio HDRI Environment Reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    new RGBELoader().load(
      "/hdri/studio_small_09_1k.hdr",
      (hdr) => {
        scene.environment = pmrem.fromEquirectangular(hdr).texture;
        hdr.dispose();
        pmrem.dispose();
      },
      undefined,
      () => pmrem.dispose()
    );

    // Balanced Lab Lighting
    scene.add(new THREE.HemisphereLight(0xf1f5f9, 0x162622, 0.85));
    const sunDir = new THREE.DirectionalLight(0xfefce8, 1.35);
    sunDir.position.set(8, 16, 10);
    if (!isLow) {
      sunDir.castShadow = true;
      sunDir.shadow.mapSize.set(1024, 1024);
      sunDir.shadow.camera.left = -18;
      sunDir.shadow.camera.right = 18;
      sunDir.shadow.camera.top = 24;
      sunDir.shadow.camera.bottom = -24;
    }
    scene.add(sunDir);

    const world = buildScienceLabWorld(scene, labKit, isLow);
    worldRef.current = world;

    // Ensure solved visual state applies immediately on re-render / quality switch
    completedRef.current.forEach((n) => {
      world.stations.find((s) => s.stationNumber === n)?.setSolved(true);
    });

    // Load Player Stylized Friendly Rigged Character
    const playerAnchor = new THREE.Group();
    playerAnchor.position.set(labKit.spawnPosition[0], 0, labKit.spawnPosition[2]);
    scene.add(playerAnchor);

    let playerMixamo: LoadedMixamoCharacter | null = null;
    loadMixamoCharacter(equippedChar).then((loaded) => {
      playerMixamo = loaded;
      playerAnchor.add(loaded.root);
    });

    // Rival/Co-op small classmate indicator inside lab
    const rivalAnchor = new THREE.Group();
    rivalAnchor.position.set(2.2, 0, labKit.spawnPosition[2] - 1);
    rivalAnchor.visible = multiplayerOn;
    scene.add(rivalAnchor);
    let rivalMixamo: LoadedMixamoCharacter | null = null;
    loadMixamoCharacter(rivalChar).then((loaded) => {
      rivalMixamo = loaded;
      rivalAnchor.add(loaded.root);
    });

    // Click / Tap on 3D Station Objects using Raycaster
    const clickRaycaster = new THREE.Raycaster();
    const camWallRaycaster = new THREE.Raycaster();
    const pointerVec = new THREE.Vector2();

    const handleCanvasPointerUp = (ev: PointerEvent) => {
      if (dragStartRef.current.moved || activeStationRef.current !== null || escapeAnimRef.current) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointerVec.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointerVec.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      clickRaycaster.setFromCamera(pointerVec, camera);
      const hits = clickRaycaster.intersectObjects(world.interactableMeshes, false);
      if (hits.length > 0) {
        const stNum = hits[0].object.userData?.stationNumber as number | undefined;
        if (stNum) {
          tryOpenStation(stNum);
        }
      }
    };
    renderer.domElement.addEventListener("pointerup", handleCanvasPointerUp);

    // Movement & Physics state
    let px = labKit.spawnPosition[0];
    let py = 0;
    let pz = labKit.spawnPosition[2];
    let vy = 0;
    let onGround = true;
    let rotY = Math.PI;
    const camTargetPos = new THREE.Vector3(px, 2.25, pz + 3.6);
    const camLookTarget = new THREE.Vector3(px, 1.35, pz);

    const clock = new THREE.Clock();
    let frameId = 0;

    const isBlockedAt = (x: number, z: number) => {
      for (const c of world.colliders) {
        if (x > c.minX && x < c.maxX && z > c.minZ && z < c.maxZ) {
          return true;
        }
      }
      return false;
    };

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      world.animateProps(elapsed, dt);

      if (pausedRef.current) {
        if (composer) composer.render();
        else renderer.render(scene, camera);
        return;
      }

      // Movement disabled while modal open or during final door-open escape celebration
      let moveX = 0;
      let moveZ = 0;
      if (activeStationRef.current === null && !escapeAnimRef.current) {
        const keys = keysRef.current;
        if (keys["w"] || keys["arrowup"]) moveZ -= 1;
        if (keys["s"] || keys["arrowdown"]) moveZ += 1;
        if (keys["a"] || keys["arrowleft"]) moveX -= 1;
        if (keys["d"] || keys["arrowright"]) moveX += 1;
        if ((keys[" "] || keys["space"]) && onGround) {
          vy = 6.2;
          onGround = false;
        }
      }

      const speedMag = Math.hypot(moveX, moveZ);
      const moveSpeed = 6.4;
      if (speedMag > 0.01) {
        moveX /= speedMag;
        moveZ /= speedMag;
        const yaw = cameraYawRef.current;
        const wdx = moveX * Math.cos(yaw) + moveZ * Math.sin(yaw);
        const wdz = -moveX * Math.sin(yaw) + moveZ * Math.cos(yaw);

        // Axis-separated sliding collision against walls and lab furniture
        const tryX = THREE.MathUtils.clamp(px + wdx * moveSpeed * dt, -10.3, 10.3);
        if (!isBlockedAt(tryX, pz)) px = tryX;
        const tryZ = THREE.MathUtils.clamp(pz + wdz * moveSpeed * dt, -23.1, 14.3);
        if (!isBlockedAt(px, tryZ)) pz = tryZ;

        // Smooth facing angle
        const desiredYaw = Math.atan2(wdx, wdz);
        let diff = desiredYaw - rotY;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        rotY += diff * Math.min(1, dt * 10);
      }

      vy -= 18 * dt;
      py += vy * dt;
      if (py <= 0) {
        py = 0;
        vy = 0;
        onGround = true;
      }

      playerAnchor.position.set(px, py, pz);
      playerAnchor.rotation.y = rotY;
      if (playerMixamo) {
        playerMixamo.fadeTo(
          escapeAnimRef.current ? "idle" : speedMag > 0.05 ? "run" : "idle",
          0.18
        );
        playerMixamo.mixer.update(dt);
      }

      // Rival Classmate animation
      rivalAnchor.visible = multiplayerOn;
      if (multiplayerOn && rivalMixamo) {
        rivalMixamo.fadeTo("idle", 0.2);
        rivalMixamo.mixer.update(dt);
      }

      // Station Focus & Proximity Detection
      let closestNum: number | null = null;
      let bestDist = Infinity;
      world.stations.forEach((st) => {
        const solved = completedRef.current.includes(st.stationNumber);
        const dist = Math.hypot(px - st.meta.position[0], pz - st.meta.position[2]);
        if (!solved && dist < st.meta.interactRadius && dist < bestDist) {
          bestDist = dist;
          closestNum = st.stationNumber;
        }
        const focused = activeStationRef.current === st.stationNumber || closestNum === st.stationNumber;
        st.animate(elapsed, dt, solved, focused);
      });
      setNearbyStationNum((prev) => (prev === closestNum ? prev : closestNum));

      // Guide arrow points to next unsolved station
      const nextObjective =
        labKit.interactables.find((st) => !completedRef.current.includes(st.stationNumber)) || null;
      world.updateGuideArrow(px, pz, escapeAnimRef.current ? null : nextObjective, elapsed);

      // Camera Control: Escape door open celebration vs Station close-up vs Wall-safe 3rd person follow
      if (escapeAnimRef.current) {
        camTargetPos.set(0, 2.25, -18.2);
        camLookTarget.set(0, 1.85, -24.5);
      } else if (activeStationRef.current !== null) {
        const activeMeta = labKit.interactables.find((s) => s.stationNumber === activeStationRef.current);
        if (activeMeta) {
          camTargetPos.set(
            activeMeta.cameraFocusPos[0],
            activeMeta.cameraFocusPos[1],
            activeMeta.cameraFocusPos[2]
          );
          camLookTarget.set(
            activeMeta.cameraLookAt[0],
            activeMeta.cameraLookAt[1],
            activeMeta.cameraLookAt[2]
          );
        }
      } else {
        const yaw = cameraYawRef.current;
        const desiredDist = 3.85;
        const shoulderPivot = new THREE.Vector3(px, py + 1.48, pz);
        const camDir = new THREE.Vector3(Math.sin(yaw), 0.32, Math.cos(yaw)).normalize();

        // Prevent third-person camera from clipping through enclosing room walls
        camWallRaycaster.set(shoulderPivot, camDir);
        camWallRaycaster.far = desiredDist;
        const wallHits = camWallRaycaster.intersectObjects(world.cameraWallMeshes, false);
        const safeDist =
          wallHits.length > 0 ? Math.max(0.95, wallHits[0].distance - 0.35) : desiredDist;

        camTargetPos.copy(shoulderPivot).addScaledVector(camDir, safeDist);
        camTargetPos.y = Math.min(3.9, Math.max(0.85, camTargetPos.y));
        camLookTarget.set(px - Math.sin(yaw) * 1.4, py + 1.35, pz - Math.cos(yaw) * 1.4);
      }

      camera.position.lerp(camTargetPos, Math.min(1, dt * 6.5));
      camera.lookAt(camLookTarget);

      if (Math.floor(elapsed * 6) !== Math.floor((elapsed - dt) * 6)) {
        setRadarPos({ x: px, z: pz });
      }

      if (composer) composer.render();
      else renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!mount) return;
      const w = mount.clientWidth || 1000;
      const h = mount.clientHeight || 620;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (composer) composer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", handleResize);
      renderer.domElement.removeEventListener("pointerup", handleCanvasPointerUp);
      if (playerMixamo) playerMixamo.dispose();
      if (rivalMixamo) rivalMixamo.dispose();
      world.dispose();
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room.id, qualityPreset]);

  const handleWrongTaskAnswer = useCallback(
    (hintBn?: string, hintEn?: string) => {
      setWrongAttempts((w) => w + 1);
      playLabSfx("wrong", voiceSettings.muted);
      speakSathi(
        hintBn || "উত্তরটি সঠিক হয়নি। হিন্ট দেখে অথবা নতুন প্রশ্ন চেষ্টা করো!",
        hintEn || "Not quite right! Check Sathi's hint or try the fresh variant."
      );
    },
    [speakSathi, voiceSettings.muted]
  );

  const handleStationSolved = useCallback(
    (stationNumber: number) => {
      if (completedStations.includes(stationNumber)) return;
      const stMeta = labKit.interactables.find((s) => s.stationNumber === stationNumber);
      if (!stMeta) return;

      const nextList = [...completedStations, stationNumber];
      setCompletedStations(nextList);
      setActiveStationNum(null);

      const claim = verifyAntiCheatStationClaim(sessionId, stationNumber, Math.max(2, elapsedTime));
      const coinGain = claim.allowed ? stMeta.rewardCoins : 0;
      const xpGain = claim.allowed ? stMeta.rewardXp : 0;

      setSessionCoins((c) => c + coinGain);
      setSessionXp((x) => x + xpGain);
      if (claim.allowed) {
        addReward(xpGain, coinGain);
      }
      playLabSfx("unlock", voiceSettings.muted);

      showAlert(language === "bn" ? stMeta.worldChangeDescBn : stMeta.worldChangeDescEn);
      const solvedPre = preStationNums.filter((n) => nextList.includes(n)).length;
      const totalPre = preStationNums.length;
      speakSathi(
        `${stMeta.worldChangeDescBn} ${solvedPre < totalPre ? "পরের তীর অনুসরণ করো!" : "সব কোড সংগ্রহ হয়েছে, এবার মূল বহির্গমন দরজায় যাও!"}`,
        `${stMeta.worldChangeDescEn} ${solvedPre < totalPre ? "Follow the green arrow to the next station!" : "All codes collected — head to the Exit Door!"}`
      );

      if (multiplayerOn) {
        updateFirestorePlayerProgress({
          roomCode,
          handle: user?.username || `guest_${roomCode.slice(-3)}`,
          characterId: equippedChar.id,
          progressPct: Math.round((nextList.length / labKit.interactables.length) * 100),
          stationsCleared: nextList,
          escaped: false,
        });
      }
    },
    [
      addReward,
      completedStations,
      elapsedTime,
      equippedChar.id,
      labKit.interactables,
      language,
      multiplayerOn,
      preStationNums,
      roomCode,
      sessionId,
      showAlert,
      speakSathi,
      user?.username,
      voiceSettings.muted,
    ]
  );

  const handleFinalExitUnlocked = useCallback(
    (finalPostPct: number) => {
      setPostScorePct(finalPostPct);
      if (!completedStations.includes(exitStationNum)) {
        const nextList = [...completedStations, exitStationNum];
        setCompletedStations(nextList);
        setSessionCoins((c) => c + 250);
        setSessionXp((x) => x + 350);
        addReward(350, 250);
      }
      setActiveStationNum(null);
      setIsEscapedAnim(true);
      recordPilotEvent({
        eventType: "lesson_completed",
        handleOrId: user?.username || sessionId,
        isSynthetic: user?.id === "tanvir-09-uuid",
        topicId: room.id,
        sessionCode: sessionId,
      });
      worldRef.current?.setExitDoorOpen(true);
      playLabSfx("victory", voiceSettings.muted);
      showAlert(
        language === "bn"
          ? "বহির্গমন দরজা খুলে গেছে! বিজ্ঞান ল্যাব থেকে মুক্ত!"
          : "Security Blast Doors Open! You Escaped the Science Lab!"
      );
      speakSathi(
        "অভিনন্দন! তুমি সব ল্যাব ধাঁধা সমাধান করে সফলভাবে বেরিয়ে এসেছ!",
        "Congratulations! You solved every station and escaped the Science Lab!"
      );

      // Persist measurable improvement into Learner Memory
      try {
        const mem = loadLearnerMemory(user?.id === "tanvir-09-uuid");
        const existingTopic = mem.topicStates["phy-kinematics"] || {
          topicId: "phy-kinematics",
          masteryPct: 45,
          bloomLevel: 2,
          avgLatencyMs: 6500,
          accuracyRate: 0.72,
          attempts: 3,
          misconceptions: [],
          preScorePct: 45,
          postScorePct: null,
        };
        const pre = existingTopic.preScorePct ?? 45;
        mem.topicStates["phy-kinematics"] = {
          ...existingTopic,
          preScorePct: pre,
          postScorePct: finalPostPct,
          masteryPct: Math.max(existingTopic.masteryPct, finalPostPct),
          bloomLevel: Math.max(existingTopic.bloomLevel, 4) as 1 | 2 | 3 | 4 | 5 | 6,
        };
        saveLearnerMemory(mem);
      } catch {
        // ignore storage restrictions
      }

      if (multiplayerOn) {
        updateFirestorePlayerProgress({
          roomCode,
          handle: user?.username || `guest_${roomCode.slice(-3)}`,
          characterId: equippedChar.id,
          progressPct: 100,
          stationsCleared: [1, 2, 3, 4, 5, 6, 7],
          escaped: true,
        });
      }

      setTimeout(() => {
        setShowDebrief(true);
      }, 2200);
    },
    [
      addReward,
      completedStations,
      language,
      multiplayerOn,
      roomCode,
      showAlert,
      speakSathi,
      user?.id,
      user?.username,
      voiceSettings.muted,
    ]
  );

  const nextObjective =
    labKit.interactables.find((st) => !completedStations.includes(st.stationNumber)) ||
    labKit.interactables[labKit.interactables.length - 1];

  const handleRequestHint = () => {
    setHintsUsed((h) => h + 1);
    playLabSfx("hint", voiceSettings.muted);
    const target =
      (activeStationNum !== null
        ? labKit.interactables.find((s) => s.stationNumber === activeStationNum)
        : nextObjective) || labKit.interactables[0];
    speakSathi(target.hintBn, target.hintEn);
    showAlert(language === "bn" ? `সাথীর হিন্ট: ${target.hintBn}` : `Hint: ${target.hintEn}`);
  };

  const collectedDigits = preStationNums.map((n) => {
    const st = labKit.interactables.find((s) => s.stationNumber === n);
    return st && completedStations.includes(n) ? st.doorCodeDigit : null;
  });

  const accuracyPct = Math.max(
    55,
    Math.min(100, Math.round((completedStations.length / Math.max(1, completedStations.length + wrongAttempts)) * 100))
  );

  // Compute player live leaderboard rank from remote room or solo XP
  const remotePeers = Object.values(remoteRoom?.players || {}).filter(
    (p) => p.handle !== (user?.username || `guest_${roomCode.slice(-3)}`)
  );
  const mySolved = completedStations.length;
  const rivalShownSolved = remotePeers[0]?.stationsCleared?.length ?? rivalSolvedCount;
  const myLiveRank = mySolved >= rivalShownSolved ? 1 : 2;

  const activeStationMeta =
    activeStationNum !== null
      ? labKit.interactables.find((s) => s.stationNumber === activeStationNum) || null
      : null;

  return (
    <div className="h-full w-full flex flex-col bg-[#0c1614] overflow-hidden relative select-none">
      {/* Slim Top Escape Bar (No Giant Step Cards Above Canvas!) */}
      <header className="shrink-0 z-30 border-b border-emerald-500/20 bg-[#0b1513]/95 backdrop-blur-md px-3 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            href="/app"
            aria-label="Back to Dashboard"
            className="p-2 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-slate-200 transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0">
            <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-semibold truncate">
              {language === "bn" ? labKit.classLabelBn : labKit.classLabelEn}
            </div>
            <h1 className="text-xs sm:text-sm font-bold text-white truncate">
              {language === "bn" ? labKit.titleBn : labKit.titleEn}
            </h1>
          </div>
        </div>

        {/* Collected 6-Digit Door Code & Inventory Bar */}
        <div
          data-testid="door-code-bar"
          className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/50 border border-emerald-500/30 text-xs font-mono"
        >
          <KeyRound className="w-3.5 h-3.5 text-amber-400 mr-1" />
          <span className="text-slate-400 text-[10px] mr-1">
            {language === "bn" ? "কোড:" : "CODE:"}
          </span>
          {collectedDigits.map((d, i) => (
            <span
              key={i}
              className={`w-6 h-6 rounded-md flex items-center justify-center font-bold border ${
                d
                  ? "bg-emerald-500/25 border-emerald-400 text-emerald-300"
                  : "bg-white/5 border-white/15 text-slate-500"
              }`}
            >
              {d || "·"}
            </span>
          ))}
        </div>

        {/* Telemetry: Race toggle, Coins, Hint, Timer, Pause */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setMultiplayerOn((v) => !v)}
            className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold flex items-center gap-1 transition-all ${
              multiplayerOn
                ? "bg-cyan-500/20 border-cyan-400 text-cyan-300"
                : "bg-white/5 border-white/15 text-slate-300 hover:bg-white/10"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {multiplayerOn
                ? language === "bn"
                  ? "সহপাঠী রেস"
                  : "Live Race"
                : language === "bn"
                ? "রেস চালু করো"
                : "Race"}
            </span>
          </button>

          <button
            type="button"
            onClick={handleRequestHint}
            data-testid="lab-hint-btn"
            className="px-2.5 py-1.5 rounded-lg border border-amber-500/35 bg-amber-500/15 text-amber-300 text-[11px] font-semibold flex items-center gap-1 hover:bg-amber-500/25"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{language === "bn" ? "হিন্ট" : "Hint"}</span>
          </button>

          <div className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-mono font-bold flex items-center gap-1">
            <Coins className="w-3.5 h-3.5" />
            <span>{sessionCoins}</span>
          </div>

          <div
            className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono font-bold flex items-center gap-1 ${
              timeLeft < 120
                ? "bg-red-500/20 border-red-400 text-red-300 animate-pulse"
                : "bg-white/5 border-white/15 text-white"
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-emerald-400" />
            <span>{formatTimer(timeLeft)}</span>
          </div>

          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            aria-label={language === "bn" ? "বিরতি ও সেটিংস" : "Pause and settings"}
            className="p-2 rounded-lg bg-white/5 border border-white/15 text-white hover:bg-white/10"
          >
            {isPaused ? <Play className="w-4 h-4 text-emerald-400" /> : <Pause className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Full-Bleed 3D Lab Viewport */}
      <div className="relative flex-1 min-h-0 w-full overflow-hidden">
        <div
          ref={mountRef}
          onPointerDown={(e) => {
            dragStartRef.current = { x: e.clientX, y: e.clientY, moved: false };
          }}
          onPointerMove={(e) => {
            if (e.buttons !== 1) return;
            const dx = e.clientX - dragStartRef.current.x;
            const dy = e.clientY - dragStartRef.current.y;
            if (Math.hypot(dx, dy) > 6) dragStartRef.current.moved = true;
            if (dragStartRef.current.moved) {
              dragStartRef.current.x = e.clientX;
              dragStartRef.current.y = e.clientY;
              cameraYawRef.current -= dx * 0.007;
            }
          }}
          className="w-full h-full cursor-grab active:cursor-grabbing"
        />

        {/* Top-Left Compact Collapsible Objective List (In World Terms) */}
        <div className="absolute top-3 left-3 z-20 w-[265px] sm:w-[310px] rounded-2xl bg-[#091210]/85 border border-emerald-500/35 backdrop-blur-md shadow-xl overflow-hidden">
          <button
            type="button"
            onClick={() => setObjectivesExpanded((v) => !v)}
            className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-white/5"
          >
            <div className="min-w-0">
              <div className="text-[10px] font-mono font-bold text-emerald-400 uppercase flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 shrink-0" />
                <span>
                  {language === "bn"
                    ? `লক্ষ্য (${completedStations.length}/${toBnDigits(labKit.interactables.length)} সম্পন্ন)`
                    : `OBJECTIVE (${completedStations.length}/${labKit.interactables.length} DONE)`}
                </span>
              </div>
              <div className="text-xs font-semibold text-white truncate mt-0.5">
                {language === "bn" ? nextObjective.objectiveBn : nextObjective.objectiveEn}
              </div>
            </div>
            {objectivesExpanded ? (
              <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
            )}
          </button>

          {objectivesExpanded && (
            <div className="border-t border-white/10 p-2 space-y-1 max-h-60 overflow-y-auto">
              {labKit.interactables.map((st) => {
                const done = completedStations.includes(st.stationNumber);
                const lockedExit = st.stationNumber === exitStationNum && !preTasksReady;
                return (
                  <button
                    key={st.id}
                    type="button"
                    data-testid={`objective-item-${st.stationNumber}`}
                    onClick={() => tryOpenStation(st.stationNumber)}
                    className={`w-full px-2.5 py-1.5 rounded-lg text-left text-[11px] flex items-center justify-between gap-2 transition-colors ${
                      done
                        ? "bg-emerald-500/15 text-emerald-300"
                        : lockedExit
                        ? "text-slate-500 hover:bg-white/5"
                        : "text-slate-200 hover:bg-white/10"
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      {done ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      ) : lockedExit ? (
                        <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      ) : (
                        <span className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-300 font-mono text-[10px] flex items-center justify-center shrink-0">
                          {st.stationNumber}
                        </span>
                      )}
                      <span className="truncate">
                        {language === "bn" ? st.objectiveBn : st.objectiveEn}
                      </span>
                    </span>
                    <span className="text-[10px] font-mono text-amber-400 shrink-0">
                      +{st.rewardCoins}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Inventory Chip Strip inside Objective Card */}
          {completedStations.length > 0 && (
            <div className="border-t border-white/10 px-3 py-1.5 flex flex-wrap gap-1 bg-black/30">
              {labKit.interactables
                .filter((st) => completedStations.includes(st.stationNumber))
                .map((st) => (
                  <span
                    key={st.id}
                    className="px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-500/35 text-[10px] text-emerald-300 font-medium"
                  >
                    {language === "bn" ? st.inventoryBadgeBn : st.inventoryBadgeEn}
                  </span>
                ))}
            </div>
          )}
        </div>

        {/* Multiplayer Race / Co-Op Floating Progress Strip (Top Center) */}
        {multiplayerOn && (
          <div className="hidden sm:block absolute top-3 left-1/2 -translate-x-1/2 z-20 w-80 rounded-2xl bg-[#091210]/85 border border-cyan-500/35 backdrop-blur-md p-2.5 text-[11px] space-y-1.5">
            <div className="flex items-center justify-between text-cyan-300 font-semibold">
              <span>
                @{user?.username || `guest_${roomCode.slice(-3)}`} ·{" "}
                {language === "bn" ? `স্টেশন সমাধান ${toBnDigits(mySolved)}/${toBnDigits(labKit.interactables.length)}` : `Solved ${mySolved}/${labKit.interactables.length}`}
              </span>
              <span className="font-mono text-amber-300">Rank #{myLiveRank}</span>
            </div>
            <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all"
                style={{ width: `${Math.round((mySolved / labKit.interactables.length) * 100)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-slate-300">
              <span>
                {remotePeers[0]
                  ? `@${remotePeers[0].handle} (Live Peer)`
                  : `${language === "bn" ? "এআই সহপাঠী" : "AI Classmate"} (@sathi_ai_01)`}{" "}
                · {language === "bn" ? `সমাধান ${toBnDigits(rivalShownSolved)}/${toBnDigits(labKit.interactables.length)}` : `${rivalShownSolved}/${labKit.interactables.length}`}
              </span>
              {firestoreConnected && (
                <span className="text-[9px] font-mono text-emerald-400">LIVE SYNC</span>
              )}
            </div>
            <div className="flex flex-wrap gap-1 pt-0.5">
              {PRESET_QUICK_MESSAGES.slice(0, 3).map((qm) => (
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
                  className="px-2 py-0.5 rounded-full bg-white/10 hover:bg-emerald-500/25 text-[10px] text-slate-200"
                >
                  {language === "bn" ? qm.textBn : qm.textEn}
                </button>
              ))}
            </div>
            {quickChatToast && (
              <div className="text-[10px] text-emerald-300 font-semibold">{quickChatToast}</div>
            )}
          </div>
        )}

        {/* Top-Right 3-Room Floorplan Mini-Map Radar */}
        <div className="absolute top-3 right-3 z-20 flex flex-col items-end gap-1.5">
          <div className="w-24 h-36 rounded-xl bg-[#091210]/85 border border-emerald-500/35 relative overflow-hidden backdrop-blur-md">
            {/* Room Dividers on Floorplan */}
            <div
              className="absolute inset-x-0 border-t border-dashed border-white/25"
              style={{ top: `${((2 + 24) / 39) * 100}%` }}
            />
            <div
              className="absolute inset-x-0 border-t border-dashed border-white/25"
              style={{ top: `${((-11 + 24) / 39) * 100}%` }}
            />
            {labKit.interactables.map((st) => {
              const done = completedStations.includes(st.stationNumber);
              return (
                <div
                  key={st.id}
                  title={language === "bn" ? st.titleBn : st.titleEn}
                  className={`absolute w-2.5 h-2.5 rounded-full -translate-x-1/2 -translate-y-1/2 ${
                    done
                      ? "bg-emerald-400"
                      : nextObjective.stationNumber === st.stationNumber
                      ? "bg-amber-400 animate-ping"
                      : "bg-cyan-400"
                  }`}
                  style={{
                    left: `${Math.min(92, Math.max(8, ((st.position[0] + 11) / 22) * 100))}%`,
                    top: `${Math.min(94, Math.max(6, ((st.position[2] + 24) / 39) * 100))}%`,
                  }}
                />
              );
            })}
            {/* Player Dot */}
            <div
              className="absolute w-3 h-3 rounded-full bg-white border-2 border-emerald-400 -translate-x-1/2 -translate-y-1/2 shadow"
              style={{
                left: `${Math.min(92, Math.max(8, ((radarPos.x + 11) / 22) * 100))}%`,
                top: `${Math.min(94, Math.max(6, ((radarPos.z + 24) / 39) * 100))}%`,
              }}
            />
            <span className="absolute bottom-1 right-1.5 text-[9px] font-mono text-emerald-300/80">
              LAB MAP
            </span>
          </div>

          {guidedSecondsLeft > 0 && !activeStationNum && (
            <div className="px-2.5 py-1 rounded-lg bg-[#091210]/90 border border-emerald-400/50 text-[10px] text-emerald-300 font-semibold backdrop-blur-md">
              {language === "bn"
                ? `গাইড তীর চালু (${guidedSecondsLeft}সে.)`
                : `Guided Arrow (${guidedSecondsLeft}s)`}
            </div>
          )}
        </div>

        {/* Floating Feedback Toast */}
        {bannerAlert && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-30 max-w-md text-center px-4 py-2 rounded-full bg-[#091210]/95 border border-emerald-400/60 text-emerald-300 text-xs font-semibold shadow-2xl backdrop-blur-md">
            {bannerAlert}
          </div>
        )}

        {/* Proximity Prompt [E / Tap to Interact] */}
        {nearbyStationNum !== null && activeStationNum === null && !isEscapedAnim && (
          <div className="absolute bottom-24 sm:bottom-20 left-1/2 -translate-x-1/2 z-30">
            <button
              type="button"
              onClick={() => tryOpenStation(nearbyStationNum)}
              data-testid="interact-prompt-btn"
              className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-bold text-xs sm:text-sm shadow-[0_8px_28px_rgba(16,185,129,0.55)] hover:scale-105 transition-transform flex items-center gap-2"
            >
              <Terminal className="w-4 h-4" />
              <span>
                {language === "bn"
                  ? `[E / ট্যাপ] স্টেশন ${nearbyStationNum}: ${labKit.interactables.find((s) => s.stationNumber === nearbyStationNum)?.titleBn.split(": ")[1] || "খোলো"}`
                  : `[E / Tap] Station ${nearbyStationNum}`}
              </span>
            </button>
          </div>
        )}

        {/* Bottom-Center Sathi Bangla Voice Caption Bar (Visible on Desktop & Mobile + Unmute/Replay) */}
        {guideCaption && (
          <div
            className={`flex absolute z-20 items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-[#091210]/92 border text-xs text-slate-100 backdrop-blur-md shadow-xl transition-all ${
              activeStationNum !== null
                ? "bottom-20 sm:bottom-4 left-3 sm:left-36 max-w-xs sm:max-w-md border-emerald-400/50"
                : "bottom-20 sm:bottom-4 left-1/2 -translate-x-1/2 max-w-[92vw] sm:max-w-xl border-emerald-500/40"
            }`}
          >
            <button
              type="button"
              onClick={() => {
                const next = { ...voiceSettings, muted: false };
                setVoiceSettings(next);
                saveVoiceSettings(next);
                setVoiceBlocked(false);
                speakGuideLine(guideCaption, language, next);
              }}
              aria-label={language === "bn" ? "সাথীর কথা শোনাও" : "Play Sathi Voice"}
              className={`shrink-0 flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold transition-colors ${
                voiceBlocked
                  ? "bg-emerald-500 text-slate-950 animate-pulse"
                  : "bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30"
              }`}
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>
                {voiceBlocked
                  ? language === "bn"
                    ? "কণ্ঠ চালু করো"
                    : "Unmute"
                  : language === "bn"
                  ? "শোনাও"
                  : "Play"}
              </span>
            </button>
            <span className="line-clamp-2 leading-snug">
              <strong className="text-emerald-400 mr-1">{language === "bn" ? "সাথী:" : "Sathi:"}</strong>
              {guideCaption}
            </span>
            <button
              type="button"
              onClick={() => {
                const next = { ...voiceSettings, muted: !voiceSettings.muted };
                setVoiceSettings(next);
                saveVoiceSettings(next);
                if (next.muted) stopVoiceSpeech();
              }}
              aria-label="Toggle Sathi Voice"
              className="text-slate-400 hover:text-white shrink-0 p-0.5"
              title={voiceSettings.muted ? "Unmute" : "Mute"}
            >
              {voiceSettings.muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => setGuideCaption(null)}
              aria-label="Dismiss guide caption"
              className="text-slate-400 hover:text-white shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Bottom-Left Touch D-Pad / Joystick Controls (Always accessible on Mobile/Touch) */}
        <div className="absolute bottom-3 left-3 z-20 grid grid-cols-3 gap-1 w-28 opacity-90 sm:opacity-75 hover:opacity-100">
          <div />
          <button
            type="button"
            aria-label="Move forward"
            onPointerDown={() => (keysRef.current["w"] = true)}
            onPointerUp={() => (keysRef.current["w"] = false)}
            onPointerLeave={() => (keysRef.current["w"] = false)}
            className="p-2.5 rounded-xl bg-black/70 border border-emerald-500/35 text-white active:bg-emerald-600 flex items-center justify-center"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
          <div />
          <button
            type="button"
            aria-label="Move left"
            onPointerDown={() => (keysRef.current["a"] = true)}
            onPointerUp={() => (keysRef.current["a"] = false)}
            onPointerLeave={() => (keysRef.current["a"] = false)}
            className="p-2.5 rounded-xl bg-black/70 border border-emerald-500/35 text-white active:bg-emerald-600 flex items-center justify-center"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Move backward"
            onPointerDown={() => (keysRef.current["s"] = true)}
            onPointerUp={() => (keysRef.current["s"] = false)}
            onPointerLeave={() => (keysRef.current["s"] = false)}
            className="p-2.5 rounded-xl bg-black/70 border border-emerald-500/35 text-white active:bg-emerald-600 flex items-center justify-center"
          >
            <ArrowDown className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Move right"
            onPointerDown={() => (keysRef.current["d"] = true)}
            onPointerUp={() => (keysRef.current["d"] = false)}
            onPointerLeave={() => (keysRef.current["d"] = false)}
            className="p-2.5 rounded-xl bg-black/70 border border-emerald-500/35 text-white active:bg-emerald-600 flex items-center justify-center"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Bottom-Right Mobile Jump + Next Objective Quick Interact Button */}
        <div className="absolute bottom-3 right-3 z-20 flex items-center gap-2">
          <button
            type="button"
            onClick={() => tryOpenStation(nearbyStationNum ?? nextObjective.stationNumber)}
            data-testid="mobile-interact-btn"
            className="px-3.5 py-2.5 rounded-xl bg-[#091210]/90 border border-emerald-400/65 text-emerald-300 text-xs font-bold shadow-lg backdrop-blur-md active:bg-emerald-500 active:text-slate-950"
          >
            {nearbyStationNum
              ? language === "bn"
                ? `স্টেশন ${nearbyStationNum}`
                : `St. ${nearbyStationNum}`
              : language === "bn"
              ? `লক্ষ্য ${nextObjective.stationNumber}`
              : `Go #${nextObjective.stationNumber}`}
          </button>
          <button
            type="button"
            onPointerDown={() => (keysRef.current[" "] = true)}
            onPointerUp={() => (keysRef.current[" "] = false)}
            className="px-3.5 py-2.5 rounded-xl bg-black/70 border border-white/20 text-white text-xs font-bold active:bg-emerald-600"
          >
            {language === "bn" ? "লাফ" : "Jump"}
          </button>
        </div>

        {/* Side-Docked HTML Task Drawer (Sits Beside Focused 3D Object!) */}
        {activeStationMeta && (
          <aside
            data-testid={`station-task-panel-${activeStationMeta.stationNumber}`}
            className="absolute inset-x-2 bottom-2 sm:inset-x-auto sm:top-4 sm:right-4 sm:bottom-4 sm:w-[540px] z-40 rounded-2xl border border-emerald-500/45 bg-[#0a1412]/95 backdrop-blur-xl shadow-2xl flex flex-col overflow-hidden max-h-[84dvh] sm:max-h-full"
          >
            <div className="shrink-0 px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-2 bg-emerald-500/10">
              <div className="min-w-0">
                <div className="text-[10px] font-mono font-bold text-emerald-400 uppercase">
                  {language === "bn" ? activeStationMeta.roomNameBn : activeStationMeta.roomNameEn} · +
                  {activeStationMeta.rewardCoins} {language === "bn" ? "কয়েন" : "Coins"}
                </div>
                <div className="text-sm font-bold text-white truncate">
                  {language === "bn" ? activeStationMeta.titleBn : activeStationMeta.titleEn}
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => speakSathi(activeStationMeta.hintBn, activeStationMeta.hintEn)}
                  className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-[11px] font-semibold flex items-center gap-1"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{language === "bn" ? "সাথী শোনাও" : "Listen"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStationNum(null)}
                  aria-label="Close station panel"
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {room.customStations?.length ? (
                (() => {
                  const customTask = room.customStations.find(
                    (c) => c.stationNumber === activeStationMeta.stationNumber
                  );
                  if (!customTask) return null;
                  return (
                    <CustomStationTaskPanel
                      key={`${room.id}-${customTask.stationNumber}`}
                      task={customTask}
                      doorCodeFull={labKit.doorCodeFull}
                      collectedDigits={collectedDigits}
                      onComplete={() => handleStationSolved(activeStationMeta.stationNumber)}
                      onEscapeSuccess={handleFinalExitUnlocked}
                      onWrongAnswer={handleWrongTaskAnswer}
                    />
                  );
                })()
              ) : (
                <>
                  {activeStationMeta.kind === "whiteboard_si_match" && (
                    <WhiteboardSiMatchTask
                      onComplete={() => handleStationSolved(1)}
                      onWrongAnswer={handleWrongTaskAnswer}
                    />
                  )}

                  {activeStationMeta.kind === "vernier_caliper_sim" && (
                    <InteractiveSimTask
                      chapterId="phy-c9-ch01"
                      onComplete={() => handleStationSolved(2)}
                      onWrongAnswer={handleWrongTaskAnswer}
                    />
                  )}

                  {activeStationMeta.kind === "screw_gauge_sim" && (
                    <ScrewGaugeZeroErrorTask
                      onComplete={() => handleStationSolved(3)}
                      onWrongAnswer={handleWrongTaskAnswer}
                    />
                  )}

                  {activeStationMeta.kind === "computer_terminal_mcq" && (
                    <Chamber1Recall
                      chapterId={room.id}
                      data={room.chambers.chamber1}
                      onComplete={() => handleStationSolved(4)}
                      onWrongAnswer={handleWrongTaskAnswer}
                    />
                  )}

                  {activeStationMeta.kind === "professor_desk_cq" && (
                    <CreativeQuestionPanel
                      task={getCreativeQuestionForChapter(room.id)}
                      onComplete={() => handleStationSolved(5)}
                    />
                  )}

                  {activeStationMeta.kind === "notebook_desk_vision" && (
                    <Chamber4KhataVision
                      data={room.chambers.chamber4}
                      onComplete={() => handleStationSolved(6)}
                    />
                  )}

                  {activeStationMeta.kind === "exit_door_final" && (
                    <ExitDoorChallengeTask
                      expectedCode={labKit.doorCodeFull}
                      collectedDigits={collectedDigits}
                      onEscapeSuccess={handleFinalExitUnlocked}
                      onWrongAnswer={handleWrongTaskAnswer}
                    />
                  )}
                </>
              )}
            </div>
          </aside>
        )}
      </div>

      {/* Pause & Graphics Quality Modal */}
      {isPaused && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-emerald-500/40 bg-card p-6 space-y-4 text-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-foreground">
                {language === "bn" ? "গেম বিরতি ও সেটিংস" : "Paused & Graphics Settings"}
              </h2>
              <button type="button" onClick={() => setIsPaused(false)}>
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
                <span>{language === "bn" ? "সাথী ভয়েস ও শব্দ" : "Sathi Voice & SFX"}</span>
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
              {language === "bn" ? "খেলা চালিয়ে যাও" : "Resume Lab Escape"}
            </button>
          </div>
        </div>
      )}

      {/* Victory Debrief Modal with Stars, XP, Coins, Real "You Improved" Card & Rank */}
      {showDebrief && (
        <EscapeDebriefModal
          timeElapsedSeconds={elapsedTime}
          xpEarned={sessionXp}
          coinsEarned={sessionCoins}
          chapterTitleEn={room.titleEn}
          chapterTitleBn={room.titleBn}
          accuracyPct={accuracyPct}
          hintsUsed={hintsUsed}
          preScorePct={45}
          postScorePct={postScorePct}
          leaderboardRank={14}
          onPlayAgain={() => {
            setCompletedStations([]);
            setSessionCoins(0);
            setSessionXp(0);
            setWrongAttempts(0);
            setHintsUsed(0);
            setElapsedTime(0);
            setTimeLeft(labKit.timerSeconds);
            setIsEscapedAnim(false);
            setShowDebrief(false);
            worldRef.current?.setExitDoorOpen(false);
          }}
        />
      )}
    </div>
  );
};
