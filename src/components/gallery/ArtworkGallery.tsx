"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import ArtworkViewer from "@/components/gallery/ArtworkViewer";
import { ARTWORKS } from "@/lib/data";
import { arrangeColumns, displayTitle } from "@/lib/gallery";

// One arrangement per screen size. Only the visible one loads its images.
const LAYOUTS = [
  { columns: arrangeColumns(2), className: "flex sm:hidden gap-3.5" },
  { columns: arrangeColumns(3), className: "hidden sm:flex lg:hidden gap-6" },
  { columns: arrangeColumns(4), className: "hidden lg:flex gap-8" },
];

export default function ArtworkGallery() {
  const router = useRouter();
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const openedFrom = useRef<HTMLElement | null>(null);
  // Closing goes back one step in history, so it must only ever happen once per opened artwork
  const canClose = useRef(false);

  // The open artwork has its own history entry, so the phone's Back button closes it
  // instead of leaving the gallery.
  useEffect(() => {
    const handlePopState = () => {
      canClose.current = false;
      setOpenIndex(null);
      openedFrom.current?.focus({ preventScroll: true });
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const open = (index: number, trigger: HTMLElement) => {
    openedFrom.current = trigger;
    canClose.current = true;
    window.history.pushState(null, "", window.location.href);
    setOpenIndex(index);
  };

  const close = () => {
    if (!canClose.current) return;
    canClose.current = false;
    window.history.back();
  };

  const step = (by: number) =>
    setOpenIndex((index) => (index === null ? null : (index + by + ARTWORKS.length) % ARTWORKS.length));

  return (
    <section className="max-w-[1550px] mx-auto px-5 md:px-12 pt-28 md:pt-36 pb-20 md:pb-32">
      <div className="flex justify-between items-end gap-6 pb-5 md:pb-7 mb-6 md:mb-12 border-b border-text/10">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-primary font-medium block mb-3">
            • The Full Collection
          </span>
          <h1 className="font-serif text-[44px] md:text-6xl text-text font-normal leading-none">Gallery</h1>
        </div>
        <span className="font-mono text-xs uppercase text-text/70 whitespace-nowrap pb-1">
          {ARTWORKS.length} Works
        </span>
      </div>

      {LAYOUTS.map(({ columns, className }) => (
        <div key={columns.length} className={`${className} items-start`}>
          {columns.map((items, column) => (
            <div key={column} className="flex-1 min-w-0 flex flex-col gap-7 md:gap-12">
              {items.map((index) => {
                const art = ARTWORKS[index];
                return (
                  <motion.button
                    key={art.id}
                    type="button"
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5 }}
                    onClick={(e) => open(index, e.currentTarget)}
                    aria-label={`View ${displayTitle(art)} in full size`}
                    className="group block w-full text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-xs"
                  >
                    <span className="block relative bg-surface overflow-hidden rounded-xs border border-text/5 group-hover:border-primary/30 transition-colors duration-300">
                      <Image
                        src={art.imageSrc}
                        alt=""
                        width={art.width}
                        height={art.height}
                        className="block w-full h-auto transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, (max-width: 1550px) 22vw, 340px"
                      />
                      <span className="absolute inset-0 bg-shade/25 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                        <span className="bg-background/95 text-text font-sans text-xs uppercase tracking-widest px-4 py-2 rounded-full shadow-md flex items-center gap-1.5 font-medium">
                          View Work <ArrowRight className="w-3.5 h-3.5 text-primary" />
                        </span>
                      </span>
                    </span>
                    <span className="block mt-3 font-serif text-[15px] md:text-lg leading-snug text-text group-hover:text-primary transition-colors">
                      {displayTitle(art)}
                    </span>
                    <span className="block mt-0.5 font-mono text-[11px] text-text/70">{art.medium}</span>
                  </motion.button>
                );
              })}
            </div>
          ))}
        </div>
      ))}

      <AnimatePresence>
        {openIndex !== null && (
          <ArtworkViewer
            key="viewer"
            index={openIndex}
            onStep={step}
            onClose={close}
            // Replaces the open artwork's history entry, so Back returns to the gallery
            onGetSimilar={() => router.replace(`/?artwork=${ARTWORKS[openIndex].id}#contact`)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
