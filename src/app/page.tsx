import { LazyPanoramaHero } from "@/components/three/LazyPanoramaHero";
import { NowShowingSection } from "@/components/NowShowingSection";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#07080d]">
      <LazyPanoramaHero />
      <NowShowingSection />
      <footer className="border-t border-white/10 bg-[#06070c] py-8 text-center text-xs text-white/45">
        CINEVERSE · Interactive 3D Cinema Demo · Dummy data for Tamil, Telugu, Kannada, Malayalam &amp; Hindi releases
      </footer>
    </main>
  );
}
