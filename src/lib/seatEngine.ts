import { createRng, hashSeed } from "./showtimes";

export type SeatCategoryId = "recliner" | "balcony" | "prime" | "classic";

export interface SeatCategoryMeta {
  id: SeatCategoryId;
  label: string;
  description: string;
  price: number;
  color: string;
  rowRange: string;
}

export const SEAT_CATEGORIES: Record<SeatCategoryId, SeatCategoryMeta> = {
  recliner: {
    id: "recliner",
    label: "Royal Recliner",
    description: "Motorised recliners · F&B to seat",
    price: 550,
    color: "#f5b82e",
    rowRange: "N–O (Couple pairs)",
  },
  balcony: {
    id: "balcony",
    label: "Balcony",
    description: "Elevated view · centre aligned",
    price: 320,
    color: "#8b5cf6",
    rowRange: "J–M",
  },
  prime: {
    id: "prime",
    label: "Prime",
    description: "Sweet spot for sound & picture",
    price: 240,
    color: "#22c55e",
    rowRange: "D–I",
  },
  classic: {
    id: "classic",
    label: "Classic",
    description: "Front rows · big screen energy",
    price: 160,
    color: "#3b82f6",
    rowRange: "A–C",
  },
};

export interface Seat {
  id: string;
  rowLabel: string;
  rowIndex: number;
  colIndex: number;
  seatNumber: number;
  category: SeatCategoryId;
  price: number;
  sold: boolean;
  couplePairId?: string;
  position: [number, number, number];
}

export interface HallRow {
  rowLabel: string;
  rowIndex: number;
  category: SeatCategoryId;
  seats: Seat[];
}

export interface AuditoriumLayout {
  rows: HallRow[];
  seatsById: Record<string, Seat>;
  aisleAfterCol: number;
  sweetSpotRowIndex: number;
  countsByCategory: Record<SeatCategoryId, { total: number; available: number }>;
}

const ROW_CONFIG: Array<{ label: string; category: SeatCategoryId; isCouple?: boolean }> = [
  { label: "A", category: "classic" },
  { label: "B", category: "classic" },
  { label: "C", category: "classic" },
  { label: "D", category: "prime" },
  { label: "E", category: "prime" },
  { label: "F", category: "prime" },
  { label: "G", category: "prime" },
  { label: "H", category: "prime" },
  { label: "I", category: "prime" },
  { label: "J", category: "balcony" },
  { label: "K", category: "balcony" },
  { label: "L", category: "balcony" },
  { label: "M", category: "balcony" },
  { label: "N", category: "recliner", isCouple: true },
  { label: "O", category: "recliner", isCouple: true },
];

const COLS_PER_ROW = 24;
// Main center-right aisle between col 15 and col 16 (left/center block: 16 seats, right block: 8 seats)
const AISLE_AFTER_COL = 15;

export function generateAuditorium(seedKey: string, occupancy = 0.28): AuditoriumLayout {
  const rng = createRng(hashSeed(seedKey));
  const rows: HallRow[] = [];
  const seatsById: Record<string, Seat> = {};
  const countsByCategory: Record<SeatCategoryId, { total: number; available: number }> = {
    recliner: { total: 0, available: 0 },
    balcony: { total: 0, available: 0 },
    prime: { total: 0, available: 0 },
    classic: { total: 0, available: 0 },
  };

  ROW_CONFIG.forEach((cfg, rowIndex) => {
    const seats: Seat[] = [];
    const isUpperDeck = cfg.category === "balcony" || cfg.category === "recliner";
    // Screen & stage sit at z = -12..-10. Lower rows A..I step back gently; Balcony J..O sit on elevated deck.
    const zBase = -8.4 + rowIndex * 1.12 + (isUpperDeck ? 1.1 : 0);
    const yBase = isUpperDeck
      ? 4.1 + (rowIndex - 9) * 0.42
      : 0.25 + rowIndex * 0.26;

    const rowOccBias =
      cfg.category === "prime"
        ? occupancy + 0.08
        : cfg.category === "classic"
        ? occupancy - 0.1
        : occupancy;

    for (let col = 0; col < COLS_PER_ROW; col++) {
      const isLeftOfPair = col % 2 === 0;
      const pairIndex = Math.floor(col / 2);
      const couplePairId = cfg.isCouple ? `${cfg.label}-pair-${pairIndex}` : undefined;

      const aisleOffset = col > AISLE_AFTER_COL ? 1.35 : 0;
      const x = (col - (COLS_PER_ROW - 1) / 2) * 0.78 - 0.65 + aisleOffset;

      const centerFactor = 1 - Math.abs(col - 10) / 14;
      const soldProb = Math.min(0.75, Math.max(0.06, rowOccBias + centerFactor * 0.12));

      let sold = false;
      if (cfg.isCouple && !isLeftOfPair) {
        sold = seats[col - 1].sold;
      } else {
        sold = rng() < soldProb;
      }

      const id = `${cfg.label}${col + 1}`;
      const seat: Seat = {
        id,
        rowLabel: cfg.label,
        rowIndex,
        colIndex: col,
        seatNumber: col + 1,
        category: cfg.category,
        price: SEAT_CATEGORIES[cfg.category].price,
        sold,
        couplePairId,
        position: [x, yBase, zBase],
      };

      seats.push(seat);
      seatsById[id] = seat;
      countsByCategory[cfg.category].total += 1;
      if (!sold) countsByCategory[cfg.category].available += 1;
    }

    rows.push({
      rowLabel: cfg.label,
      rowIndex,
      category: cfg.category,
      seats,
    });
  });

  return {
    rows,
    seatsById,
    aisleAfterCol: AISLE_AFTER_COL,
    sweetSpotRowIndex: 6, // Row G (middle of Prime)
    countsByCategory,
  };
}

