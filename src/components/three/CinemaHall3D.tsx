"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import { Movie } from "@/lib/movies";
import {
  getAcousticWallTexture,
  getCarpetTexture,
  getLabelTexture,
  getPosterTexture,
  getVelvetCurtainTexture,
} from "@/lib/posterTextures";
import { AuditoriumLayout, SEAT_CATEGORIES, Seat } from "@/lib/seatEngine";
import {
  CAMERA_PRESETS,
  CameraPresetId,
  clampCameraToHall,
  computeScreenVisibility,
  getSeatPreviewTarget,
} from "@/lib/cameraMath";

interface CinemaHall3DProps {
  movie: Movie;
  layout: AuditoriumLayout;
  selectedSeatIds: string[];
  preset: CameraPresetId;
  previewSeat: Seat | null;
  houseLights: boolean;
  hdMode: boolean;
  onToggleSeat: (seatId: string) => void;
  onHoverSeat: (seat: Seat | null) => void;
}

/**
 * Live 30-second MP4 trailer VideoTexture on the massive stage screen.
 * Fades out and pauses video decoding when the camera looks off-axis
 * (`visibility <= 0.05`) to stay smooth on mobile Safari.
 */
function AnimatedCinemaScreen({
  movie,
  visibilityRef,
}: {
  movie: Movie;
  visibilityRef: React.MutableRefObject<number>;
}) {
  const matRef = useRef<THREE.MeshBasicMaterial>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoTex, setVideoTex] = useState<THREE.VideoTexture | null>(null);
  const fallbackPoster = useMemo(() => getPosterTexture(movie), [movie]);
  const curtainTex = useMemo(() => getVelvetCurtainTexture(), []);

  useEffect(() => {
    const video = document.createElement("video");
    video.src = movie.trailerUrl;
    video.crossOrigin = "anonymous";
    video.loop = true;
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    videoRef.current = video;

    const tex = new THREE.VideoTexture(video);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;

    const handleCanPlay = () => {
      setVideoTex(tex);
      void video.play().catch(() => {});
    };

    video.addEventListener("canplay", handleCanPlay, { once: true });
    void video.play().catch(() => {});

    return () => {
      video.removeEventListener("canplay", handleCanPlay);
      video.pause();
      video.removeAttribute("src");
      video.load();
      tex.dispose();
    };
  }, [movie.trailerUrl]);

  useFrame(() => {
    const vis = visibilityRef.current;
    if (matRef.current) {
      matRef.current.opacity = 0.15 + vis * 0.85;
    }
    const video = videoRef.current;
    if (!video) return;

    if (vis <= 0.05 && !video.paused) {
      video.pause();
    } else if (vis > 0.05 && video.paused && video.readyState >= 2) {
      void video.play().catch(() => {});
    }
  });

  return (
    <group position={[0, 4.35, -12.3]}>
      {/* Screen dark frame */}
      <mesh position={[0, 0, -0.08]}>
        <planeGeometry args={[19.2, 8.2]} />
        <meshStandardMaterial color="#0b0d14" roughness={0.9} />
      </mesh>

      {/* Active 30s MP4 trailer screen */}
      <mesh>
        <planeGeometry args={[18.2, 7.5]} />
        <meshBasicMaterial
          ref={matRef}
          map={videoTex ?? fallbackPoster}
          transparent
          toneMapped={false}
        />
      </mesh>

      {/* Pleated crimson velvet curtains flanking the screen */}
      <mesh position={[-10.4, 0, 0.25]}>
        <planeGeometry args={[2.8, 8.8]} />
        <meshStandardMaterial map={curtainTex} roughness={0.85} />
      </mesh>
      <mesh position={[10.4, 0, 0.25]}>
        <planeGeometry args={[2.8, 8.8]} />
        <meshStandardMaterial map={curtainTex} roughness={0.85} />
      </mesh>

      {/* Stepped stage apron beneath the screen */}
      <mesh position={[0, -4.05, 1.15]}>
        <boxGeometry args={[23.6, 0.55, 2.5]} />
        <meshStandardMaterial color="#592228" roughness={0.78} />
      </mesh>
      <mesh position={[0, -4.35, 1.4]}>
        <boxGeometry args={[23.8, 0.25, 2.9]} />
        <meshStandardMaterial color="#3b161a" roughness={0.85} />
      </mesh>

      {/* Glowing cyan-teal LED strip along front lip of the stage */}
      <mesh position={[0, -3.77, 2.41]}>
        <boxGeometry args={[23.6, 0.06, 0.08]} />
        <meshBasicMaterial color="#45f0df" />
      </mesh>
    </group>
  );
}

interface InstancedSeatsProps {
  seats: Seat[];
  selectedSet: Set<string>;
  onToggle: (seatId: string) => void;
  onHover: (seat: Seat | null) => void;
}

