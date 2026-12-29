import type { Metadata } from "next";
import Navigation from "@/components/layout/Navigation";
import Footer from "@/components/layout/Footer";
import ArtworkGallery from "@/components/gallery/ArtworkGallery";

export const metadata: Metadata = {
  title: "Gallery | CHOMPIFY",
  description: "Every artwork by Saanvi in one place.",
};

export default function GalleryPage() {
  return (
    <main className="min-h-screen bg-background relative selection:bg-primary/20">
      <Navigation />
      <ArtworkGallery />
      <Footer />
    </main>
  );
}
