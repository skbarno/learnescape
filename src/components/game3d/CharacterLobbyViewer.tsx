"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import { Character3DConfig, SharedAnimationKey } from "@/lib/characters";
import {
  loadMixamoCharacter,
  LoadedMixamoCharacter,
} from "./MixamoCharacterLoader";
import { AlertCircle } from "lucide-react";

interface CharacterLobbyViewerProps {
  character: Character3DConfig;
  animationState?: SharedAnimationKey;
  heightClass?: string;
  autoRotate?: boolean;
}

export const CharacterLobbyViewer: React.FC<CharacterLobbyViewerProps> = ({
  character,
  animationState = "idle",
  heightClass = "h-[460px] sm:h-[520px]",
  autoRotate = false,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const rigRef = useRef<LoadedMixamoCharacter | null>(null);
  const rotationTargetRef = useRef<number>(0);
  const isDraggingRef = useRef<boolean>(false);
  const lastXRef = useRef<number>(0);

  const [loadStatus, setLoadStatus] = useState<"loading" | "ready" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (rigRef.current) {
      rigRef.current.fadeTo(animationState, 0.35);
    }
  }, [animationState]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let isDisposed = false;
    setLoadStatus("loading");
    setErrorMessage(null);

    const width = container.clientWidth || 500;
    const height = container.clientHeight || 500;

    const scene = new THREE.Scene();

    // Framed cleanly so full character (0..1.82m) + entire circular platform stay inside view
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);
    camera.position.set(0, 1.05, width / height < 0.85 ? 5.45 : 4.75);
    camera.lookAt(0, 0.85, 0);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Load CC0 studio HDRI for realistic IBL reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();
    let envTexture: THREE.Texture | null = null;

    new RGBELoader().load(
      "/hdri/studio_small_09_1k.hdr",
      (hdr) => {
        if (isDisposed) {
          hdr.dispose();
          return;
        }
        envTexture = pmremGenerator.fromEquirectangular(hdr).texture;
        scene.environment = envTexture;
        scene.environmentIntensity = 1.35;
        hdr.dispose();
        pmremGenerator.dispose();
      },
      undefined,
      () => {
        pmremGenerator.dispose();
      }
    );

    // Balanced studio lighting with soft key shadows + warm/cool fill
    const hemiLight = new THREE.HemisphereLight(0xf1f5f9, 0x27272a, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 2.3);
    keyLight.position.set(2.8, 5.2, 3.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 14;
    keyLight.shadow.camera.left = -2.2;
    keyLight.shadow.camera.right = 2.2;
    keyLight.shadow.camera.top = 2.6;
    keyLight.shadow.camera.bottom = -0.6;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const frontFillLight = new THREE.DirectionalLight(0xf8fafc, 1.1);
    frontFillLight.position.set(-1.5, 2.0, 4.5);
    scene.add(frontFillLight);

    const rimLight = new THREE.DirectionalLight(0xe2e8f0, 1.3);
    rimLight.position.set(-2.8, 2.8, -3.0);
    scene.add(rimLight);

    // Stage group rotated smoothly when user drags
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    // Clean brushed slate-metal circular stage platform (non-overlapping Y layers)
    const plinthBase = new THREE.Mesh(
      new THREE.CylinderGeometry(1.02, 1.14, 0.14, 48),
      new THREE.MeshStandardMaterial({
        color: 0x18181b,
        metalness: 0.65,
        roughness: 0.35,
        envMapIntensity: 1.0,
      })
    );
    plinthBase.position.y = -0.08;
    plinthBase.receiveShadow = true;
    stageGroup.add(plinthBase);

    const plinthTopPlate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.96, 0.96, 0.01, 48),
      new THREE.MeshStandardMaterial({
        color: 0x27272a,
        metalness: 0.45,
        roughness: 0.5,
        envMapIntensity: 0.9,
      })
    );
    plinthTopPlate.position.y = -0.005;
    plinthTopPlate.receiveShadow = true;
    stageGroup.add(plinthTopPlate);

    const shadowPlane = new THREE.Mesh(
      new THREE.CircleGeometry(0.95, 48),
      new THREE.ShadowMaterial({ opacity: 0.48 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.003;
    shadowPlane.receiveShadow = true;
    stageGroup.add(shadowPlane);

    const rimRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.025, 0.01, 12, 64),
      new THREE.MeshStandardMaterial({
        color: 0x52525b,
        metalness: 0.85,
        roughness: 0.25,
        envMapIntensity: 1.2,
      })
    );
    rimRing.rotation.x = Math.PI / 2;
    rimRing.position.y = -0.004;
    stageGroup.add(rimRing);

    loadMixamoCharacter(character)
      .then((loaded) => {
        if (isDisposed) {
          loaded.dispose();
          return;
        }
        rigRef.current = loaded;
        stageGroup.add(loaded.root);
        loaded.fadeTo(animationState, 0.25);
        setLoadStatus("ready");
      })
      .catch((err) => {
        if (isDisposed) return;
        setLoadStatus("error");
        setErrorMessage(
          err instanceof Error ? err.message : "Failed to load Mixamo GLB character."
        );
      });

    const clock = new THREE.Clock();
    let frameId = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);

      if (rigRef.current) {
        rigRef.current.mixer.update(dt);
      }

      if (autoRotate && !isDraggingRef.current) {
        rotationTargetRef.current += 0.0035;
      }

      stageGroup.rotation.y += (rotationTargetRef.current - stageGroup.rotation.y) * 0.1;
      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      const aspect = w / h;
      camera.aspect = aspect;
      camera.position.z = aspect < 0.85 ? 5.45 : 4.75;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(handleResize) : null;
    resizeObserver?.observe(container);
    window.addEventListener("resize", handleResize);

    return () => {
      isDisposed = true;
      resizeObserver?.disconnect();
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(frameId);
      if (rigRef.current) {
        rigRef.current.dispose();
        rigRef.current = null;
      }
      if (envTexture) {
        envTexture.dispose();
      }
      renderer.dispose();
    };
  }, [character, autoRotate]);

  const handlePointerDown = (e: React.PointerEvent) => {
    isDraggingRef.current = true;
    lastXRef.current = e.clientX;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;
    rotationTargetRef.current += dx * 0.012;
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  return (
    <div className={`relative w-full ${heightClass} select-none overflow-hidden`}>
      <div
        ref={mountRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="w-full h-full relative z-10 cursor-grab active:cursor-grabbing"
      />

      {loadStatus === "loading" && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div
            aria-label="Preparing 3D stage"
            className="h-9 w-9 animate-spin rounded-full border-2 border-primary/30 border-t-primary"
          />
        </div>
      )}

      {loadStatus === "error" && (
        <div className="absolute inset-4 flex items-center justify-center">
          <div className="p-4 rounded-xl bg-red-950/90 border border-red-500/40 text-red-200 text-xs max-w-sm text-center space-y-2">
            <AlertCircle className="w-5 h-5 text-red-400 mx-auto" />
            <div className="font-semibold">3D Model Load Failed</div>
            <p className="font-mono text-[11px]">{errorMessage}</p>
          </div>
        </div>
      )}
    </div>
  );
};
