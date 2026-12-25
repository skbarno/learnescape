import * as THREE from "three";
import { GLTFLoader, GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import * as SkeletonUtils from "three/examples/jsm/utils/SkeletonUtils.js";
import {
  Character3DConfig,
  SharedAnimationKey,
} from "@/lib/characters";

export interface LoadedMixamoCharacter {
  root: THREE.Group;
  mixer: THREE.AnimationMixer;
  actions: Partial<Record<SharedAnimationKey, THREE.AnimationAction>>;
  currentState: SharedAnimationKey;
  fadeTo: (nextState: SharedAnimationKey, duration?: number) => void;
  dispose: () => void;
}

const gltfCache = new Map<string, Promise<GLTF>>();
const retargetedClipCache = new Map<string, THREE.AnimationClip>();

function loadRawGLTF(url: string): Promise<GLTF> {
  if (!gltfCache.has(url)) {
    const loader = new GLTFLoader();
    gltfCache.set(
      url,
      new Promise<GLTF>((resolve, reject) => {
        loader.load(
          url,
          (gltf) => resolve(gltf),
          undefined,
          (err) => {
            gltfCache.delete(url);
            reject(
              new Error(
                `Missing or unreadable 3D character asset at "${url}": ${
                  err instanceof Error ? err.message : String(err)
                }`
              )
            );
          }
        );
      })
    );
  }
  return gltfCache.get(url)!;
}

function normalizeNativeClip(clip: THREE.AnimationClip): THREE.AnimationClip {
  const cloned = clip.clone();
  cloned.tracks = cloned.tracks.filter((track) => {
    if (track.name.endsWith(".scale")) return false;
    if (track.name.endsWith(".position")) {
      return track.name.toLowerCase().includes("hips");
    }
    return true;
  });
  return cloned;
}

function collectBonesHierarchyOrder(root: THREE.Object3D): THREE.Bone[] {
  const bones: THREE.Bone[] = [];
  root.traverse((obj) => {
    if ((obj as THREE.Bone).isBone) {
      bones.push(obj as THREE.Bone);
    }
  });
  return bones;
}

/**
 * Rest-frame invariant Mixamo-to-Mixamo world-delta retargeter.
 * Safely handles +/-90 degree GLTF root Character offsets (Soldier / Michelle / Xbot)
 * without flipping characters horizontal or altering bone scales.
 */
function retargetWorldDeltaClip(
  tgtScene: THREE.Object3D,
  tgtNeutralRotY: number,
  srcScene: THREE.Object3D,
  srcNeutralRotY: number,
  rawClip: THREE.AnimationClip,
  cacheKey: string
): THREE.AnimationClip {
  const cached = retargetedClipCache.get(cacheKey);
  if (cached) return cached;

  const tgtRest = SkeletonUtils.clone(tgtScene);
  const srcRest = SkeletonUtils.clone(srcScene);
  const srcAnim = SkeletonUtils.clone(srcScene);
  tgtRest.updateMatrixWorld(true);
  srcRest.updateMatrixWorld(true);

  const facingDelta = new THREE.Quaternion().setFromAxisAngle(
    new THREE.Vector3(0, 1, 0),
    tgtNeutralRotY - srcNeutralRotY
  );
  const facingDeltaInv = facingDelta.clone().invert();

  const tgtBones = collectBonesHierarchyOrder(tgtRest);
  const srcRestMap = new Map<string, THREE.Bone>();
  srcRest.traverse((o) => {
    if ((o as THREE.Bone).isBone) srcRestMap.set(o.name, o as THREE.Bone);
  });
  const srcAnimMap = new Map<string, THREE.Bone>();
  srcAnim.traverse((o) => {
    if ((o as THREE.Bone).isBone) srcAnimMap.set(o.name, o as THREE.Bone);
  });

  const qTgtRestW = new Map<string, THREE.Quaternion>();
  const qSrcRestWInv = new Map<string, THREE.Quaternion>();
  for (const tb of tgtBones) {
    const qw = new THREE.Quaternion();
    tb.getWorldQuaternion(qw);
    qTgtRestW.set(tb.name, qw);
    const sb = srcRestMap.get(tb.name);
    if (sb) {
      const sqw = new THREE.Quaternion();
      sb.getWorldQuaternion(sqw);
      qSrcRestWInv.set(tb.name, sqw.invert());
    }
  }

  const mixer = new THREE.AnimationMixer(srcAnim);
  const cleanSrc = normalizeNativeClip(rawClip);
  const action = mixer.clipAction(cleanSrc);
  action.play();

  const duration = Math.max(0.2, cleanSrc.duration);
  const fps = 30;
  const numFrames = Math.max(2, Math.round(duration * fps));
  const dt = duration / (numFrames - 1);

  const times = new Float32Array(numFrames);
  const valuesByBone = new Map<string, Float32Array>();
  for (const tb of tgtBones) {
    if (srcAnimMap.has(tb.name)) {
      valuesByBone.set(tb.name, new Float32Array(numFrames * 4));
    }
  }

  const qSrcAnimW = new THREE.Quaternion();
  const qDeltaW = new THREE.Quaternion();
  const qDesiredW = new THREE.Quaternion();
  const qParentW = new THREE.Quaternion();
  const qLocal = new THREE.Quaternion();
  const tgtWorldMap = new Map<string, THREE.Quaternion>();

  for (let f = 0; f < numFrames; f++) {
    const t = f * dt;
    times[f] = t;
    mixer.setTime(t);
    srcAnim.updateMatrixWorld(true);
    tgtWorldMap.clear();

    for (const tb of tgtBones) {
      const sb = srcAnimMap.get(tb.name);
      const tgtRestWorld = qTgtRestW.get(tb.name);
      const srcRestInv = qSrcRestWInv.get(tb.name);

      let parentWorld: THREE.Quaternion;
      if (tb.parent && (tb.parent as THREE.Bone).isBone && tgtWorldMap.has(tb.parent.name)) {
        parentWorld = tgtWorldMap.get(tb.parent.name)!;
      } else if (tb.parent) {
        tb.parent.getWorldQuaternion(qParentW);
        parentWorld = qParentW.clone();
      } else {
        parentWorld = new THREE.Quaternion();
      }

      if (sb && tgtRestWorld && srcRestInv) {
        sb.getWorldQuaternion(qSrcAnimW);
        qDeltaW.multiplyQuaternions(qSrcAnimW, srcRestInv);
        qDeltaW.premultiply(facingDelta).multiply(facingDeltaInv);
        qDesiredW.multiplyQuaternions(qDeltaW, tgtRestWorld);
        tgtWorldMap.set(tb.name, qDesiredW.clone());

        qLocal.copy(parentWorld).invert().multiply(qDesiredW);
        const arr = valuesByBone.get(tb.name)!;
        qLocal.toArray(arr, f * 4);
      } else {
        const pw = new THREE.Quaternion();
        tb.getWorldQuaternion(pw);
        tgtWorldMap.set(tb.name, pw);
      }
    }
  }

  const tracks: THREE.KeyframeTrack[] = [];
  for (const [boneName, values] of valuesByBone.entries()) {
    tracks.push(new THREE.QuaternionKeyframeTrack(`${boneName}.quaternion`, times, values));
  }

  const clip = new THREE.AnimationClip(`${rawClip.name}_${cacheKey}`, duration, tracks);
  retargetedClipCache.set(cacheKey, clip);
  return clip;
}

function getNeutralFacing(url: string): number {
  return url.toLowerCase().includes("soldier") ? Math.PI : 0;
}

async function buildCharacterActions(
  char: Character3DConfig,
  targetGltf: GLTF,
  mixer: THREE.AnimationMixer
): Promise<Partial<Record<SharedAnimationKey, THREE.AnimationAction>>> {
  const [soldierGltf, xbotGltf, michelleGltf] = await Promise.all([
    loadRawGLTF("/models/characters/Soldier.glb"),
    loadRawGLTF("/models/characters/Xbot.glb"),
    loadRawGLTF("/models/characters/Michelle.glb"),
  ]);

  const actions: Partial<Record<SharedAnimationKey, THREE.AnimationAction>> = {};
  const tgtFacing = getNeutralFacing(char.modelUrl);

  const registerNative = (key: SharedAnimationKey, clipNames: string[]) => {
    const clip = targetGltf.animations.find((c) =>
      clipNames.some((n) => c.name.toLowerCase() === n.toLowerCase())
    );
    if (!clip) return false;
    const prepared = normalizeNativeClip(clip);
    prepared.name = key;
    const act = mixer.clipAction(prepared);
    act.setLoop(THREE.LoopRepeat, Infinity);
    actions[key] = act;
    return true;
  };

  registerNative("idle", ["idle"]);
  registerNative("walk", ["walk"]);
  registerNative("run", ["run"]);
  registerNative("sneak", ["sneak_pose"]);
  registerNative("agree", ["agree"]);
  registerNative("victory", ["sambadance", "victory"]);

  const tryRetarget = (
    key: SharedAnimationKey,
    sourceGltf: GLTF,
    sourceUrl: string,
    clipCandidateNames: string[]
  ) => {
    if (actions[key]) return;
    const rawClip = sourceGltf.animations.find((c) =>
      clipCandidateNames.some((n) => c.name.toLowerCase() === n.toLowerCase())
    );
    if (!rawClip) return;

    const prepared = retargetWorldDeltaClip(
      targetGltf.scene,
      tgtFacing,
      sourceGltf.scene,
      getNeutralFacing(sourceUrl),
      rawClip,
      `${char.modelUrl}__${key}`
    );
    const act = mixer.clipAction(prepared);
    act.setLoop(THREE.LoopRepeat, Infinity);
    actions[key] = act;
  };

  tryRetarget("idle", xbotGltf, "/models/characters/Xbot.glb", ["idle"]);
  tryRetarget("walk", xbotGltf, "/models/characters/Xbot.glb", ["walk"]);
  tryRetarget("run", xbotGltf, "/models/characters/Xbot.glb", ["run"]);
  tryRetarget("sneak", xbotGltf, "/models/characters/Xbot.glb", ["sneak_pose"]);
  tryRetarget("agree", xbotGltf, "/models/characters/Xbot.glb", ["agree"]);
  tryRetarget("victory", michelleGltf, "/models/characters/Michelle.glb", ["SambaDance"]);
  tryRetarget("idle", soldierGltf, "/models/characters/Soldier.glb", ["Idle"]);

  return actions;
}

let cachedToonGradient: THREE.DataTexture | null = null;
function getStylizedToonGradient(): THREE.DataTexture {
  if (cachedToonGradient) return cachedToonGradient;
  // Crisp 4-band stylized gradient map so low-poly models get clean game-like cel shading
  const colors = new Uint8Array([88, 88, 88, 255, 148, 148, 148, 255, 208, 208, 208, 255, 255, 255, 255, 255]);
  const tex = new THREE.DataTexture(colors, 4, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  cachedToonGradient = tex;
  return tex;
}

export async function loadMixamoCharacter(
  char: Character3DConfig
): Promise<LoadedMixamoCharacter> {
  const characterGltf = await loadRawGLTF(char.modelUrl);
  const model = SkeletonUtils.clone(characterGltf.scene);
  const toonGrad = getStylizedToonGradient();
  const accent = new THREE.Color(char.accentHex || "#10b981");

  let meshCount = 0;
  model.traverse((node) => {
    const mesh = node as THREE.Mesh;
    if (mesh.isMesh) {
      meshCount += 1;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;

      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      const stylizedMats = mats.map((mat) => {
        if (!mat) return mat;
        const std = mat as THREE.MeshStandardMaterial;
        const baseColor = std.color ? std.color.clone() : new THREE.Color(0xffffff);
        // Stylize outfit hue gently toward character accent color for clear visual identity
        const blendFactor = char.id === "tanvir-striker" ? 0.34 : char.id === "aria-vanguard" ? 0.22 : 0.25;
        baseColor.lerp(accent, blendFactor);

        return new THREE.MeshToonMaterial({
          color: baseColor,
          map: std.map || null,
          gradientMap: toonGrad,
          emissive: accent,
          emissiveIntensity: 0.08,
        });
      });
      mesh.material = Array.isArray(mesh.material) ? stylizedMats : stylizedMats[0];
    }
  });

  if (meshCount === 0) {
    throw new Error(`Character model "${char.modelUrl}" contains no renderable meshes.`);
  }

  const root = new THREE.Group();
  model.rotation.set(0, char.facingRotationY, 0);
  model.scale.setScalar(char.nativeScale);
  root.add(model);

  const mixer = new THREE.AnimationMixer(model);
  const actions = await buildCharacterActions(char, characterGltf, mixer);

  let currentState: SharedAnimationKey = "idle";
  const initialAction = actions.idle || Object.values(actions)[0];
  if (initialAction) {
    initialAction.reset().play();
    mixer.update(0.02);
  }

  // Ground alignment based on actual posed bounds so character feet touch y = 0 cleanly
  root.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(model);
  if (Number.isFinite(bounds.min.y)) {
    model.position.y -= bounds.min.y;
  }

  const fadeTo = (nextState: SharedAnimationKey, duration = 0.25) => {
    if (nextState === currentState) return;
    const prevAction = actions[currentState];
    const nextAction = actions[nextState] || actions.idle;
    if (!nextAction) return;

    nextAction.reset();
    nextAction.setEffectiveTimeScale(1);
    nextAction.setEffectiveWeight(1);
    nextAction.fadeIn(duration);
    nextAction.play();

    if (prevAction && prevAction !== nextAction) {
      prevAction.fadeOut(duration);
    }

    currentState = nextState;
  };

  const dispose = () => {
    mixer.stopAllAction();
  };

  return {
    root,
    mixer,
    actions,
    get currentState() {
      return currentState;
    },
    fadeTo,
    dispose,
  };
}
