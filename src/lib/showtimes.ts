import { City, Movie, MovieFormat } from "./movies";

export interface Showtime {
  id: string;
  time: string;
  minutesFromMidnight: number;
  format: MovieFormat;
  language: string;
  screenName: string;
  occupancy: number; // 0..1
  basePrice: number;
}

export interface TheatreShowings {
  theatreId: string;
  name: string;
  area: string;
  distanceKm: number;
  amenities: string[];
  smartPick?: string;
  shows: Showtime[];
}

const CITY_THEATRES: Record<City, Array<{ id: string; name: string; area: string; distanceKm: number; amenities: string[] }>> = {
  Chennai: [
    { id: "satyam", name: "PVR Sathyam Cinemas", area: "Royapettah", distanceKm: 2.1, amenities: ["Dolby Atmos", "Recliner", "4K Laser"] },
    { id: "palazzo", name: "SPI Palazzo — Nexus Vijaya", area: "Vadapalani", distanceKm: 4.8, amenities: ["IMAX", "Dolby Atmos", "F&B to Seat"] },
    { id: "luxe", name: "Jazz Cinemas Luxe", area: "Velachery", distanceKm: 6.4, amenities: ["IMAX", "4DX", "Valet"] },
    { id: "ags-tnagar", name: "AGS Cinemas", area: "T. Nagar", distanceKm: 3.3, amenities: ["Dolby 7.1", "Couple Recliners"] },
  ],
  Bengaluru: [
    { id: "orion", name: "PVR IMAX — Orion Mall", area: "Rajajinagar", distanceKm: 3.4, amenities: ["IMAX", "Dolby Atmos", "Luxe"] },
    { id: "vega", name: "INOX Megaplex — Vega City", area: "Bannerghatta Rd", distanceKm: 5.2, amenities: ["IMAX", "4DX", "Insignia"] },
    { id: "rex", name: "PVR Director's Cut — Rex", area: "Brigade Road", distanceKm: 1.8, amenities: ["4K Laser", "Gourmet Dining"] },
    { id: "garuda", name: "INOX Garuda Mall", area: "Magrath Road", distanceKm: 2.6, amenities: ["Dolby Atmos", "Recliners"] },
  ],
  Hyderabad: [
    { id: "amb", name: "AMB Cinemas", area: "Gachibowli", distanceKm: 2.9, amenities: ["Laser Atmos", "M-Lounge"] },
    { id: "prasads", name: "Prasads Multiplex", area: "Necklace Road", distanceKm: 4.1, amenities: ["PCX Screen", "Dolby Atmos"] },
    { id: "aaa", name: "AAA Cinemas", area: "Ameerpet", distanceKm: 3.7, amenities: ["4K Projection", "Couple Recliners"] },
  ],
  Mumbai: [
    { id: "maison", name: "PVR Maison — Jio World", area: "BKC", distanceKm: 2.4, amenities: ["IMAX", "Luxe", "Dolby Atmos"] },
    { id: "phoenix", name: "PVR ICON — Phoenix Palladium", area: "Lower Parel", distanceKm: 3.9, amenities: ["IMAX", "4DX", "Director's Cut"] },
    { id: "metro", name: "Metro INOX", area: "Marine Lines", distanceKm: 5.1, amenities: ["Heritage Hall", "Insignia"] },
  ],
  Kochi: [
    { id: "lulu", name: "PVR Luxe — Lulu Mall", area: "Edappally", distanceKm: 3.0, amenities: ["4DX", "Dolby Atmos", "Recliner"] },
    { id: "forum", name: "PVR Forum Mall", area: "Maradu", distanceKm: 4.7, amenities: ["IMAX", "4K Laser"] },
    { id: "shenoys", name: "Shenoys Theatre", area: "MG Road", distanceKm: 1.5, amenities: ["4K Atmos", "Balcony"] },
  ],
};

/** FNV-1a string hash */
export function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Deterministic Mulberry32 PRNG */
export function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TIME_SLOTS = [
  { label: "10:15 AM", mins: 615, occBias: 0.22 },
  { label: "01:30 PM", mins: 810, occBias: 0.34 },
  { label: "04:45 PM", mins: 1005, occBias: 0.48 },
  { label: "06:30 PM", mins: 1110, occBias: 0.68 },
  { label: "09:45 PM", mins: 1305, occBias: 0.62 },
  { label: "11:15 PM", mins: 1395, occBias: 0.28 },
];

export function getDayOptions(): Array<{ key: string; label: string; sub: string }> {
  const days = ["Today", "Tomorrow", "Sat", "Sun", "Mon"];
  return days.map((label, idx) => {
    const d = new Date(2026, 11, 17 + idx);
    const key = d.toISOString().slice(0, 10);
    const sub = d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    return { key, label: idx < 2 ? label : d.toLocaleDateString("en-IN", { weekday: "short" }), sub };
  });
}

export function getShowsForMovie(
  movie: Movie,
  city: City,
  dayKey: string
): TheatreShowings[] {
  const theatres = CITY_THEATRES[city] ?? CITY_THEATRES.Chennai;
  const rng = createRng(hashSeed(`${movie.id}|${city}|${dayKey}`));

  const list: TheatreShowings[] = theatres.map((theatre, idx) => {
    const shows: Showtime[] = [];
    for (const slot of TIME_SLOTS) {
      if (rng() < 0.22 && shows.length >= 3) continue;
      const format = movie.formats[Math.floor(rng() * movie.formats.length)] as MovieFormat;
      const language =
        rng() < 0.65
          ? movie.primaryLanguage
          : movie.languages[Math.floor(rng() * movie.languages.length)];
      const occupancy = Math.min(0.86, Math.max(0.14, slot.occBias + (rng() - 0.5) * 0.26));
      const basePrice =
        format === "IMAX" ? 360 : format === "4DX" ? 420 : format === "Dolby Atmos" ? 260 : 190;

      shows.push({
        id: `${theatre.id}-${slot.mins}-${format.toLowerCase().replace(/\s+/g, "")}`,
        time: slot.label,
        minutesFromMidnight: slot.mins,
        format,
        language,
        screenName: `Audi ${1 + Math.floor(rng() * 6)}`,
        occupancy,
        basePrice,
      });
    }

    if (shows.length === 0) {
      shows.push({
        id: `${theatre.id}-1110-2d`,
        time: "06:30 PM",
        minutesFromMidnight: 1110,
        format: "2D",
        language: movie.primaryLanguage,
        screenName: "Audi 1",
        occupancy: 0.45,
        basePrice: 190,
      });
    }

    return {
      theatreId: theatre.id,
      name: theatre.name,
      area: theatre.area,
      distanceKm: theatre.distanceKm,
      amenities: theatre.amenities,
      smartPick:
        idx === 0
          ? "Best Audio & Proximity"
          : theatre.amenities.includes("IMAX")
          ? "Largest Screen Experience"
          : undefined,
      shows,
    };
  });

  return list.sort((a, b) => a.distanceKm - b.distanceKm);
}

export function findShowById(
  movie: Movie,
  city: City,
  dayKey: string,
  showId: string
): { theatre: TheatreShowings; show: Showtime } | null {
  const theatres = getShowsForMovie(movie, city, dayKey);
  for (const theatre of theatres) {
    const show = theatre.shows.find((s) => s.id === showId);
    if (show) return { theatre, show };
  }
  const fallbackTheatre = theatres[0];
  return fallbackTheatre && fallbackTheatre.shows[0]
    ? { theatre: fallbackTheatre, show: fallbackTheatre.shows[0] }
    : null;
}
