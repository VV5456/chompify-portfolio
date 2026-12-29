"use client";

import { useEffect, useState, type CSSProperties, type RefObject } from "react";
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "framer-motion";
import Image from "next/image";
import { Sparkles } from "lucide-react";

interface Sketch {
  id: string;
  src: string;
  alt: string;
  className: string;
  delay: number;
  /** Which movement in globals.css suits the object */
  motion: "swing" | "sway" | "turn" | "flap" | "glide" | "breathe" | "hover" | "candle";
  /** Seconds for one swing, beat or turn */
  pace: number;
  /** Seconds to float from one end of its path to the other */
  drift: number;
  /** Pixels it shifts with the mouse; nearer sketches move further */
  depth: number;
}

const SKETCHES: Sketch[] = [
  {
    id: "grimoire_1",
    src: "/sketches/grimoire_dagger.png",
    alt: "Grimoire with Dagger Sketch",
    className: "top-[2%] left-[2%] sm:left-[4%] w-[70px] sm:w-[95px] md:w-[115px] -rotate-12",
    delay: 0.1,
    motion: "hover",
    pace: 4.2,
    drift: 2.6,
    depth: 26,
  },
  {
    id: "sword_1",
    src: "/sketches/ornate_sword.png",
    alt: "Ornate Rapier Sword Sketch",
    className: "top-[3%] left-[22%] sm:left-[25%] w-[32px] sm:w-[45px] md:w-[58px] rotate-6",
    delay: 0.25,
    motion: "sway",
    pace: 4.6,
    drift: 3.1,
    depth: 16,
  },
  {
    id: "key_1",
    src: "/sketches/antique_key.png",
    alt: "Antique Skeleton Key Sketch",
    className: "top-[28%] left-[1%] sm:left-[3%] w-[26px] sm:w-[36px] md:w-[45px] -rotate-[30deg]",
    delay: 0.3,
    motion: "swing",
    pace: 2.9,
    drift: 3.6,
    depth: 34,
  },
  {
    id: "crescent_2",
    src: "/sketches/crescent_blade.png",
    alt: "Crescent Scimitar Blade Sketch",
    className: "top-[48%] left-[12%] sm:left-[15%] w-[30px] sm:w-[42px] md:w-[52px] -rotate-[35deg]",
    delay: 0.35,
    motion: "sway",
    pace: 3.9,
    drift: 3.0,
    depth: 40,
  },
  {
    id: "candle_1",
    src: "/sketches/candlestick.png",
    alt: "Candlestick & Flame Sketch",
    className: "bottom-[2%] left-[2%] sm:left-[4%] w-[38px] sm:w-[50px] md:w-[62px] -rotate-6",
    delay: 0.4,
    motion: "candle",
    pace: 4.4,
    drift: 3.5,
    depth: 18,
  },
  {
    id: "clouds_1",
    src: "/sketches/celestial_clouds.png",
    alt: "Celestial Sun & Clouds Sketch",
    className: "top-[2%] right-[22%] sm:right-[25%] w-[70px] sm:w-[100px] md:w-[120px] -rotate-3",
    delay: 0.2,
    motion: "glide",
    pace: 7.5,
    drift: 4.0,
    depth: 12,
  },
  {
    id: "crescent_1",
    src: "/sketches/crescent_blade.png",
    alt: "Crescent Scimitar Blade Sketch",
    className: "top-[3%] right-[2%] sm:right-[4%] w-[36px] sm:w-[52px] md:w-[66px] rotate-[15deg]",
    delay: 0.15,
    motion: "sway",
    pace: 5.1,
    drift: 3.4,
    depth: 24,
  },
  {
    id: "mirror_1",
    src: "/sketches/cracked_mirror.png",
    alt: "Cracked Oval Mirror Sketch",
    className: "top-[32%] right-[1%] sm:right-[3%] w-[45px] sm:w-[65px] md:w-[82px] rotate-6",
    delay: 0.35,
    motion: "turn",
    pace: 4.8,
    drift: 3.9,
    depth: 32,
  },
  {
    id: "sword_2",
    src: "/sketches/ornate_sword.png",
    alt: "Ornate Rapier Sword Sketch",
    className: "top-[52%] right-[12%] sm:right-[15%] w-[28px] sm:w-[40px] md:w-[50px] -rotate-[15deg]",
    delay: 0.4,
    motion: "sway",
    pace: 4.1,
    drift: 4.3,
    depth: 38,
  },
  {
    id: "key_2",
    src: "/sketches/antique_key.png",
    alt: "Antique Skeleton Key Sketch",
    className: "bottom-[26%] right-[1%] sm:right-[3%] w-[24px] sm:w-[34px] md:w-[42px] rotate-[40deg]",
    delay: 0.45,
    motion: "swing",
    pace: 3.4,
    drift: 3.8,
    depth: 28,
  },
  {
    id: "candle_2",
    src: "/sketches/candlestick.png",
    alt: "Candlestick Sketch",
    className: "bottom-[2%] left-[24%] sm:left-[28%] w-[32px] sm:w-[44px] md:w-[55px] rotate-[12deg]",
    delay: 0.48,
    motion: "candle",
    pace: 3.7,
    drift: 3.1,
    depth: 22,
  },
  {
    id: "wings",
    src: "/sketches/feathered_wings.png",
    alt: "Feathered Wings Sketch",
    className: "bottom-[0%] left-[50%] -translate-x-1/2 w-[50px] sm:w-[72px] md:w-[90px] rotate-3",
    delay: 0.45,
    motion: "flap",
    pace: 1.5,
    drift: 3.5,
    depth: 20,
  },
  {
    id: "clouds_2",
    src: "/sketches/celestial_clouds.png",
    alt: "Celestial Clouds Sketch",
    className: "bottom-[2%] right-[22%] sm:right-[26%] w-[60px] sm:w-[85px] md:w-[100px] rotate-6",
    delay: 0.52,
    motion: "glide",
    pace: 6.4,
    drift: 3.0,
    depth: 14,
  },
  {
    id: "floral",
    src: "/sketches/floral_flourish.png",
    alt: "Floral Blossom Flourish Sketch",
    className: "bottom-[2%] right-[2%] sm:right-[4%] w-[55px] sm:w-[78px] md:w-[95px] rotate-12",
    delay: 0.5,
    motion: "breathe",
    pace: 3.8,
    drift: 3.4,
    depth: 24,
  },
];

