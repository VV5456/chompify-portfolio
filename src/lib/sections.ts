// Homepage sections the menus link to: the element to scroll to, and the space to leave for the header
const SECTIONS: Record<string, { targets: string[]; offset: number }> = {
  portfolio: { targets: ["portfolio-marquee", "portfolio"], offset: 60 },
  pricing: { targets: ["pricing-grid", "pricing"], offset: 90 },
  contact: { targets: ["contact"], offset: 70 },
  about: { targets: ["about"], offset: 0 },
};

/** Scrolls to a homepage section. Returns false if the section isn't on the current page. */
export function scrollToSection(id: string, behavior: ScrollBehavior = "smooth"): boolean {
  const section = SECTIONS[id];
  const el = section?.targets.map((target) => document.getElementById(target)).find(Boolean);
  if (!el) return false;

  window.scrollTo({
    top: el.getBoundingClientRect().top + window.scrollY - section.offset,
    behavior,
  });
  return true;
}
