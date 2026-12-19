<div align="center">

# Cineverse: 3D Cinema Discovery & Seat Booking

[![GitHub Repo](https://img.shields.io/badge/GitHub-pabitralenka07%2FCineverse-181717?style=flat&logo=github&logoColor=white)](https://github.com/pabitralenka07/Cineverse)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16.5.3-000000?style=flat&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3.1-61DAFB?style=flat&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8.3-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Three.js](https://img.shields.io/badge/Three.js-0.187.0-000000?style=flat&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4.17-06B6D4?style=flat&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Zustand](https://img.shields.io/badge/Zustand-5.1.0-443E38?style=flat&logo=react&logoColor=white)](https://zustand-demo.pmnd.rs/)

**An interactive 3D cinema discovery and ticket-booking web application built with Next.js 16, React Three Fiber, Three.js, Tailwind CSS, and Zustand.**

<!-- TODO: replace with your hosted production URL once deployed -->
Live Demo (Pending) • [Architecture](#-system-architecture) • [Quick Start](#-quick-start-local-development) • [Special Capabilities](#-special-capabilities)

</div>

---

## 📋 Table of Contents

- [🚀 Overview](#-overview)
- [✨ Key Features](#-key-features)
- [🏗️ System Architecture](#️-system-architecture)
- [💻 Technology Stack](#-technology-stack)
- [📂 Project Directory Structure](#-project-directory-structure)
- [⚡ Quick Start (Local Development)](#-quick-start-local-development)
- [🤖 Special Capabilities](#-special-capabilities)
- [🧪 Testing & Quality Assurance](#-testing--quality-assurance)
- [☁️ Deployment](#-deployment)
- [🤝 Contributing](#-contributing)
- [📄 License](#-license)
- [👤 Author](#-author)
- [🙏 Acknowledgments](#-acknowledgments)

---

## 🚀 Overview

Cineverse transforms traditional movie ticket booking into a spatial, trailer-first experience across desktop and mobile browsers without requiring a backend database.

- **Explore in 3D**: Drag and spin through a concave 3D panorama ring of featured Indian releases with dynamic poster-tinted sky lighting and mirror floor reflections.
- **Preview Before You Pick**: Watch 30-second widescreen MP4 trailers directly on the movie detail hero and inside a real-time 360-seat 3D auditorium (`THREE.VideoTexture`).
- **Book Smarter Seats**: Switch seamlessly between a 3D auditorium view (with seat-level POV camera previews) and a 2D map, or auto-pick optimal contiguous seats with one click.
- **Checkout & Store Locally**: Pre-order interval snacks, generate deterministic SVG QR passes, and persist bookings in `localStorage` under **My tickets**.

<!-- TODO: embed updated live-app screenshots or keep showcase captures in screenshots/ -->

---

## ✨ Key Features

### 1. 3D Panorama Hero & Curved Carousel

- **27-Slot Concave Ring**: `PanoramaHero.tsx` arranges 9 unique movies across 27 angular slots (`13.33°` spacing, `RING_RADIUS = 11.0`) so 7 screens frame the viewport cleanly with zero duplicates and automatic frustum culling outside `1.05 rad`.
- **Inertia Physics & Auto-Advance**: Pointer dragging applies velocity with exponential decay (`Math.pow(0.05, dt)`), snaps to the nearest screen on release, and runs a `5200 ms` `requestAnimationFrame` timer with a live HUD progress bar.
- **Curved Now Showing Wheel**: `NowShowingSection.tsx` renders an interactive `3200px`-radius circular-arc card carousel with hover-to-pause auto-spin, a synchronized concentric SVG `<textPath>` marquee (`38.0px` parallel clearance), language filters (`All`, `Tamil`, `Telugu`, `Kannada`, `Malayalam`, `Hindi`), and a full-grid toggle.

### 2. Trailer-First Movie Pages & Seeded Showtimes

- **Full-Bleed 30s Trailers**: `MovieDetailClient.tsx` autoplays local `960×404` H.264/AAC MP4 trailers from `public/trailers/` with live `00:XX / 00:30` progress, play/pause, mute/sound controls, and a direct **Pick 3D seats** shortcut.
- **Deterministic City Showtimes**: `getShowsForMovie` in `src/lib/showtimes.ts` hashes `movie.id | city | dayKey` via FNV-1a and Mulberry32 PRNG to generate consistent theatres, formats (`2D`, `IMAX`, `4DX`, `Dolby Atmos`), distances, and time-of-day occupancy across `Chennai`, `Bengaluru`, `Hyderabad`, `Mumbai`, and `Kochi`.

### 3. Real-Time 3D Cinema Auditorium & 2D Fallback

- **Instanced 360-Seat Hall**: `CinemaHall3D.tsx` renders 15 rows (`A–O`) × 24 seats (`Classic`, `Prime`, `Balcony`, and `Royal Recliner` couple pairs) using 6 `THREE.InstancedMesh` draw calls with per-instance click and hover picking.
- **Camera Presets & Seat POV**: Switch between `Overview`, `From stage`, `Balcony`, `Bird's eye`, `▶ Tour`, and `View from <Seat>` inside `OrbitControls`, plus `House lights`, `HD` DPR (`[1, 2]` vs. `[1, 1.25]`), and a `2D Map` toggle (`SeatMap2D.tsx`).
- **Off-Axis Video Culling**: `AnimatedCinemaScreen` evaluates `computeScreenVisibility()` every frame and pauses/fades the 3D screen `<video>` texture when turned off-axis (`<= 0.05`) to preserve mobile GPU headroom.

### 4. End-to-End Booking Flow & Offline QR Wallet

- **Multi-Step Checkout**: `BookingFlow.tsx` guides users through `Seats → Snacks → Review & Pay → QR Ticket`, adding convenience fees (`8% + ₹25`), couple-recliner pair enforcement, and up to 8 seats per booking.
- **Persistent Ticket Wallet**: `useBookingStore.ts` persists `city`, `userSignedIn`, and `tickets` in `localStorage` under `cineverse-store-v1`, rendering vector QR passes via `QrTicketCard.tsx` at `/tickets`.

---

## 🏗️ System Architecture

```text
+-------------------------------------------------------------------------+
|                        Next.js 16 App Router (Client/RSC)               |
|                                                                         |
|  / (Home)              /movie/[id]        /book/[movieId]/[showId]      |
|  +------------------+  +---------------+  +--------------------------+  |
|  | Navbar           |  | MovieDetail   |  | BookingFlow              |  |
|  | PanoramaHero(3D) |  | <video> (30s) |  | CinemaHall3D (Instanced) |  |
|  | NowShowingWheel  |  | TheatreBoard  |  | SeatMap2D + Snacks + Pay |  |
|  +--------+---------+  +-------+-------+  +------------+-------------+  |
|           |                    |                       |                |
|           +--------------------+-----------------------+                |
|                                |                                        |
|                                v                                        |
|  +-------------------------------------------------------------------+  |
|  |                   Domain Engines & Local State                    |  |
|  |  movies.ts · showtimes.ts (FNV-1a/PRNG) · seatEngine.ts           |  |
|  |  cameraMath.ts · posterTextures.ts · qr.ts · snacks.ts            |  |
|  |  useBookingStore.ts (Zustand 5 + localStorage: cineverse-store-v1)|  |
|  +---------------------------------+---------------------------------+  |
|                                    |                                    |
|                                    v                                    |
|  +-------------------------------------------------------------------+  |
|  |                      Static Media Assets                          |  |
|  |  public/posters/*.png (9)  ·  public/trailers/*.mp4 (9 × 30s)     |  |
|  +-------------------------------------------------------------------+  |
+-------------------------------------------------------------------------+
```

---

## 💻 Technology Stack

| Layer | Technologies | Responsibility |
|---|---|---|
| Framework | Next.js `16.5.3` (App Router, Turbopack), React `19.3.1` | Routing, SSR/static generation, code splitting (`next/dynamic`) |
| Language | TypeScript `5.8.3` (`strict: true`) | End-to-end static typing across UI, stores, and 3D math |
| 3D Graphics | Three.js `0.187.0`, `@react-three/fiber` `9.8.2`, `@react-three/drei` `10.7.9` | 3D panorama ring, instanced 360-seat hall, `VideoTexture`, `OrbitControls` |
| Styling & Icons | Tailwind CSS `3.4.17`, PostCSS `8.5.3`, Autoprefixer `10.4.21`, `lucide-react` `0.511.0` | Responsive dark cinema UI, custom theme tokens, vector icons |
| State | Zustand `5.1.0` (`persist`) | City selection, HD/house-light toggles, demo sign-in, ticket wallet |

---

## 📂 Project Directory Structure

```text
cineverse-showcase-main/
├── public/
│   ├── posters/                  # 9 movie poster PNGs (400×600)
│   └── trailers/                 # 9 cinemascope MP4 trailers (30s each, H.264 + AAC)
├── screenshots/                  # Reference UI showcase PNGs
├── src/
│   ├── app/
│   │   ├── book/[movieId]/[showId]/page.tsx  # 3D seat selection & checkout route
│   │   ├── movie/[id]/page.tsx               # Trailer-first movie detail & showtimes
│   │   ├── tickets/page.tsx                  # Saved QR ticket wallet
│   │   ├── globals.css                       # Tailwind directives & dark base styles
│   │   ├── layout.tsx                        # Google Fonts (Bebas Neue, Inter) & Navbar
│   │   └── page.tsx                          # Home page (PanoramaHero + NowShowing)
│   ├── components/
│   │   ├── three/
│   │   │   ├── CinemaHall3D.tsx              # 3D auditorium, VideoTexture, InstancedSeats
│   │   │   ├── LazyCinemaHall3D.tsx          # Dynamic ssr:false wrapper for 3D hall
│   │   │   ├── LazyPanoramaHero.tsx          # Dynamic ssr:false wrapper for 3D hero
│   │   │   └── PanoramaHero.tsx              # 27-slot 3D ring, reflections, bottom HUD
│   │   ├── BookRouteClient.tsx               # Resolves city/date showtime for booking
│   │   ├── BookingFlow.tsx                   # Seats → Snacks → Review → QR Ticket flow
│   │   ├── MovieDetailClient.tsx             # Full-bleed MP4 trailer + theatre board
│   │   ├── MoviePoster.tsx                   # Reusable poster card with rank & rating
│   │   ├── Navbar.tsx                        # Top nav, search modal, city & ticket badge
│   │   ├── NowShowingSection.tsx             # Curved arc wheel & SVG <textPath> marquee
│   │   ├── QrTicketCard.tsx                  # SVG QR ticket pass card
│   │   └── SeatMap2D.tsx                     # Accessible 2D seat grid fallback
│   ├── lib/
│   │   ├── cameraMath.ts                     # Hall AABB bounds, balcony guard, culling
│   │   ├── movies.ts                         # Movie catalog (9 releases across 5 languages)
│   │   ├── posterTextures.ts                 # Cached WebGL poster, label & theatre textures
│   │   ├── qr.ts                             # Deterministic 21×21 QR matrix generator
│   │   ├── seatEngine.ts                     # 360-seat generator & BEST_SEATS scorer
│   │   ├── showtimes.ts                      # Seeded FNV-1a/Mulberry32 showtime generator
│   │   └── snacks.ts                         # Interval snack catalog
│   └── store/
│       └── useBookingStore.ts                # Persisted Zustand state (cineverse-store-v1)
├── LICENSE                                   # MIT License
├── next.config.ts                            # transpilePackages: ["three"], devIndicators: false
├── package.json                              # Dependencies and scripts
├── tailwind.config.ts                        # Cinema theme colors & display/sans fonts
└── tsconfig.json                             # TypeScript configuration
```

---

## ⚡ Quick Start (Local Development)

### Prerequisites

- **Node.js**: `>= 20.18.0` (verified on `v20.18.0`)
- **npm**: `>= 10.8.2` (verified on `10.8.2`)
- **WebGL-enabled browser** (Chrome, Safari, Firefox, or Edge)

### 1. Clone & Install

```bash
# Clone the repository
git clone https://github.com/pabitralenka07/Cineverse.git
cd Cineverse

# Install dependencies
npm install
```

### 2. Run the Development Server

```bash
# Start Next.js in development mode
npm run dev
```

Exposed local routes:

- **Home (3D Panorama + Now Showing Wheel)**: `http://localhost:3000/`
- **Movie Trailer & Showtimes**: `http://localhost:3000/movie/jailer-2`
- **3D Cinema Hall & Booking Flow**: `http://localhost:3000/book/jailer-2/satyam-1110-2d`
- **My Tickets Wallet**: `http://localhost:3000/tickets`

No `.env` file or external API keys are required—movie catalogs, showtimes, posters, trailers, and QR tickets run entirely client-side using bundled assets and `localStorage`.

---

## 🤖 Special Capabilities

### 1. Best-Seat Scoring Engine (`src/lib/seatEngine.ts`)

`findBestSeats(layout, quantity, categoryFilter)` evaluates every contiguous horizontal seat window per row and rejects any window containing sold seats, crossing `aisleAfterCol` (`15`), splitting a `couplePairId`, or placing an odd `quantity` in a couple-recliner row (`N–O`). Valid windows minimize:

$$\text{score} = \frac{|\bar{c} - c_{\text{center}}|}{c_{\text{center}}} \times 1.35 + \frac{|r - r_{\text{sweet}}|}{R} \times w_{\text{row}} + b_{\text{tier}}$$

- **Row Weight (`w_row`)**: `1.0` for floor/Prime rows (`r_sweet = 6`, Row `G`), `1.25` for elevated Balcony rows.
- **Tier Tie-Breaker (`b_tier`)**: `0` for `Prime`, `0.12` for `Balcony`, `0.22` for `Classic` / `Royal Recliner`.

### 2. Hall Camera Bounds & Off-Axis Culling (`src/lib/cameraMath.ts`)

- **`clampCameraToHall()`**: Confines the camera within `x ∈ [-11.4, 11.4]`, `y ∈ [0.75, 11.0]`, `z ∈ [-11.4, 10.6]`, enforces the lower-deck seating ramp floor (`z ∈ [-8.8, 2.0]`), and pushes the camera cleanly above (`4.15`) or below (`3.0`) the balcony slab (`y ∈ [3.15, 4.0]`, `z ∈ [2.0, 10.8]`).
- **`computeScreenVisibility()`**: Evaluates the dot product between the camera forward vector and screen vector with smoothstep over `[0.05, 0.45]`, pausing off-axis video decoding to save battery and GPU bandwidth.

### 3. Deterministic Seeded Showtimes & Offline QR Matrix

- **`src/lib/showtimes.ts`**: Combines FNV-1a string hashing (`hashSeed`) with a Mulberry32 PRNG (`createRng`) so every `(movie, city, day)` produces reproducible schedules and occupancy without a backend.
- **`src/lib/qr.ts`**: Generates a deterministic `21×21` SVG QR matrix with three `7×7` corner finder patterns from each booking ID (`CV-XXXX-YYYY`).

---

## 🧪 Testing & Quality Assurance

This project currently uses TypeScript static checking and Next.js production builds for verification (no unit or E2E test runner is configured yet; <!-- TODO: add Vitest or Playwright test suite if desired -->).

```bash
# Run TypeScript check (aliased to lint in package.json)
npm run lint

# Run strict TypeScript typechecking
npm run typecheck

# Build the production Next.js bundle
npm run build
```

Verified locally: `npm run lint`, `npm run typecheck`, and `npm run build` (`next build` with Turbopack) exited with code `0` across all routes (`/`, `/_not-found`, `/movie/[id]`, `/book/[movieId]/[showId]`, `/tickets`).

---

## ☁️ Deployment

Cineverse is a standard Next.js `16.5.3` app (`next.config.ts` with `transpilePackages: ["three"]` and `devIndicators: false`) and runs out of the box on Node.js hosting or Vercel:

```bash
# Build and serve production bundle locally
npm run build
npm run start
```

For Vercel, connect `https://github.com/pabitralenka07/Cineverse` in the Vercel dashboard (Framework Preset: **Next.js**, Build Command: `npm run build`, no environment variables required). <!-- TODO: add live deployment URL and Vercel deployment guide link once published -->

---

## 🤝 Contributing

1. Fork the repository at `https://github.com/pabitralenka07/Cineverse`.
2. Create a feature branch (`git checkout -b feat/your-feature`).
3. Commit your changes (`git commit -m "feat: describe your change"`).
4. Run `npm run typecheck && npm run build` to verify there are no regressions.
5. Push your branch (`git push origin feat/your-feature`) and open a Pull Request.

---

## 📄 License

Cineverse is open-source software licensed under the [MIT License](LICENSE).

---

<div align="center">

### 👤 Author

**Pabitra Lenka**

[![GitHub](https://img.shields.io/badge/GitHub-pabitralenka07-181717?style=flat&logo=github)](https://github.com/pabitralenka07)

<!-- TODO: add LinkedIn / portfolio / email badges -->

⭐ If you find this project useful, please give it a star!

</div>

---

## 🙏 Acknowledgments

- [Three.js](https://threejs.org/), [React Three Fiber](https://r3f.docs.pmnd.rs/), and [Drei](https://drei.docs.pmnd.rs/) for declarative WebGL rendering in React.
- [Next.js](https://nextjs.org/), [Tailwind CSS](https://tailwindcss.com/), [Zustand](https://zustand-demo.pmnd.rs/), and [Lucide](https://lucide.dev/) for application architecture, styling, state persistence, and iconography.
- Movie posters and demo titles belong to their respective owners and are used purely for demonstration purposes.