const SEAT_CUSHION_GEO = new THREE.BoxGeometry(0.54, 0.16, 0.48);
const SEAT_BACK_GEO = new THREE.BoxGeometry(0.52, 0.48, 0.12);
const SEAT_HEADREST_GEO = new THREE.BoxGeometry(0.42, 0.18, 0.12);
const SEAT_ARM_GEO = new THREE.BoxGeometry(0.08, 0.22, 0.46);
const SEAT_BASE_GEO = new THREE.BoxGeometry(0.24, 0.14, 0.24);

function InstancedSeats({
  seats,
  selectedSet,
  onToggle,
  onHover,
}: InstancedSeatsProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const baseRef = useRef<THREE.InstancedMesh>(null);
  const cushionRef = useRef<THREE.InstancedMesh>(null);
  const backRef = useRef<THREE.InstancedMesh>(null);
  const headRef = useRef<THREE.InstancedMesh>(null);
  const armLeftRef = useRef<THREE.InstancedMesh>(null);
  const armRightRef = useRef<THREE.InstancedMesh>(null);

  // Set static transforms once when seat layout changes
  useEffect(() => {
    const dummy = new THREE.Object3D();
    seats.forEach((seat, i) => {
      const [sx, sy, sz] = seat.position;
      const isRecliner = seat.category === "recliner";
      const wx = isRecliner ? 1.18 : 1;
      const wy = isRecliner ? 1.14 : 1;
      const wz = isRecliner ? 1.18 : 1;
      const tilt = isRecliner ? 0.28 : 0.14;

      // Pedestal
      dummy.position.set(sx, sy + 0.07 * wy, sz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(wx, wy, wz);
      dummy.updateMatrix();
      baseRef.current?.setMatrixAt(i, dummy.matrix);

      // Cushion
      dummy.position.set(sx, sy + 0.18 * wy, sz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(wx, wy, wz);
      dummy.updateMatrix();
      cushionRef.current?.setMatrixAt(i, dummy.matrix);

      // Backrest
      dummy.position.set(sx, sy + 0.44 * wy, sz + 0.21 * wz);
      dummy.rotation.set(tilt, 0, 0);
      dummy.scale.set(wx, wy, wz);
      dummy.updateMatrix();
      backRef.current?.setMatrixAt(i, dummy.matrix);

      // Headrest
      dummy.position.set(sx, sy + 0.72 * wy, sz + 0.25 * wz);
      dummy.rotation.set(tilt, 0, 0);
      dummy.scale.set(wx, wy, wz);
      dummy.updateMatrix();
      headRef.current?.setMatrixAt(i, dummy.matrix);

      // Left & right armrests
      dummy.position.set(sx - 0.29 * wx, sy + 0.29 * wy, sz + 0.02 * wz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(wx, wy, wz);
      dummy.updateMatrix();
      armLeftRef.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(sx + 0.29 * wx, sy + 0.29 * wy, sz + 0.02 * wz);
      dummy.updateMatrix();
      armRightRef.current?.setMatrixAt(i, dummy.matrix);
    });

    [baseRef, cushionRef, backRef, headRef, armLeftRef, armRightRef].forEach((r) => {
      if (r.current) r.current.instanceMatrix.needsUpdate = true;
    });
  }, [seats]);

  // Update per-seat colors cleanly on hover / selection change
  useEffect(() => {
    const tmpColor = new THREE.Color();
    seats.forEach((seat, i) => {
      const isSelected = selectedSet.has(seat.id);
      const isHovered = hoveredId === seat.id;
      const hex = seat.sold
        ? "#2c1d1f"
        : isSelected
        ? "#2dd4bf"
        : isHovered
        ? "#ffffff"
        : SEAT_CATEGORIES[seat.category].color;

      tmpColor.set(hex);
      cushionRef.current?.setColorAt(i, tmpColor);
      backRef.current?.setColorAt(i, tmpColor);
      headRef.current?.setColorAt(i, tmpColor);
    });

    [cushionRef, backRef, headRef].forEach((r) => {
      if (r.current && r.current.instanceColor) {
        r.current.instanceColor.needsUpdate = true;
        const mat = r.current.material;
        if (mat instanceof THREE.Material) mat.needsUpdate = true;
      }
    });
  }, [seats, selectedSet, hoveredId]);

  const handlePointer = (instanceId: number | undefined, isClick: boolean) => {
    if (instanceId === undefined) return;
    const seat = seats[instanceId];
    if (!seat) return;
    if (isClick) {
      if (!seat.sold) onToggle(seat.id);
    } else {
      setHoveredId(seat.id);
      onHover(seat);
      document.body.style.cursor = seat.sold ? "not-allowed" : "pointer";
    }
  };

  const handleOut = () => {
    setHoveredId(null);
    onHover(null);
    document.body.style.cursor = "auto";
  };

  return (
    <group>
      <instancedMesh ref={baseRef} args={[SEAT_BASE_GEO, undefined, seats.length]}>
        <meshStandardMaterial color="#121014" roughness={0.85} />
      </instancedMesh>
      <instancedMesh ref={armLeftRef} args={[SEAT_ARM_GEO, undefined, seats.length]}>
        <meshStandardMaterial color="#18151b" roughness={0.72} />
      </instancedMesh>
      <instancedMesh ref={armRightRef} args={[SEAT_ARM_GEO, undefined, seats.length]}>
        <meshStandardMaterial color="#18151b" roughness={0.72} />
      </instancedMesh>
      <instancedMesh
        ref={cushionRef}
        args={[SEAT_CUSHION_GEO, undefined, seats.length]}
        onClick={(e) => {
          e.stopPropagation();
          handlePointer(e.instanceId, true);
        }}
        onPointerMove={(e) => {
          e.stopPropagation();
          handlePointer(e.instanceId, false);
        }}
        onPointerOut={handleOut}
      >
        <meshStandardMaterial roughness={0.5} />
      </instancedMesh>
      <instancedMesh
        ref={backRef}
        args={[SEAT_BACK_GEO, undefined, seats.length]}
        onClick={(e) => {
          e.stopPropagation();
          handlePointer(e.instanceId, true);
        }}
        onPointerMove={(e) => {
          e.stopPropagation();
          handlePointer(e.instanceId, false);
        }}
        onPointerOut={handleOut}
      >
        <meshStandardMaterial roughness={0.48} />
      </instancedMesh>
      <instancedMesh ref={headRef} args={[SEAT_HEADREST_GEO, undefined, seats.length]}>
        <meshStandardMaterial roughness={0.45} />
      </instancedMesh>
    </group>
  );
}

function HallCameraRig({
  preset,
  previewSeat,
  visibilityRef,
}: {
  preset: CameraPresetId;
  previewSeat: Seat | null;
  visibilityRef: React.MutableRefObject<number>;
}) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const animatingRef = useRef(false);
  const goalPosRef = useRef(new THREE.Vector3(...CAMERA_PRESETS.overview.position));
  const goalLookRef = useRef(new THREE.Vector3(...CAMERA_PRESETS.overview.lookAt));
  const tourAngleRef = useRef(0);

  // Ensure initial mount looks cleanly at the overview lookAt point
  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.target.set(...CAMERA_PRESETS.overview.lookAt);
      controlsRef.current.update();
    }
  }, []);

  useEffect(() => {
    if (preset === "tour") {
      animatingRef.current = false;
      return;
    }

    const target =
      preset === "seat" && previewSeat
        ? getSeatPreviewTarget(previewSeat)
        : CAMERA_PRESETS[preset === "seat" ? "overview" : preset];

    const clampedPos = clampCameraToHall(target.position);
    goalPosRef.current.set(...clampedPos);
    goalLookRef.current.set(...target.lookAt);
    animatingRef.current = true;
  }, [preset, previewSeat]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const controls = controlsRef.current;

    if (preset === "tour") {
      tourAngleRef.current += dt * 0.3;
      const raw: [number, number, number] = [
        Math.sin(tourAngleRef.current) * 8.2,
        5.8 + Math.sin(tourAngleRef.current * 0.5) * 1.1,
        3.5 + Math.cos(tourAngleRef.current) * 3.2,
      ];
      const clamped = clampCameraToHall(raw);
      camera.position.lerp(new THREE.Vector3(...clamped), dt * 3);
      if (controls) {
        controls.target.lerp(new THREE.Vector3(0, 2.8, -6.5), dt * 3);
        controls.update();
      }
    } else if (animatingRef.current) {
      const step = Math.min(1, dt * 6);
      camera.position.lerp(goalPosRef.current, step);
      if (controls) {
        controls.target.lerp(goalLookRef.current, step);
        controls.update();
      }
      if (camera.position.distanceTo(goalPosRef.current) < 0.06) {
        animatingRef.current = false;
      }
    } else {
      const clamped = clampCameraToHall([
        camera.position.x,
        camera.position.y,
        camera.position.z,
      ]);
      camera.position.set(...clamped);
    }

    const targetTuple: [number, number, number] = controls
      ? [controls.target.x, controls.target.y, controls.target.z]
      : [0, 2.8, -7];

    visibilityRef.current = computeScreenVisibility(
      [camera.position.x, camera.position.y, camera.position.z],
      targetTuple
    );
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={2.2}
      maxDistance={20}
      maxPolarAngle={Math.PI * 0.49}
      onStart={() => {
        animatingRef.current = false;
      }}
    />
  );
}

