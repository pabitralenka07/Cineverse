"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { MOVIES, Movie } from "@/lib/movies";
import {
  getFloorScanlinesTexture,
  getLabelTexture,
  getPosterTexture,
  getReflectionAlphaMap,
} from "@/lib/posterTextures";

const AUTO_ADVANCE_MS = 5200;
const RING_RADIUS = 11.0;

/** Ordered so the initial view mirrors home.png: VIKRAM · LEO · COOLIE · VARANASI · TOXIC · JAILER 2 · RAMAYANA */
const BASE_ORDER = [
  "vikram",
  "leo",
  "coolie",
  "varanasi",
  "toxic",
  "jailer-2",
  "ramayana",
  "war-2",
  "empuraan",
];

function normalizeAngle(a: number): number {
  const twoPi = Math.PI * 2;
  return ((((a + Math.PI) % twoPi) + twoPi) % twoPi) - Math.PI;
}

/** Adapts FOV on narrow/portrait mobile viewports so center + adjacent posters stay framed */
function ResponsiveCamera() {
  const { camera, size } = useThree();
  useEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    const aspect = size.width / Math.max(size.height, 1);
    persp.fov = aspect < 0.85 ? 64 : aspect < 1.2 ? 56 : 52;
    persp.position.z = aspect < 0.85 ? 1.8 : 2.6;
    persp.updateProjectionMatrix();
  }, [camera, size.width, size.height]);
  return null;
}

interface ScreenMeshProps {
  movie: Movie;
  index: number;
  total: number;
  angleRef: React.MutableRefObject<number>;
  activeSlot: number;
  onSelect: (index: number) => void;
}

