import { Seat } from "./seatEngine";

export type CameraPresetId = "overview" | "stage" | "balcony" | "birdseye" | "tour" | "seat";

export interface CameraTarget {
  position: [number, number, number];
  lookAt: [number, number, number];
}

export const HALL_BOUNDS = {
  minX: -11.4,
  maxX: 11.4,
  minY: 0.75,
  maxY: 11.0,
  minZ: -11.4,
  maxZ: 10.6,
  balconySlab: {
    minZ: 2.0,
    maxZ: 10.8,
    bottomY: 3.15,
    topY: 4.0,
  },
};

export const CAMERA_PRESETS: Record<Exclude<CameraPresetId, "tour" | "seat">, CameraTarget> = {
  // Matches the diagonal elevated overview framing of seats-3d.png
  overview: {
    position: [-9.8, 6.2, 2.2],
    lookAt: [1.8, 2.35, -7.8],
  },
  stage: {
    position: [0, 2.2, -9.8],
    lookAt: [0, 3.0, 2.5],
  },
  balcony: {
    position: [0, 6.8, 8.2],
    lookAt: [0, 3.4, -12.2],
  },
  birdseye: {
    position: [0, 10.8, 0.8],
    lookAt: [0, 0.5, -1.2],
  },
};

export function clampCameraToHall(pos: [number, number, number]): [number, number, number] {
  const x = Math.min(HALL_BOUNDS.maxX, Math.max(HALL_BOUNDS.minX, pos[0]));
  let y = Math.min(HALL_BOUNDS.maxY, Math.max(HALL_BOUNDS.minY, pos[1]));
  const z = Math.min(HALL_BOUNDS.maxZ, Math.max(HALL_BOUNDS.minZ, pos[2]));

  // Lower deck slope floor guard
  if (z > -8.8 && z < HALL_BOUNDS.balconySlab.minZ) {
    const t = (z + 8.8) / (HALL_BOUNDS.balconySlab.minZ + 8.8);
    const minSlopeY = 0.85 + t * 2.1;
    if (y < minSlopeY) y = minSlopeY;
  }

  // Balcony slab collision guard
  const slab = HALL_BOUNDS.balconySlab;
  if (z >= slab.minZ && z <= slab.maxZ && y >= slab.bottomY && y <= slab.topY) {
    const midY = (slab.bottomY + slab.topY) / 2;
    y = y >= midY ? slab.topY + 0.15 : slab.bottomY - 0.15;
  }

  return [x, y, z];
}

export function getSeatPreviewTarget(seat: Seat): CameraTarget {
  const [sx, sy, sz] = seat.position;
  return {
    position: clampCameraToHall([sx, sy + 1.05, sz - 0.1]),
    lookAt: [0, 3.8, -12.3],
  };
}

export function computeScreenVisibility(
  camPos: [number, number, number],
  lookTarget: [number, number, number]
): number {
  const toScreen = [-camPos[0], 3.8 - camPos[1], -12.3 - camPos[2]];
  const viewDir = [
    lookTarget[0] - camPos[0],
    lookTarget[1] - camPos[1],
    lookTarget[2] - camPos[2],
  ];

  const lenA = Math.hypot(toScreen[0], toScreen[1], toScreen[2]) || 1;
  const lenB = Math.hypot(viewDir[0], viewDir[1], viewDir[2]) || 1;

  const dot =
    (toScreen[0] * viewDir[0] + toScreen[1] * viewDir[1] + toScreen[2] * viewDir[2]) /
    (lenA * lenB);

  if (dot <= 0.05) return 0;
  if (dot >= 0.45) return 1;
  const t = (dot - 0.05) / 0.4;
  return t * t * (3 - 2 * t);
}
