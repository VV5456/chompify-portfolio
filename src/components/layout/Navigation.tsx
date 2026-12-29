"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { scrollToSection } from "@/lib/sections";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// Homepage sections, plus pages of their own (with an href)
const NAV_ITEMS: { label: string; id: string; href?: string }[] = [
  { label: "Portfolio", id: "portfolio" },
  { label: "Gallery", id: "gallery", href: "/gallery" },
  { label: "Pricing", id: "pricing" },
  { label: "Commission", id: "contact" },
  { label: "About", id: "about" },
];

export default function Navigation() {
  const router = useRouter();
  const pathname = usePathname();
  // The homepage opens on the logo, so its menu only appears after scrolling. Other pages always show it.
  const isHome = pathname === "/";
  const [isScrolled, setIsScrolled] = useState(false);
  const isVisible = isScrolled || !isHome;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  // Section to scroll to once the mobile menu has closed. Scrolling any earlier is
  // cancelled, because Framer Motion restores the scroll position as the menu collapses.
  const pendingScrollId = useRef<string | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY > 150;
      setIsScrolled(scrolled);
      if (!scrolled && isHome) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isHome]);

  const goToSection = (id: string) => {
    if (!scrollToSection(id)) router.push(`/#${id}`);
  };

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-in-out",
        isVisible
          ? "opacity-100 pointer-events-auto translate-y-0 bg-background/90 backdrop-blur-md py-4 border-b border-text/10 shadow-sm" 
          : "opacity-0 pointer-events-none -translate-y-full"
      )}
    >
      <div className="max-w-[1550px] mx-auto px-6 md:px-12 flex justify-between items-center">
        {/* Studio Brand Header */}
        <div 
          className="group flex items-baseline gap-2 cursor-pointer select-none" 
          onClick={() => {
            setMobileMenuOpen(false);
            if (isHome) {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
              router.push("/");
            }
          }}
        >
          <span className="font-serif text-2xl md:text-3xl font-normal tracking-wide text-text group-hover:text-primary transition-colors duration-300">
            CHOMPIFY
          </span>
          <span className="hidden sm:inline font-sans text-[10px] tracking-widest text-muted/70">
            by SAANVI
          </span>
        </div>
        
        {/* Desktop Navigation Items (Hidden on Mobile) */}
        <nav className="hidden md:flex items-center space-x-6 md:space-x-10 font-sans text-xs uppercase tracking-widest font-medium">
          {NAV_ITEMS.map(({ label, id, href }) => {
            const isCurrent = href === pathname;
            const className = cn(
              "relative hover:text-text transition-colors duration-300 group py-1 normal-case",
              isCurrent ? "text-text" : "text-text/80"
            );
            const content = (
              <>
                <span>{label}</span>
                <span
                  className={cn(
                    "absolute bottom-0 left-0 h-[1px] bg-primary group-hover:w-full transition-all duration-300",
                    isCurrent ? "w-full" : "w-0"
                  )}
                />
              </>
            );
            return href ? (
              <Link key={id} href={href} aria-current={isCurrent ? "page" : undefined} className={className}>
                {content}
              </Link>
            ) : (
              <button key={id} onClick={() => goToSection(id)} className={className}>
                {content}
              </button>
            );
          })}
        </nav>

        {/* Mobile 3-Bar Burger Button (Only on Mobile) */}
        <button
          onClick={() => {
            pendingScrollId.current = null;
            setMobileMenuOpen(!mobileMenuOpen);
          }}
          className="md:hidden p-2 -mr-2 text-text hover:text-primary transition-colors focus:outline-none"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <Menu className="w-6 h-6" />
          )}
        </button>
      </div>

      {/* Mobile Navigation Dropdown Menu */}
      <AnimatePresence
        onExitComplete={() => {
          const id = pendingScrollId.current;
          pendingScrollId.current = null;
          if (id) goToSection(id);
        }}
      >
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="md:hidden overflow-hidden bg-background/95 backdrop-blur-md border-b border-text/10 shadow-lg px-6 py-4 mt-4"
          >
            <nav className="flex flex-col space-y-3 font-sans text-xs uppercase tracking-widest font-medium">
              {NAV_ITEMS.map(({ label, id, href }) => {
                const isCurrent = href === pathname;
                const className = cn(
                  "flex items-center justify-between text-left hover:text-primary transition-colors py-2 border-b border-text/5 last:border-none normal-case",
                  isCurrent ? "text-primary" : "text-text/90"
                );
                return href ? (
                  <Link
                    key={id}
                    href={href}
                    aria-current={isCurrent ? "page" : undefined}
                    onClick={() => setMobileMenuOpen(false)}
                    className={className}
                  >
                    {label}
                  </Link>
                ) : (
                  <button
                    key={id}
                    onClick={() => {
                      pendingScrollId.current = id;
                      setMobileMenuOpen(false);
                    }}
                    className={className}
                  >
                    {label}
                  </button>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