/**
 * Finds best contiguous seats within a single row without crossing the aisle
 * or splitting couple recliner pairs.
 */
export function findBestSeats(
  layout: AuditoriumLayout,
  quantity: number,
  categoryFilter?: SeatCategoryId | null
): Seat[] {
  if (quantity <= 0) return [];

  let bestWindow: Seat[] = [];
  let bestScore = Number.POSITIVE_INFINITY;
  const centerScreenCol = 11.5;

  for (const row of layout.rows) {
    if (categoryFilter && row.category !== categoryFilter) continue;

    const isCoupleRow = Boolean(row.seats[0]?.couplePairId);
    if (isCoupleRow && quantity % 2 !== 0) continue;

    for (let start = 0; start <= row.seats.length - quantity; start++) {
      const window = row.seats.slice(start, start + quantity);
      if (window.some((s) => s.sold)) continue;

      const crossesAisle =
        window[0].colIndex <= layout.aisleAfterCol &&
        window[window.length - 1].colIndex > layout.aisleAfterCol;
      if (crossesAisle) continue;

      if (isCoupleRow) {
        const firstId = window[0].couplePairId;
        const lastId = window[window.length - 1].couplePairId;
        const prevSeat = row.seats[start - 1];
        const nextSeat = row.seats[start + quantity];
        if (prevSeat?.couplePairId === firstId || nextSeat?.couplePairId === lastId) {
          continue;
        }
      }

      const windowCenterCol = (window[0].colIndex + window[window.length - 1].colIndex) / 2;
      const horizPenalty = (Math.abs(windowCenterCol - centerScreenCol) / centerScreenCol) * 1.35;
      const rowDiff = Math.abs(row.rowIndex - layout.sweetSpotRowIndex);
      const rowPenalty =
        (rowDiff / layout.rows.length) * (row.category === "balcony" ? 1.25 : 1.0);
      const tierBias = row.category === "prime" ? 0 : row.category === "balcony" ? 0.12 : 0.22;

      const score = horizPenalty + rowPenalty + tierBias;
      if (score < bestScore) {
        bestScore = score;
        bestWindow = window;
      }
    }
  }

  return bestWindow;
}

export function toggleSeatWithCoupleRule(
  layout: AuditoriumLayout,
  currentSelectedIds: string[],
  clickedSeatId: string
): string[] {
  const clicked = layout.seatsById[clickedSeatId];
  if (!clicked || clicked.sold) return currentSelectedIds;

  const groupIds = clicked.couplePairId
    ? Object.values(layout.seatsById)
        .filter((s) => s.couplePairId === clicked.couplePairId)
        .map((s) => s.id)
    : [clickedSeatId];

  const isAlreadySelected = groupIds.every((id) => currentSelectedIds.includes(id));
  if (isAlreadySelected) {
    return currentSelectedIds.filter((id) => !groupIds.includes(id));
  }

  const next = new Set(currentSelectedIds);
  for (const id of groupIds) {
    if (next.size < 8) next.add(id);
  }
  return Array.from(next);
}
