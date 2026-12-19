export type Language = "Tamil" | "Telugu" | "Kannada" | "Malayalam" | "Hindi";

export type MovieFormat = "2D" | "IMAX" | "4DX" | "Dolby Atmos";

export interface Movie {
  id: string;
  title: string;
  posterUrl: string;
  trailerUrl: string;
  tagline: string;
  languages: Language[];
  primaryLanguage: Language;
  genres: string[];
  certification: string;
  runtime: string;
  rating: number;
  votes: string;
  director: string;
  cast: string[];
  synopsis: string;
  preBooking?: boolean;
  releaseBadge?: string;
  /** Primary & accent colors used for procedural poster art, hero sky dome, and trailer reel */
  palette: {
    sky: string;
    primary: string;
    accent: string;
    dark: string;
  };
  formats: MovieFormat[];
}

export const CITIES = ["Chennai", "Bengaluru", "Hyderabad", "Mumbai", "Kochi"] as const;
export type City = (typeof CITIES)[number];

export const LANGUAGES: readonly ("All" | Language)[] = [
  "All",
  "Tamil",
  "Telugu",
  "Kannada",
  "Malayalam",
  "Hindi",
];

export const MOVIES: Movie[] = [
  {
    id: "jailer-2",
    title: "JAILER 2",
    posterUrl: "/posters/jailer-2.png",
    trailerUrl: "/trailers/jailer-2.mp4",
    tagline: "The tiger walks back into the storm.",
    languages: ["Tamil", "Telugu", "Hindi", "Kannada"],
    primaryLanguage: "Tamil",
    genres: ["Action", "Thriller"],
    certification: "UA 16+",
    runtime: "2h 46m",
    rating: 9.1,
    votes: "69.1K",
    director: "Nelson Dilipkumar",
    cast: ["Rajinikanth", "Mohanlal", "Shiva Rajkumar", "Ramya Krishnan"],
    synopsis:
      "Muthuvel Pandian returns when an international syndicate strikes close to home, pulling old allies across southern borders back into a high-stakes showdown.",
    releaseBadge: "NOW SHOWING",
    palette: {
      sky: "#293a4d",
      primary: "#f5b82e",
      accent: "#ef4444",
      dark: "#0c1118",
    },
    formats: ["2D", "IMAX", "Dolby Atmos"],
  },
  {
    id: "varanasi",
    title: "VARANASI",
    posterUrl: "/posters/varanasi.png",
    trailerUrl: "/trailers/varanasi.mp4",
    tagline: "Where fire meets the oldest river on Earth.",
    languages: ["Telugu", "Tamil", "Hindi", "Kannada", "Malayalam"],
    primaryLanguage: "Telugu",
    genres: ["Adventure", "Mythology"],
    certification: "UA",
    runtime: "3h 05m",
    rating: 9.6,
    votes: "142K",
    director: "S. S. Rajamouli",
    cast: ["Mahesh Babu", "Prithviraj Sukumaran", "Priyanka Chopra"],
    synopsis:
      "An ancient celestial alignment sends a rogue explorer across forgotten Himalayan vaults and the ghats of Varanasi in a race against a falling star.",
    preBooking: true,
    releaseBadge: "PRE-BOOKING OPEN",
    palette: {
      sky: "#3b679e",
      primary: "#f59e0b",
      accent: "#38bdf8",
      dark: "#091324",
    },
    formats: ["IMAX", "4DX", "Dolby Atmos", "2D"],
  },
  {
    id: "toxic",
    title: "TOXIC",
    posterUrl: "/posters/toxic.png",
    trailerUrl: "/trailers/toxic.mp4",
    tagline: "A fairy tale for grown-ups.",
    languages: ["Kannada", "Tamil", "Telugu", "Hindi", "Malayalam"],
    primaryLanguage: "Kannada",
    genres: ["Gangster", "Period"],
    certification: "A",
    runtime: "2h 52m",
    rating: 8.8,
    votes: "89.1K",
    director: "Geetu Mohandas",
    cast: ["Yash", "Nayanthara", "Kiara Advani", "Huma Qureshi"],
    synopsis:
      "Set against the shadowed coastal cartels of the late 1970s, a ruthless syndicate architect builds an empire where loyalty is currency and silence is survival.",
    releaseBadge: "TRENDING",
    palette: {
      sky: "#27272a",
      primary: "#d4d4d8",
      accent: "#f59e0b",
      dark: "#09090b",
    },
    formats: ["2D", "IMAX", "Dolby Atmos"],
  },
  {
    id: "coolie",
    title: "COOLIE",
    posterUrl: "/posters/coolie.png",
    trailerUrl: "/trailers/coolie.mp4",
    tagline: "Badge number 1421 is back on the docks.",
    languages: ["Tamil", "Telugu", "Hindi"],
    primaryLanguage: "Tamil",
    genres: ["Action", "Thriller"],
    certification: "UA",
    runtime: "2h 41m",
    rating: 8.4,
    votes: "45.1K",
    director: "Lokesh Kanagaraj",
    cast: ["Rajinikanth", "Nagarjuna", "Upendra", "Shruti Haasan"],
    synopsis:
      "Behind a bustling harbour's gold-smuggling network stands a retired dockworker whose past is etched into every shipping manifest.",
    releaseBadge: "NOW SHOWING",
    palette: {
      sky: "#5c251d",
      primary: "#f97316",
      accent: "#facc15",
      dark: "#140b09",
    },
    formats: ["2D", "Dolby Atmos", "4DX"],
  },
  {
    id: "leo",
    title: "LEO",
    posterUrl: "/posters/leo.png",
    trailerUrl: "/trailers/leo.mp4",
    tagline: "Bloody sweet.",
    languages: ["Tamil", "Hindi", "Telugu"],
    primaryLanguage: "Tamil",
    genres: ["Action", "Crime"],
    certification: "UA 13+",
    runtime: "2h 44m",
    rating: 8.3,
    votes: "210K",
    director: "Lokesh Kanagaraj",
    cast: ["Vijay", "Trisha", "Sanjay Dutt", "Arjun Sarja"],
    synopsis:
      "A mild-mannered cafe owner in Himachal Pradesh becomes a reluctant local hero—triggering a violent reckoning with a cartel that believes he died years ago.",
    palette: {
      sky: "#1f3a44",
      primary: "#e11d48",
      accent: "#fbbf24",
      dark: "#091318",
    },
    formats: ["2D", "IMAX"],
  },
  {
    id: "vikram",
    title: "VIKRAM",
    posterUrl: "/posters/vikram.png",
    trailerUrl: "/trailers/vikram.mp4",
    tagline: "Once upon a time there lived a ghost.",
    languages: ["Tamil", "Telugu", "Hindi"],
    primaryLanguage: "Tamil",
    genres: ["Action", "Mystery"],
    certification: "UA",
    runtime: "2h 55m",
    rating: 9.0,
    votes: "312K",
    director: "Lokesh Kanagaraj",
    cast: ["Kamal Haasan", "Vijay Sethupathi", "Fahadh Faasil"],
    synopsis:
      "A black-ops investigator tracks a masked vigilante group targeting corrupt officials, uncovering a deeper war over a vanished container of narcotics.",
    palette: {
      sky: "#332225",
      primary: "#dc2626",
      accent: "#e5e7eb",
      dark: "#0d090a",
    },
    formats: ["2D", "Dolby Atmos"],
  },
  {
    id: "ramayana",
    title: "RAMAYANA",
    posterUrl: "/posters/ramayana.png",
    trailerUrl: "/trailers/ramayana.mp4",
    tagline: "The timeless epic reborn for the largest canvas.",
    languages: ["Hindi", "Tamil", "Telugu", "Kannada", "Malayalam"],
    primaryLanguage: "Hindi",
    genres: ["Epic", "Mythology"],
    certification: "U",
    runtime: "3h 10m",
    rating: 9.4,
    votes: "184K",
    director: "Nitesh Tiwari",
    cast: ["Ranbir Kapoor", "Sai Pallavi", "Yash", "Sunny Deol"],
    synopsis:
      "An odyssey of dharma, exile, and devotion told at monumental IMAX scale with score by Hans Zimmer and A. R. Rahman.",
    preBooking: true,
    releaseBadge: "IMAX EVENT",
    palette: {
      sky: "#5b3a1a",
      primary: "#fbbf24",
      accent: "#fb7185",
      dark: "#140d07",
    },
    formats: ["IMAX", "Dolby Atmos", "4DX", "2D"],
  },
  {
    id: "war-2",
    title: "WAR 2",
    posterUrl: "/posters/war-2.png",
    trailerUrl: "/trailers/war-2.mp4",
    tagline: "Shadows never retire.",
    languages: ["Hindi", "Tamil", "Telugu"],
    primaryLanguage: "Hindi",
    genres: ["Spy", "Action"],
    certification: "UA",
    runtime: "2h 38m",
    rating: 7.8,
    votes: "126K",
    director: "Ayan Mukerji",
    cast: ["Hrithik Roshan", "Jr. NTR", "Kiara Advani"],
    synopsis:
      "Rogue operative Kabir faces a ruthless new adversary across bullet trains, alpine ridges, and covert black sites.",
    palette: {
      sky: "#1e293b",
      primary: "#38bdf8",
      accent: "#f59e0b",
      dark: "#080c14",
    },
    formats: ["IMAX", "4DX", "2D"],
  },
  {
    id: "empuraan",
    title: "L2: EMPURAAN",
    posterUrl: "/posters/empuraan.png",
    trailerUrl: "/trailers/empuraan.mp4",
    tagline: "Lucifer rises again.",
    languages: ["Malayalam", "Tamil", "Telugu", "Kannada", "Hindi"],
    primaryLanguage: "Malayalam",
    genres: ["Political", "Thriller"],
    certification: "UA",
    runtime: "2h 58m",
    rating: 8.9,
    votes: "97.4K",
    director: "Prithviraj Sukumaran",
    cast: ["Mohanlal", "Prithviraj Sukumaran", "Tovino Thomas", "Manju Warrier"],
    synopsis:
      "From Kerala's power corridors to clandestine European syndicates, Stephen Nedumpally's true past as Khureshi Ab'raam reshapes global alliances.",
    palette: {
      sky: "#2e1a1a",
      primary: "#f43f5e",
      accent: "#f5b82e",
      dark: "#0c0708",
    },
    formats: ["2D", "IMAX", "Dolby Atmos"],
  },
];

export const FEATURED_PANORAMA_IDS = [
  "vikram",
  "leo",
  "coolie",
  "varanasi",
  "toxic",
  "jailer-2",
  "ramayana",
];

export function getMovieById(id: string): Movie | undefined {
  return MOVIES.find((m) => m.id === id);
}