function PanoramaScreen({
  movie,
  index,
  total,
  angleRef,
  activeSlot,
  onSelect,
}: ScreenMeshProps) {
  const groupRef = useRef<THREE.Group>(null);
  const matRef = useRef<THREE.MeshBasicMaterial>(null);
  const reflMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const glowMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const posterTexture = useMemo(() => getPosterTexture(movie), [movie]);
  const labelTexture = useMemo(
    () => getLabelTexture(movie.title, isFrontColor(index === activeSlot)),
    [movie.title, index, activeSlot]
  );
  const reflAlpha = useMemo(() => getReflectionAlphaMap(), []);

  const step = (Math.PI * 2) / total;
  const baseAngle = index * step;
  const isFront = index === activeSlot;

  useFrame(() => {
    const group = groupRef.current;
    if (!group) return;

    const rel = normalizeAngle(baseAngle - angleRef.current);

    if (Math.abs(rel) > 1.05) {
      group.visible = false;
      return;
    }
    group.visible = true;

    const x = Math.sin(rel) * RING_RADIUS;
    const z = -Math.cos(rel) * RING_RADIUS;

    group.position.set(x, -0.08, z);
    group.rotation.y = -rel * 0.85;

    const focus = Math.max(0, 1 - Math.abs(rel) / 0.35);
    const scale = 1.0 + focus * 0.04;
    group.scale.setScalar(scale);

    if (matRef.current) {
      const brightness = 0.44 + 0.56 * Math.pow(Math.max(0, Math.cos(rel * 1.15)), 1.35);
      matRef.current.color.setRGB(brightness, brightness, brightness);
    }

    if (reflMatRef.current) {
      reflMatRef.current.opacity = 0.38 * Math.pow(Math.max(0, Math.cos(rel * 1.05)), 1.2);
    }

    if (glowMatRef.current) {
      glowMatRef.current.opacity = isFront ? 0.55 : 0.0;
    }
  });

  return (
    <group
      ref={groupRef}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(index);
      }}
      onPointerOver={() => {
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    >
      {/* Floating title above screen */}
      <mesh position={[0, 1.94, 0]}>
        <planeGeometry args={[2.1, 0.4]} />
        <meshBasicMaterial map={labelTexture} transparent toneMapped={false} />
      </mesh>

      {/* Warm golden aura behind front screen */}
      <mesh position={[0, 0, -0.05]}>
        <planeGeometry args={[2.46, 3.62]} />
        <meshBasicMaterial
          ref={glowMatRef}
          color="#f5b82e"
          transparent
          opacity={0}
        />
      </mesh>

      {/* Main movie poster */}
      <mesh renderOrder={2}>
        <planeGeometry args={[2.24, 3.36]} />
        <meshBasicMaterial ref={matRef} map={posterTexture} toneMapped={false} />
      </mesh>

      {/* Glossy mirror reflection rendered cleanly above floor scanlines */}
      <mesh position={[0, -3.44, 0]} scale={[1, -1, 1]} renderOrder={3}>
        <planeGeometry args={[2.24, 3.36]} />
        <meshBasicMaterial
          ref={reflMatRef}
          map={posterTexture}
          alphaMap={reflAlpha}
          side={THREE.DoubleSide}
          transparent
          opacity={0.34}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

function isFrontColor(isFront: boolean): string {
  return isFront ? "#ffffff" : "#94a3b8";
}

interface RingRigProps {
  ringMovies: Movie[];
  targetSlot: number;
  isDraggingRef: React.MutableRefObject<boolean>;
  dragDeltaRef: React.MutableRefObject<number>;
  onActiveChange: (slot: number) => void;
  onSelectScreen: (slot: number) => void;
}

function PanoramaRingRig({
  ringMovies,
  targetSlot,
  isDraggingRef,
  dragDeltaRef,
  onActiveChange,
  onSelectScreen,
}: RingRigProps) {
  const step = (Math.PI * 2) / ringMovies.length;
  const angleRef = useRef(targetSlot * step);
  const velocityRef = useRef(0);
  const lastReportedRef = useRef(targetSlot);
  const skyMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const targetSkyColor = useMemo(() => new THREE.Color(), []);
  const floorTex = useMemo(() => getFloorScanlinesTexture(), []);

  const starGeo = useMemo(() => {
    const count = 260;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = Math.sin(i * 12.9898) * 18;
      positions[i * 3 + 1] = 1.4 + Math.abs(Math.cos(i * 78.233)) * 6.5;
      positions[i * 3 + 2] = -12 - ((i * 7) % 10);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return g;
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    if (isDraggingRef.current) {
      const deltaAngle = dragDeltaRef.current * 0.0028;
      dragDeltaRef.current = 0;
      angleRef.current += deltaAngle;
      velocityRef.current = deltaAngle / Math.max(dt, 0.008);
    } else if (Math.abs(velocityRef.current) > 0.05) {
      angleRef.current += velocityRef.current * dt;
      velocityRef.current *= Math.pow(0.05, dt);
      const nearest = Math.round(angleRef.current / step);
      const wrapped = ((nearest % ringMovies.length) + ringMovies.length) % ringMovies.length;
      if (wrapped !== lastReportedRef.current) {
        lastReportedRef.current = wrapped;
        onActiveChange(wrapped);
      }
    } else {
      velocityRef.current = 0;
      const desired = targetSlot * step;
      const diff = normalizeAngle(desired - angleRef.current);
      angleRef.current += diff * Math.min(1, dt * 8);
      lastReportedRef.current = targetSlot;
    }

    const activeMovie = ringMovies[lastReportedRef.current] ?? ringMovies[0];
    if (skyMatRef.current && activeMovie) {
      targetSkyColor.set(activeMovie.palette.sky);
      skyMatRef.current.color.lerp(targetSkyColor, Math.min(1, dt * 4));
    }
  });

  return (
    <>
      <ResponsiveCamera />
      <color attach="background" args={["#05070d"]} />
      <fog attach="fog" args={["#05070d", 14, 30]} />

      {/* Top sky dome behind CINEVERSE */}
      <mesh position={[0, 4.6, -11.8]}>
        <circleGeometry args={[3.5, 64]} />
        <meshBasicMaterial ref={skyMatRef} color="#4e80b8" transparent opacity={0.65} />
      </mesh>

      {/* Soft projector cone widening downward toward front screen */}
      <mesh position={[0, 0.9, -11.7]}>
        <coneGeometry args={[4.4, 7.8, 48, 1, true]} />
        <meshBasicMaterial color="#e2e8f0" transparent opacity={0.055} side={THREE.DoubleSide} />
      </mesh>

      <points geometry={starGeo}>
        <pointsMaterial color="#ffffff" size={0.05} transparent opacity={0.65} />
      </points>

      {/* Glossy dark floor with horizontal scanlines (sits behind reflections via renderOrder) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.8, -4]} renderOrder={1}>
        <planeGeometry args={[52, 32]} />
        <meshBasicMaterial map={floorTex} transparent opacity={0.72} depthWrite={false} />
      </mesh>

      {ringMovies.map((movie, idx) => (
        <PanoramaScreen
          key={`${movie.id}-${idx}`}
          movie={movie}
          index={idx}
          total={ringMovies.length}
          angleRef={angleRef}
          activeSlot={lastReportedRef.current}
          onSelect={onSelectScreen}
        />
      ))}
    </>
  );
}

export function PanoramaHero() {
  const router = useRouter();

  const { baseMovies, ringMovies } = useMemo(() => {
    const ordered = BASE_ORDER.map((id) => MOVIES.find((m) => m.id === id)).filter(
      (m): m is Movie => Boolean(m)
    );
    const tiled: Movie[] = [];
    for (let i = 0; i < 27; i++) {
      tiled.push(ordered[i % ordered.length]);
    }
    return { baseMovies: ordered, ringMovies: tiled };
  }, []);

  const [activeSlot, setActiveSlot] = useState(3);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const lastXRef = useRef(0);
  const dragDeltaRef = useRef(0);
  const totalDraggedRef = useRef(0);

  const activeMovie = ringMovies[activeSlot] ?? baseMovies[0];
  const displayIndex = activeSlot % baseMovies.length;

  const stepTo = useCallback(
    (delta: number) => {
      setActiveSlot((prev) => (prev + delta + ringMovies.length) % ringMovies.length);
      setProgress(0);
    },
    [ringMovies.length]
  );

  useEffect(() => {
    if (isPaused) return;
    let frameId = 0;
    let last = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      if (!isDraggingRef.current) {
        elapsed += dt;
        setProgress(Math.min(1, elapsed / AUTO_ADVANCE_MS));
        if (elapsed >= AUTO_ADVANCE_MS) {
          elapsed = 0;
          setActiveSlot((prev) => (prev + 1) % ringMovies.length);
        }
      }
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [activeSlot, ringMovies.length, isPaused]);

  const handleSelectScreen = useCallback(
    (slot: number) => {
      if (totalDraggedRef.current > 8) return;
      if (slot === activeSlot) {
        router.push(`/movie/${ringMovies[slot].id}`);
      } else {
        setActiveSlot(slot);
        setProgress(0);
      }
    },
    [activeSlot, ringMovies, router]
  );

  return (
    <section
      className="relative h-[calc(100vh-4rem)] min-h-[580px] max-h-[820px] w-full overflow-hidden bg-[#05070d] select-none"
      onPointerDown={(e) => {
        isDraggingRef.current = true;
        setIsPaused(true);
        dragStartXRef.current = e.clientX;
        lastXRef.current = e.clientX;
        totalDraggedRef.current = 0;
      }}
      onPointerMove={(e) => {
        if (!isDraggingRef.current) return;
        const dx = e.clientX - lastXRef.current;
        lastXRef.current = e.clientX;
        dragDeltaRef.current += -dx;
        totalDraggedRef.current += Math.abs(e.clientX - dragStartXRef.current);
      }}
      onPointerUp={() => {
        isDraggingRef.current = false;
        setIsPaused(false);
      }}
      onPointerLeave={() => {
        isDraggingRef.current = false;
        setIsPaused(false);
      }}
    >
      {/* Top Hero Title */}
      <div className="pointer-events-none absolute inset-x-0 top-7 z-20 flex flex-col items-center text-center px-4">
        <h1 className="font-display text-4xl sm:text-5xl tracking-[0.06em] text-white drop-shadow">
          CINE<span className="text-[#f5b82e]">VERSE</span>
        </h1>
        <p className="mt-1 text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.3em] text-white/65">
          Drag to explore · Tap a screen to book
        </p>
      </div>

      {/* 3D Canvas */}
      <div className="h-full w-full touch-pan-y">
        <Canvas camera={{ position: [0, 0.2, 2.6], fov: 52 }} dpr={[1, 1.75]}>
          <PanoramaRingRig
            ringMovies={ringMovies}
            targetSlot={activeSlot}
            isDraggingRef={isDraggingRef}
            dragDeltaRef={dragDeltaRef}
            onActiveChange={setActiveSlot}
            onSelectScreen={handleSelectScreen}
          />
        </Canvas>
      </div>

      {/* Bottom HUD */}
      <div className="pointer-events-none absolute inset-x-0 bottom-5 z-20 flex items-center justify-center gap-3 px-4">
        <button
          type="button"
          onClick={() => stepTo(-1)}
          aria-label="Previous featured movie"
          className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white/80 backdrop-blur-md hover:border-white/35 hover:text-white transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="pointer-events-auto relative w-full max-w-md overflow-hidden rounded-2xl border border-white/15 bg-[#0c0e15]/90 px-4 py-3.5 shadow-2xl backdrop-blur-xl">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#f5b82e]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#f5b82e]" />
                {activeMovie.releaseBadge ?? "NOW SHOWING"}
              </div>
              <h2 className="mt-0.5 truncate font-display text-2xl sm:text-3xl tracking-wide text-white">
                {activeMovie.title}
              </h2>
              <p className="truncate text-xs text-white/65">
                <span className="mr-1.5 rounded border border-white/20 px-1 py-0.5 text-[10px] text-white/80">
                  {activeMovie.certification}
                </span>
                {activeMovie.primaryLanguage} · {activeMovie.genres.join(", ")} ·{" "}
                {activeMovie.runtime} ·{" "}
                <span className="text-[#f5b82e]">★ {activeMovie.rating.toFixed(1)}</span>
              </p>
            </div>

            <div className="flex shrink-0 flex-col items-end gap-2">
              <span className="text-[11px] font-mono text-white/55">
                <strong className="text-white">{String(displayIndex + 1).padStart(2, "0")}</strong> /{" "}
                {String(baseMovies.length).padStart(2, "0")}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => router.push(`/movie/${activeMovie.id}`)}
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/10 transition-colors"
                >
                  <Play className="h-3 w-3 fill-current" />
                  Trailer
                </button>
                <button
                  type="button"
                  onClick={() => router.push(`/movie/${activeMovie.id}`)}
                  className="rounded-full bg-[#f5b82e] px-4 py-1.5 text-xs font-bold text-black hover:bg-[#f7c654] transition-colors"
                >
                  {activeMovie.preBooking ? "Pre-book" : "Book"}
                </button>
              </div>
            </div>
          </div>

          <div className="absolute inset-x-0 bottom-0 h-[2px] bg-white/10">
            <div
              className="h-full bg-[#f5b82e] transition-[width] duration-75"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => stepTo(1)}
          aria-label="Next featured movie"
          className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white/80 backdrop-blur-md hover:border-white/35 hover:text-white transition-colors"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
}
