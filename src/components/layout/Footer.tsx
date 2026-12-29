"use client";

import Image from "next/image";
import Link from "next/link";
import { scrollToSection } from "@/lib/sections";

export default function Footer() {
  // On the homepage, scroll smoothly. From other pages, the link opens the homepage at that section.
  const handleSectionClick = (e: React.MouseEvent, id: string) => {
    if (scrollToSection(id)) e.preventDefault();
  };

  return (
    <footer className="bg-surface/60 border-t border-text/10 pt-24 pb-16">
      <div className="max-w-[1550px] mx-auto px-6 md:px-12 flex flex-col justify-between min-h-[300px]">
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-start">
          <div className="md:col-span-8 lg:col-span-8">
            <div className="relative w-full max-w-[320px] sm:max-w-[460px] md:max-w-[580px] lg:max-w-[680px] aspect-[2054/1035]">
              <Image 
                src="/artworks/BrandLogoTrimmed.PNG"
                alt="Chompify Brand Logo"
                fill
                className="object-contain object-left brightness-0 invert"
                priority
              />
              <p className="absolute top-[65.5%] left-[2%] sm:left-[4%] md:left-[5%] font-mono text-[5.2px] sm:text-[7.5px] md:text-[9.5px] lg:text-[10.5px] xl:text-[11.5px] uppercase tracking-tight text-text leading-none select-none pointer-events-none whitespace-nowrap">
                Saanvi • Digital Art Portfolio & Commission Studio
              </p>
            </div>
          </div>

          <div className="md:col-span-4 flex flex-col md:flex-row justify-between md:justify-end gap-12 font-sans text-xs uppercase tracking-widest pt-4 sm:pt-6">
            <div className="space-y-3">
              <span className="font-mono text-muted/50 block mb-2">Navigation</span>
              <div>
                <Link
                  href="/#portfolio"
                  onClick={(e) => handleSectionClick(e, "portfolio")}
                  className="text-text/80 hover:text-primary transition-colors cursor-pointer"
                >
                  Portfolio
                </Link>
              </div>
              <div>
                <Link href="/gallery" className="text-text/80 hover:text-primary transition-colors">
                  Gallery
                </Link>
              </div>
              <div>
                <Link
                  href="/#pricing"
                  onClick={(e) => handleSectionClick(e, "pricing")}
                  className="text-text/80 hover:text-primary transition-colors cursor-pointer"
                >
                  Pricing
                </Link>
              </div>
              <div>
                <Link
                  href="/#contact"
                  onClick={(e) => handleSectionClick(e, "contact")}
                  className="text-text/80 hover:text-primary transition-colors cursor-pointer"
                >
                  Commission
                </Link>
              </div>
              <div>
                <Link
                  href="/#about"
                  onClick={(e) => handleSectionClick(e, "about")}
                  className="text-text/80 hover:text-primary transition-colors cursor-pointer"
                >
                  About
                </Link>
              </div>
            </div>

            <div className="space-y-3">
              <span className="font-mono text-muted/50 block mb-2">Socials</span>
              <div><a href="https://www.instagram.com/chompify" target="_blank" rel="noopener noreferrer" className="text-text/80 hover:text-primary transition-colors">Instagram</a></div>
              <div><a href="https://vgen.co/chompify" target="_blank" rel="noopener noreferrer" className="text-text/80 hover:text-primary transition-colors">VGen</a></div>
              <div><a href="https://ko-fi.com/chompify" target="_blank" rel="noopener noreferrer" className="text-text/80 hover:text-primary transition-colors">Ko-fi</a></div>
              <div><a href="https://www.threads.com/@chompify" target="_blank" rel="noopener noreferrer" className="text-text/80 hover:text-primary transition-colors">Threads</a></div>
              <div><a href="mailto:chompifycomms@gmail.com" className="text-text/80 hover:text-primary transition-colors">Gmail</a></div>
              <div><a href="https://www.patreon.com/cw/chompify" target="_blank" rel="noopener noreferrer" className="text-text/80 hover:text-primary transition-colors">Patreon</a></div>
            </div>
          </div>
        </div>

        <div className="pt-16 mt-16 border-t border-text/10 flex flex-col sm:flex-row justify-between items-center font-mono text-[11px] text-muted/60">
          <span>&copy; {new Date().getFullYear()} Saanvi. All rights reserved.</span>
          <span className="mt-2 sm:mt-0">Chompify Digital Art Studio</span>
        </div>

      </div>
    </footer>
  );
}
