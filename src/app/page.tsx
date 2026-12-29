"use client";

import { useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import Navigation from "@/components/layout/Navigation";
import Footer from "@/components/layout/Footer";
import PortfolioGallery from "@/components/sections/PortfolioGallery";
import Pricing from "@/components/sections/Pricing";
import TermsOfService from "@/components/sections/TermsOfService";
import CommissionContact from "@/components/sections/CommissionContact";
import About from "@/components/sections/About";
import { ARTWORKS, Artwork } from "@/lib/data";
import { scrollToSection } from "@/lib/sections";

export default function Home() {
  const [selectedArtwork, setSelectedArtwork] = useState<Artwork | null>(null);

  // Arriving from the gallery: go to the linked section, with the chosen artwork as reference
  useEffect(() => {
    const section = window.location.hash.slice(1);
    if (!section) return;
    const frame = requestAnimationFrame(() => {
      const artworkId = new URLSearchParams(window.location.search).get("artwork");
      const artwork = ARTWORKS.find((art) => art.id === artworkId);
      if (artwork) setSelectedArtwork(artwork);
      scrollToSection(section, "instant");
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <MotionConfig reducedMotion="never">
      <main className="min-h-screen bg-background relative selection:bg-primary/20">
        <Navigation />
        
        <PortfolioGallery onSelectSimilar={(art) => setSelectedArtwork(art)} />
        <Pricing />
        <TermsOfService />
        <CommissionContact selectedArtwork={selectedArtwork} />
        <About />

        <Footer />
      </main>
    </MotionConfig>
  );
}