// Share of the candle drawing taken up by the flame
const FLAME = 19;

interface HeroSketchesProps {
  heroRef: RefObject<HTMLDivElement | null>;
  scrollProgress: MotionValue<number>;
}

export default function HeroSketches({ heroRef, scrollProgress }: HeroSketchesProps) {
  const [activeId, setActiveId] = useState<string | null>(null);

  // Mouse position across the hero, from -1 to 1, eased so the sketches trail behind it
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const x = useSpring(pointerX, { stiffness: 45, damping: 16 });
  const y = useSpring(pointerY, { stiffness: 45, damping: 16 });

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const follow = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const box = hero.getBoundingClientRect();
      pointerX.set(((e.clientX - box.left) / box.width) * 2 - 1);
      pointerY.set(((e.clientY - box.top) / box.height) * 2 - 1);
    };
    const settle = () => {
      pointerX.set(0);
      pointerY.set(0);
    };

    hero.addEventListener("pointermove", follow);
    hero.addEventListener("pointerleave", settle);
    return () => {
      hero.removeEventListener("pointermove", follow);
      hero.removeEventListener("pointerleave", settle);
    };
  }, [heroRef, pointerX, pointerY]);

  const layer = { x, y, scrollProgress };

  return (
    <>
      {SKETCHES.map((sketch) => (
        <HeroSketch
          key={sketch.id}
          {...layer}
          sketch={sketch}
          isActive={activeId === sketch.id}
          onToggle={() => setActiveId((current) => (current === sketch.id ? null : sketch.id))}
        />
      ))}
      <HeroSparkle {...layer} depth={46} pace={2.6} className="top-[18%] left-[14%] sm:left-[16%] md:left-[18%]" iconClassName="w-5 h-5" />
      <HeroSparkle {...layer} depth={52} pace={3.3} className="bottom-[18%] right-[14%] sm:right-[16%] md:right-[18%]" iconClassName="w-6 h-6" />
    </>
  );
}

