"use client";

import Image, { getImageProps } from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { ARTWORKS, Artwork } from "@/lib/data";
import { displayTitle } from "@/lib/gallery";
import { cn } from "@/lib/utils";

const SWIPE_DISTANCE = 50;
const DRAG_THRESHOLD = 5;

// Asks for about 1920 real pixels when zoomed in, whatever the screen's pixel density
const ZOOMED_SIZES = "(min-resolution: 2.5dppx) 640px, (min-resolution: 1.5dppx) 960px, 1920px";
const fittedSizes = (art: Artwork) => `min(100vw, calc(78vh * ${(art.width / art.height).toFixed(3)}))`;

const ROUND_BUTTON =
  "w-12 h-12 shrink-0 flex items-center justify-center rounded-full border border-background/30 text-background hover:bg-background hover:text-[#611f10] transition-colors duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-background/70";

interface ArtworkViewerProps {
  index: number;
  onStep: (by: number) => void;
  onClose: () => void;
  onGetSimilar: () => void;
}

export default function ArtworkViewer({ index, onStep, onClose, onGetSimilar }: ArtworkViewerProps) {
  const art = ARTWORKS[index];
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Lock the page behind the viewer and start keyboard focus inside it
  useEffect(() => {
    document.body.style.overflow = "hidden";
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onStep(-1);
      if (e.key === "ArrowRight") onStep(1);
      if (e.key === "Tab") {
        // Keep Tab inside the viewer
        const buttons = Array.from(dialogRef.current?.querySelectorAll("button") ?? []).filter(
          (button) => button.offsetParent !== null
        );
        const edge = e.shiftKey ? buttons[0] : buttons[buttons.length - 1];
        if (document.activeElement === edge || !dialogRef.current?.contains(document.activeElement)) {
          e.preventDefault();
          (e.shiftKey ? buttons[buttons.length - 1] : buttons[0])?.focus();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, onStep]);

  // Load the pieces on either side early, so the arrows feel instant
  useEffect(() => {
    [index - 1, index + 1].forEach((i) => {
      const next = ARTWORKS[(i + ARTWORKS.length) % ARTWORKS.length];
      const { props } = getImageProps({
        src: next.imageSrc,
        alt: "",
        width: next.width,
        height: next.height,
        sizes: fittedSizes(next),
      });
      const img = new window.Image();
      img.sizes = props.sizes ?? "";
      img.srcset = props.srcSet ?? "";
    });
  }, [index]);

  const previous = (
    <button type="button" onClick={() => onStep(-1)} aria-label="Previous artwork" className={ROUND_BUTTON}>
      <ChevronLeft className="w-5 h-5" strokeWidth={1.5} />
    </button>
  );
  const next = (
    <button type="button" onClick={() => onStep(1)} aria-label="Next artwork" className={ROUND_BUTTON}>
      <ChevronRight className="w-5 h-5" strokeWidth={1.5} />
    </button>
  );

  return (
    <motion.div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${displayTitle(art)}, full size`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-[100] bg-[#611f10] text-background font-sans flex flex-col select-none"
    >
      <div className="flex items-center justify-between pl-5 pr-2.5 pt-3 pb-3 md:pl-12 md:pr-8 md:pt-4">
        <span className="font-mono text-xs tracking-widest text-background/85">
          {String(index + 1).padStart(2, "0")} / {ARTWORKS.length}
        </span>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close artwork"
          className={cn(ROUND_BUTTON, "border-transparent")}
        >
          <X className="w-6 h-6" strokeWidth={1.5} />
        </button>
      </div>

      <div className="flex-1 min-h-0 flex items-center gap-7 px-5 md:px-12">
        <div className="hidden md:block">{previous}</div>
        <ArtworkStage key={art.id} art={art} onStep={onStep} onClose={onClose} />
        <div className="hidden md:block">{next}</div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5 px-5 pt-5 pb-7 md:px-12">
        <div className="flex-1 min-w-[180px]" aria-live="polite">
          <h2 className="font-serif text-2xl md:text-3xl font-normal leading-tight">{displayTitle(art)}</h2>
          <p className="mt-1.5 font-mono text-xs text-background/80">
            {art.medium} • {art.year}
          </p>
        </div>
        <div className="flex md:hidden gap-2.5">
          {previous}
          {next}
        </div>
        <button
          type="button"
          onClick={onGetSimilar}
          className="w-full md:w-auto min-h-12 px-7 flex items-center justify-center gap-2.5 border border-background/45 rounded-xs text-[11px] font-semibold uppercase tracking-widest hover:bg-background hover:text-[#611f10] transition-colors duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-background/70"
        >
          <span>Get Something Similar</span>
          <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
        </button>
      </div>
    </motion.div>
  );
}

interface ArtworkStageProps {
  art: Artwork;
  onStep: (by: number) => void;
  onClose: () => void;
}

/** The artwork itself: fitted to the screen, or zoomed in and movable. */
function ArtworkStage({ art, onStep, onClose }: ArtworkStageProps) {
  // Zoomed width in pixels, and the clicked point (0 to 1) to keep in the middle
  const [zoom, setZoom] = useState<{ width: number; x: number; y: number } | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const didDrag = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const ratio = art.width / art.height;
  // A small copy shows straight away while the sharp one loads
  const { props: preview } = getImageProps({ src: art.imageSrc, alt: "", width: 128, height: Math.round(128 / ratio) });

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage || !zoom) return;
    stage.scrollLeft = zoom.x * stage.scrollWidth - stage.clientWidth / 2;
    stage.scrollTop = zoom.y * stage.scrollHeight - stage.clientHeight / 2;
  }, [zoom]);

  const toggleZoom = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (didDrag.current) {
      didDrag.current = false;
      return;
    }
    if (zoom) {
      setZoom(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const fromKeyboard = e.detail === 0;
    setZoom({
      width: Math.max(window.innerWidth < 768 ? 1000 : Math.min(art.width, 1900), rect.width * 1.6),
      x: fromKeyboard ? 0.5 : (e.clientX - rect.left) / rect.width,
      y: fromKeyboard ? 0.5 : (e.clientY - rect.top) / rect.height,
    });
  };

  // Mouse: drag to move around the zoomed artwork. Touch screens scroll it natively.
  const handleMouseDown = (e: React.MouseEvent) => {
    didDrag.current = false;
    dragStart.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!zoom || e.buttons !== 1 || !stageRef.current) return;
    const { x, y } = dragStart.current;
    if (Math.hypot(e.clientX - x, e.clientY - y) > DRAG_THRESHOLD) didDrag.current = true;
    if (!didDrag.current) return;
    stageRef.current.scrollLeft -= e.movementX;
    stageRef.current.scrollTop -= e.movementY;
  };

  // Touch: swipe left or right for the next or previous artwork
  const handleTouchStart = (e: React.TouchEvent) => {
    const canSwipe = !zoom && e.touches.length === 1 && (window.visualViewport?.scale ?? 1) <= 1.01;
    touchStart.current = canSwipe ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart.current) return;
    const dx = e.changedTouches[0].clientX - touchStart.current.x;
    const dy = e.changedTouches[0].clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(dx) > SWIPE_DISTANCE && Math.abs(dx) > Math.abs(dy) * 1.5) onStep(dx < 0 ? 1 : -1);
  };

  return (
    <motion.div
      ref={stageRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !zoom) onClose();
      }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className={cn(
        "flex-1 min-w-0 h-full flex [container-type:size]",
        zoom ? "overflow-auto overscroll-contain no-scrollbar rounded-xs" : "overflow-hidden touch-pan-y"
      )}
    >
      <button
        type="button"
        onClick={toggleZoom}
        aria-label={zoom ? "Zoom out" : "Zoom in"}
        className={cn(
          "block m-auto shrink-0 bg-[length:100%_100%] shadow-xl rounded-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-background/70",
          zoom ? "cursor-zoom-out active:cursor-grabbing" : "cursor-zoom-in"
        )}
        style={{
          width: zoom ? zoom.width : `min(100cqw, calc(100cqh * ${ratio}))`,
          aspectRatio: ratio,
          backgroundImage: `url("${preview.src}")`,
        }}
      >
        <Image
          src={art.imageSrc}
          alt={displayTitle(art)}
          width={art.width}
          height={art.height}
          loading="eager"
          draggable={false}
          sizes={zoom ? ZOOMED_SIZES : fittedSizes(art)}
          className="block w-full h-full rounded-xs border border-white/25"
        />
      </button>
    </motion.div>
  );
}