export function CinemaHall3D({
  movie,
  layout,
  selectedSeatIds,
  preset,
  previewSeat,
  houseLights,
  hdMode,
  onToggleSeat,
  onHoverSeat,
}: CinemaHall3DProps) {
  const selectedSet = useMemo(() => new Set(selectedSeatIds), [selectedSeatIds]);
  const allSeats = useMemo(() => layout.rows.flatMap((r) => r.seats), [layout]);
  const visibilityRef = useRef(1);

  const wallTex = useMemo(() => getAcousticWallTexture(), []);
  const carpetTex = useMemo(() => getCarpetTexture(), []);
  const exitTex = useMemo(() => getLabelTexture("EXIT", "#dcfce7"), []);

  return (
    <div className="relative h-full w-full bg-[#090a10]">
      <Canvas
        camera={{ position: CAMERA_PRESETS.overview.position, fov: 50 }}
        dpr={hdMode ? [1, 2] : [1, 1.25]}
      >
        <color attach="background" args={["#0a080c"]} />
        <ambientLight intensity={houseLights ? 1.15 : 0.62} />
        <directionalLight
          position={[5, 10, 3]}
          intensity={houseLights ? 1.35 : 0.85}
          color={houseLights ? "#fff7ed" : "#fde8d8"}
        />
        <pointLight position={[0, 8.2, 0]} intensity={houseLights ? 1.4 : 0.7} color="#ffe4d6" />
        <pointLight position={[0, 4.4, -10.0]} intensity={2.2} color={movie.palette.primary} />
        {/* Soft green spill from left EXIT sign */}
        <pointLight position={[-11.2, 4.0, -9.2]} intensity={0.9} distance={5} color="#22c55e" />

        {/* Deep Maroon Carpeted Floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1]}>
          <planeGeometry args={[24.5, 26]} />
          <meshStandardMaterial map={carpetTex} roughness={0.95} />
        </mesh>

        {/* Left & Right Ribbed Acoustic Side Walls */}
        <mesh position={[-12.1, 4.8, -1]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[26, 11]} />
          <meshStandardMaterial map={wallTex} roughness={0.85} />
        </mesh>
        <mesh position={[12.1, 4.8, -1]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[26, 11]} />
          <meshStandardMaterial map={wallTex} roughness={0.85} />
        </mesh>

        {/* Glowing Green EXIT Signs */}
        <group position={[-12.02, 4.0, -9.2]} rotation={[0, Math.PI / 2, 0]}>
          <mesh>
            <planeGeometry args={[0.92, 0.38]} />
            <meshBasicMaterial color="#16a34a" />
          </mesh>
          <mesh position={[0, 0, 0.01]}>
            <planeGeometry args={[0.8, 0.28]} />
            <meshBasicMaterial map={exitTex} transparent toneMapped={false} />
          </mesh>
        </group>
        <group position={[12.02, 4.0, -9.2]} rotation={[0, -Math.PI / 2, 0]}>
          <mesh>
            <planeGeometry args={[0.92, 0.38]} />
            <meshBasicMaterial color="#16a34a" />
          </mesh>
          <mesh position={[0, 0, 0.01]}>
            <planeGeometry args={[0.8, 0.28]} />
            <meshBasicMaterial map={exitTex} transparent toneMapped={false} />
          </mesh>
        </group>

        {/* Elevated Balcony Deck Slab (rows J-O) */}
        <mesh position={[0, 3.6, 6.2]}>
          <boxGeometry args={[24.0, 0.65, 9.2]} />
          <meshStandardMaterial color="#1f1114" roughness={0.88} />
        </mesh>

        {/* Massive Cinema Screen + Velvet Curtains + Stage Apron */}
        <AnimatedCinemaScreen movie={movie} visibilityRef={visibilityRef} />

        {/* Row Labels A..O along left aisle */}
        {layout.rows.map((row) => {
          const firstSeat = row.seats[0];
          if (!firstSeat) return null;
          return (
            <mesh
              key={`lbl-${row.rowLabel}`}
              position={[firstSeat.position[0] - 0.95, firstSeat.position[1] + 0.32, firstSeat.position[2]]}
            >
              <planeGeometry args={[0.85, 0.24]} />
              <meshBasicMaterial
                map={getLabelTexture(row.rowLabel, "#e2e8f0")}
                transparent
                toneMapped={false}
              />
            </mesh>
          );
        })}

        {/* All 360 Auditorium Seats (6 InstancedMesh draw calls total) */}
        <InstancedSeats
          seats={allSeats}
          selectedSet={selectedSet}
          onToggle={onToggleSeat}
          onHover={onHoverSeat}
        />

        <HallCameraRig
          preset={preset}
          previewSeat={previewSeat}
          visibilityRef={visibilityRef}
        />
      </Canvas>
    </div>
  );
}
