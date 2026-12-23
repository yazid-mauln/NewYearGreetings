"use client";

import { gsap } from "gsap";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { assetPath } from "../lib/asset-path";
import { idleState, prefersReducedMotion } from "../lib/motion-engine";
import { playNootNoot } from "../lib/sound-engine";

export interface FbxTextureSet {
  map: string;
  normalMap?: string;
  roughnessMap?: string;
}

export interface Pingu3DViewerProps {
  modelPath: "/models/pingu.glb" | "/models/pingu2.glb" | "/models/pingu3.fbx";
  fbxTextures?: FbxTextureSet;
  speechQuotes?: string[];
  voiceVariant?: "pingu" | "pinga";
  /** When true, speech bubble stays hidden until Pingu is clicked/tapped */
  showBubbleOnlyOnTap?: boolean;
  className?: string;
  heightClassName?: string;
  maxWidthClassName?: string;
  cameraZ?: number;
}

export function Pingu3DViewer({
  modelPath,
  fbxTextures,
  speechQuotes = ["Noot noot! Happy 2027, Helena!"],
  voiceVariant = "pingu",
  showBubbleOnlyOnTap = false,
  className = "",
  heightClassName = "h-[210px] sm:h-[235px]",
  maxWidthClassName = "max-w-[260px]",
  cameraZ = 3.6,
}: Pingu3DViewerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const bounceRef = useRef(0);
  const isVisibleRef = useRef(true);
  const hideTimerRef = useRef<number | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [bubbleVisible, setBubbleVisible] = useState(!showBubbleOnlyOnTap);
  const [bubblePop, setBubblePop] = useState(false);

  const texMap = fbxTextures?.map;
  const texNormal = fbxTextures?.normalMap;
  const texRoughness = fbxTextures?.roughnessMap;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let renderer: THREE.WebGLRenderer | null = null;
    let controls: OrbitControls | null = null;
    let loadedRoot: THREE.Group | null = null;
    let mixer: THREE.AnimationMixer | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let visibilityObserver: IntersectionObserver | null = null;
    const extraTextures: THREE.Texture[] = [];

    const scene = new THREE.Scene();

    const initialW = Math.max(container.clientWidth, 240);
    const initialH = Math.max(container.clientHeight, 220);

    const camera = new THREE.PerspectiveCamera(34, initialW / initialH, 0.1, 100);
    camera.position.set(0, 0.28, cameraZ);

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      queueMicrotask(() => {
        if (!disposed) setLoadError(true);
      });
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initialW, initialH);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setClearColor(0x000000, 0);

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const hemiLight = new THREE.HemisphereLight(0xfffaf0, 0xe8d0d0, 1.6);
    hemiLight.position.set(0, 5, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff3de, 1.85);
    keyLight.position.set(3.2, 4.5, 4.2);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffd7df, 1.0);
    rimLight.position.set(-3.4, 2.2, -2.6);
    scene.add(rimLight);

    const fillLight = new THREE.AmbientLight(0xfdf5e6, 0.65);
    scene.add(fillLight);

    const shadowGeo = new THREE.CircleGeometry(0.68, 32);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x5c4738,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    });
    const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = -1.03;
    scene.add(shadowDisc);

    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minPolarAngle = Math.PI * 0.32;
    controls.maxPolarAngle = Math.PI * 0.64;

    const pivot = new THREE.Group();
    scene.add(pivot);

    const isFbx = modelPath.toLowerCase().endsWith(".fbx");

    // Pre-build shared PBR clay material when FBX texture maps are supplied
    let pbrFbxMaterial: THREE.MeshStandardMaterial | null = null;
    if (isFbx && texMap) {
      const texLoader = new THREE.TextureLoader();
      const colorTex = texLoader.load(assetPath(texMap));
      colorTex.colorSpace = THREE.SRGBColorSpace;
      colorTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      extraTextures.push(colorTex);

      let normalTex: THREE.Texture | undefined;
      if (texNormal) {
        normalTex = texLoader.load(assetPath(texNormal));
        normalTex.wrapS = THREE.RepeatWrapping;
        normalTex.wrapT = THREE.RepeatWrapping;
        normalTex.repeat.set(3, 3);
        extraTextures.push(normalTex);
      }

      let roughTex: THREE.Texture | undefined;
      if (texRoughness) {
        roughTex = texLoader.load(assetPath(texRoughness));
        roughTex.wrapS = THREE.RepeatWrapping;
        roughTex.wrapT = THREE.RepeatWrapping;
        roughTex.repeat.set(3, 3);
        extraTextures.push(roughTex);
      }

      pbrFbxMaterial = new THREE.MeshStandardMaterial({
        map: colorTex,
        normalMap: normalTex,
        normalScale: new THREE.Vector2(0.45, 0.45),
        roughnessMap: roughTex,
        roughness: 0.92,
        metalness: 0.02,
      });
    }

    const mountModel = (
      model: THREE.Object3D,
      animations?: THREE.AnimationClip[]
    ) => {
      if (disposed) return;

      model.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.castShadow = true;
          mesh.receiveShadow = true;

          if (pbrFbxMaterial) {
            mesh.material = pbrFbxMaterial;
            return;
          }

          const mats = Array.isArray(mesh.material)
            ? mesh.material
            : [mesh.material];
          mats.forEach((mat) => {
            if (!mat) return;
            if ("map" in mat && mat.map) {
              (mat.map as THREE.Texture).colorSpace = THREE.SRGBColorSpace;
            }
            mat.needsUpdate = true;
          });
        }
      });

      const box = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const targetHeight = 1.98;
      const scale = targetHeight / maxDim;

      model.scale.setScalar(scale);
      model.position.set(
        -center.x * scale,
        -center.y * scale,
        -center.z * scale
      );

      const scaledBox = new THREE.Box3().setFromObject(model);
      model.position.y -= scaledBox.min.y + 1.01;

      if (animations && animations.length > 0) {
        mixer = new THREE.AnimationMixer(model);
        const action = mixer.clipAction(animations[0]);
        action.play();
      }

      pivot.add(model);
      loadedRoot = pivot;
      setLoaded(true);
    };

    if (isFbx) {
      const fbxLoader = new FBXLoader();
      fbxLoader.load(
        assetPath(modelPath),
        (object) => mountModel(object, object.animations),
        undefined,
        () => {
          if (!disposed) setLoadError(true);
        }
      );
    } else {
      const gltfLoader = new GLTFLoader();
      gltfLoader.load(
        assetPath(modelPath),
        (gltf) => mountModel(gltf.scene, gltf.animations),
        undefined,
        () => {
          if (!disposed) setLoadError(true);
        }
      );
    }

    const handleResize = () => {
      if (!container || !renderer) return;
      const w = Math.max(container.clientWidth, 160);
      const h = Math.max(container.clientHeight, 160);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting;
      },
      { threshold: 0.01 }
    );
    visibilityObserver.observe(container);

    const reducedMotion = prefersReducedMotion();

    const onTick = (timeSec: number, deltaMs: number) => {
      if (disposed || !isVisibleRef.current) return;

      if (mixer && !reducedMotion) {
        mixer.update(Math.min(deltaMs / 1000, 0.05));
      }

      if (loadedRoot) {
        if (bounceRef.current > 0.002) {
          bounceRef.current *= 0.9;
        } else {
          bounceRef.current = 0;
        }

        const hopAmp = showBubbleOnlyOnTap ? 0.14 : 0.26;
        const hop = Math.sin(bounceRef.current * Math.PI) * hopAmp;
        const idleBob = reducedMotion ? 0 : Math.sin(timeSec * 2.1) * 0.032;
        const idleWaddle = reducedMotion ? 0 : Math.sin(timeSec * 1.45) * 0.04;

        loadedRoot.position.y = idleBob + hop;
        loadedRoot.rotation.z = idleWaddle;
        loadedRoot.rotation.y =
          (reducedMotion ? 0 : Math.sin(timeSec * 0.85) * 0.14) +
          idleState.x * 0.48 +
          bounceRef.current * Math.PI * 2;

        const shadowScale = Math.max(0.65, 1 - hop * 0.9);
        shadowDisc.scale.setScalar(shadowScale);
      }

      controls?.update();
      renderer?.render(scene, camera);
    };

    gsap.ticker.add(onTick);

    return () => {
      disposed = true;
      gsap.ticker.remove(onTick);
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
      mixer?.stopAllAction();
      resizeObserver?.disconnect();
      visibilityObserver?.disconnect();
      controls?.dispose();
      extraTextures.forEach((t) => t.dispose());
      pbrFbxMaterial?.dispose();

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material?.dispose();
          }
        }
      });

      renderer?.dispose();
      if (renderer?.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [modelPath, texMap, texNormal, texRoughness, cameraZ, showBubbleOnlyOnTap]);

  const handleTapPingu = () => {
    bounceRef.current = 1;
    playNootNoot(voiceVariant);
    setQuoteIdx((prev) =>
      bubbleVisible ? (prev + 1) % speechQuotes.length : prev
    );
    setBubbleVisible(true);
    setBubblePop(true);
    window.setTimeout(() => setBubblePop(false), 380);

    if (showBubbleOnlyOnTap) {
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = window.setTimeout(() => {
        setBubbleVisible(false);
      }, 2800);
    }
  };

  return (
    <div className={`relative w-full flex flex-col items-center ${className}`}>
      <div
        aria-live="polite"
        className={`mb-2 sm:mb-3 min-h-[52px] w-full flex items-center justify-center px-4 transition-all duration-300 ${
          bubbleVisible
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-2 pointer-events-none"
        }`}
      >
        <div
          className={`relative max-w-[min(88vw,440px)] rounded-2xl bg-[#FFFDF7]/96 backdrop-blur-sm px-5 py-2 text-center shadow-[0_10px_28px_rgba(74,56,42,0.13)] border border-[#E3D4BC] transition-transform duration-300 ${
            bubblePop ? "scale-105" : "scale-100"
          }`}
        >
          <p className="font-serif italic text-[1.08rem] sm:text-[1.24rem] leading-snug text-[#3D3228]">
            “{speechQuotes[quoteIdx]}”
          </p>
          <span
            aria-hidden="true"
            className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 h-3 w-3 rotate-45 bg-[#FFFDF7] border-r border-b border-[#E3D4BC]"
          />
        </div>
      </div>

      <div
        onClick={handleTapPingu}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleTapPingu();
          }
        }}
        aria-label="Interact with 3D Pingu"
        className={`relative w-full ${maxWidthClassName} ${heightClassName} cursor-grab active:cursor-grabbing select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B86A75] rounded-2xl`}
      >
        <div ref={containerRef} className="h-full w-full" />

        {!loaded && !loadError ? (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 text-[#746758]">
            <span className="h-7 w-7 rounded-full border-2 border-[#D7C9B4] border-t-[#B86A75] animate-spin" />
            <span className="text-[11px] tracking-[0.14em] uppercase">
              Calling Pingu...
            </span>
          </div>
        ) : null}

        {loadError ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-center px-4 text-xs text-[#6B5E51]">
            Pingu is ready to celebrate 2027 with Helena.
          </div>
        ) : null}
      </div>
    </div>
  );
}
