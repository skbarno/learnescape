import * as THREE from "three";
import { GLTFLoader, GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import * as SkeletonUtils from "three/examples/jsm/utils/SkeletonUtils.js";
import {
  Character3DConfig,
  SHARED_ANIMATION_SOURCES,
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

type SharedClipMap = Partial<
  Record<SharedAnimationKey, { clip: THREE.AnimationClip; sourceUrl: string }>
>;

const gltfCache = new Map<string, Promise<GLTF>>();
const sharedClipsCache: {
  promise: Promise<SharedClipMap> | null;
} = { promise: null };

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

/**
 * Strips translation keyframes from cross-character Mixamo clips so shared
 * animations never shift a character's hips/feet off the stage floor.
 */
function buildRetargetedClip(
  sourceClip: THREE.AnimationClip,
  targetName: string,
  keepHipsPosition: boolean
): THREE.AnimationClip {
  const cloned = sourceClip.clone();
  cloned.name = targetName;
  cloned.tracks = cloned.tracks.filter((track) => {
    if (track.name.endsWith(".scale")) return false;
    if (track.name.endsWith(".position") && !keepHipsPosition) {
      return false;
    }
    return true;
  });
  return cloned;
}

async function getSharedAnimationClips(): Promise<SharedClipMap> {
  if (!sharedClipsCache.promise) {
    sharedClipsCache.promise = (async (): Promise<SharedClipMap> => {
      const result: SharedClipMap = {};

      await Promise.all(
        SHARED_ANIMATION_SOURCES.map(async (source) => {
          const gltf = await loadRawGLTF(source.url);
          (Object.entries(source.clipMap) as [SharedAnimationKey, string][]).forEach(
            ([key, clipName]) => {
              const found = gltf.animations.find(
                (c) => c.name.toLowerCase() === clipName.toLowerCase()
              );
              if (found) {
                result[key] = { clip: found, sourceUrl: source.url };
              }
            }
          );
        })
      );

      return result;
    })().catch((err) => {
      sharedClipsCache.promise = null;
      throw err;
    });
  }
  return sharedClipsCache.promise;
}

export async function loadMixamoCharacter(
  char: Character3DConfig
): Promise<LoadedMixamoCharacter> {
  const [characterGltf, sharedClips] = await Promise.all([
    loadRawGLTF(char.modelUrl),
    getSharedAnimationClips(),
  ]);

  // Official Three.js SkeletonUtils clone preserves exact bindMatrix & bone inverses
  const model = SkeletonUtils.clone(characterGltf.scene);

  let meshCount = 0;
  model.traverse((node) => {
    const mesh = node as THREE.Mesh;
    if (mesh.isMesh) {
      meshCount += 1;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;

      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((mat) => {
        if (mat && "envMapIntensity" in mat) {
          (mat as THREE.MeshStandardMaterial).envMapIntensity = 1.35;
          mat.needsUpdate = true;
        }
      });
    }
  });

  if (meshCount === 0) {
    throw new Error(`Character model "${char.modelUrl}" contains no renderable meshes.`);
  }

  // Orient facing camera (+Z) and apply verified native human-scale multiplier (~1.8m)
  const root = new THREE.Group();
  model.rotation.y = char.facingRotationY;
  model.scale.setScalar(char.nativeScale);
  root.add(model);

  const mixer = new THREE.AnimationMixer(model);
  const actions: Partial<Record<SharedAnimationKey, THREE.AnimationAction>> = {};

  (Object.entries(sharedClips) as [
    SharedAnimationKey,
    { clip: THREE.AnimationClip; sourceUrl: string }
  ][]).forEach(([key, entry]) => {
    const isSameSource = entry.sourceUrl === char.modelUrl;
    const preparedClip = buildRetargetedClip(entry.clip, key, isSameSource);
    const action = mixer.clipAction(preparedClip);
    action.setLoop(THREE.LoopRepeat, Infinity);
    actions[key] = action;
  });

  // Also bind native animations matching idle/walk/run if present on model itself
  characterGltf.animations.forEach((clip) => {
    const lower = clip.name.toLowerCase();
    if (lower === "idle" && !actions.idle) {
      actions.idle = mixer.clipAction(clip);
    } else if (lower === "walk" && !actions.walk) {
      actions.walk = mixer.clipAction(clip);
    } else if (lower === "run" && !actions.run) {
      actions.run = mixer.clipAction(clip);
    }
  });

  let currentState: SharedAnimationKey = "idle";
  const initialAction = actions.idle || Object.values(actions)[0];
  if (initialAction) {
    initialAction.reset().play();
    mixer.update(0.016);
  }

  const fadeTo = (nextState: SharedAnimationKey, duration = 0.35) => {
    if (nextState === currentState) return;
    const prevAction = actions[currentState];
    const nextAction = actions[nextState];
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
