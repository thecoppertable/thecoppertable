"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/* How softly the page glides to a stop: lower = longer glide, higher = quicker stop */
const GLIDE = 0.08;

/** PC only: the page keeps gliding a little after the mouse or trackpad stops. Phones keep their own natural glide. */
export function SmoothScroll() {
  const pathname = usePathname();
  const inStudio = pathname.startsWith("/studio");

  useEffect(() => {
    if (inStudio) return; // leave the CMS alone
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      lerp: GLIDE,
      autoRaf: true,
      anchors: true,
      // Do nothing while the mobile menu is open
      virtualScroll: () => document.body.style.overflow !== "hidden",
    });
    return () => lenis.destroy();
  }, [inStudio]);

  return null;
}