interface Layer {
  x: MotionValue<number>;
  y: MotionValue<number>;
  scrollProgress: MotionValue<number>;
}

// Nearer layers shift further with the mouse and rise faster on scroll
function useDepth({ x, y, scrollProgress }: Layer, depth: number) {
  return {
    x: useTransform(x, (value) => value * -depth),
    y: useTransform([y, scrollProgress], ([pointer, scroll]: number[]) => pointer * -depth * 0.7 - scroll * (90 + depth * 5)),
  };
}

interface HeroSketchProps extends Layer {
  sketch: Sketch;
  isActive: boolean;
  onToggle: () => void;
}

function HeroSketch({ sketch, isActive, onToggle, ...layer }: HeroSketchProps) {
  const image = (style?: CSSProperties) => (
    <Image
      src={sketch.src}
      alt={sketch.alt}
      width={160}
      height={160}
      unoptimized
      style={style}
      className="w-full h-auto object-contain select-none pointer-events-none brightness-0 invert"
    />
  );

  return (
    <motion.div
      style={useDepth(layer, sketch.depth)}
      initial={{ opacity: 0, scale: 0.7 }}
      animate={{
        opacity: isActive ? 0.95 : [0.32, 0.5, 0.32],
        scale: isActive ? 1.3 : 1,
      }}
      whileHover={{
        opacity: 0.95,
        scale: 1.15,
        transition: { duration: 0.25, ease: "easeOut" },
      }}
      transition={{
        opacity: isActive ? { duration: 0.3 } : { duration: sketch.drift * 2, repeat: Infinity, ease: "easeInOut" },
        scale: { duration: 0.8, delay: isActive ? 0 : sketch.delay },
      }}
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      className={`absolute ${sketch.className} ${isActive ? "z-30" : "z-20 hover:z-30"} cursor-pointer pointer-events-auto will-change-transform`}
    >
      <div className="sketch-drift" style={{ "--drift-time": `${sketch.drift}s` } as CSSProperties}>
        <div className={`sketch-${sketch.motion}`} style={{ "--pace": `${sketch.pace}s` } as CSSProperties}>
          {sketch.motion === "candle" ? (
            <>
              {image({ clipPath: `inset(${FLAME}% 0 0 0)` })}
              <div aria-hidden="true" className="sketch-flame absolute inset-0" style={{ transformOrigin: `50% ${FLAME}%` }}>
                {image({ clipPath: `inset(0 0 ${100 - FLAME}% 0)` })}
              </div>
            </>
          ) : (
            image()
          )}
        </div>
      </div>
    </motion.div>
  );
}

interface HeroSparkleProps extends Layer {
  depth: number;
  pace: number;
  className: string;
  iconClassName: string;
}

function HeroSparkle({ depth, pace, className, iconClassName, ...layer }: HeroSparkleProps) {
  return (
    <motion.div
      style={useDepth(layer, depth)}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 1 }}
      className={`absolute ${className} text-accent/80 hidden sm:block pointer-events-none z-10`}
    >
      <div className="sketch-drift" style={{ "--drift-time": `${pace}s` } as CSSProperties}>
        <Sparkles className={`${iconClassName} sketch-twinkle`} style={{ "--pace": `${pace}s` } as CSSProperties} />
      </div>
    </motion.div>
  );
}
