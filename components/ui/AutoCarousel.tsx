"use client";

import { useEffect, useRef, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
  label: string;
};

/* How far you swipe up to move the cards: higher = slower, more controlled */
const SWIPE_LENGTH = 2.5;
/* Short pause on the last card before the page carries on, in pixels */
const END_PAUSE = 120;

/**
 * Row of cards. On phones the section sticks while you swipe up, and the cards move left.
 * A sideways swipe on the cards works too. Tablet and desktop just show the normal grid.
 * Needs a parent with data-pin-track whose first child is sticky on phones.
 */
export function AutoCarousel({ children, className, label }: Props) {
  const ref = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const list = ref.current;
    const track = list?.closest<HTMLElement>("[data-pin-track]");
    const pin = track?.firstElementChild as HTMLElement | null | undefined;
    if (!list || !track || !pin) return;

    const isPhone = window.matchMedia("(max-width: 639px)");
    let distance = 0; // how far the cards can move left
    let stickyTop = 0;
    let frame = 0;

    // Move the cards to match how far the page has scrolled
    const update = () => {
      frame = 0;
      if (distance <= 0) return;
      const scrolled = stickyTop - track.getBoundingClientRect().top;
      const progress = Math.min(1, Math.max(0, scrolled / (distance * SWIPE_LENGTH)));
      list.scrollLeft = progress * distance;
    };
    const requestUpdate = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const setup = () => {
      if (!isPhone.matches) {
        distance = 0;
        track.style.height = "";
        list.style.cssText = "";
        return;
      }
      list.style.overflowX = "hidden";
      list.style.scrollSnapType = "none";
      list.style.touchAction = "pan-y";
      distance = list.scrollWidth - list.clientWidth;
      stickyTop = parseFloat(getComputedStyle(pin).top) || 0;
      track.style.height = distance > 0 ? `${pin.offsetHeight + distance * SWIPE_LENGTH + END_PAUSE}px` : "";
      update();
    };

    // Sideways swipe on the cards: scroll the page by the same amount, so both stay in step
    let lastX: number | null = null;
    const onDown = (e: PointerEvent) => {
      lastX = e.pointerType === "touch" && distance > 0 ? e.clientX : null;
    };
    const onMove = (e: PointerEvent) => {
      if (lastX === null) return;
      const start = track.getBoundingClientRect().top + window.scrollY - stickyTop;
      const end = start + distance * SWIPE_LENGTH;
      const next = window.scrollY + (lastX - e.clientX) * SWIPE_LENGTH;
      lastX = e.clientX;
      window.scrollTo({ top: Math.min(end, Math.max(start, next)), behavior: "instant" });
    };
    const onUp = () => {
      lastX = null;
    };

    setup();
    const resize = new ResizeObserver(setup);
    resize.observe(list);
    resize.observe(pin);
    window.addEventListener("scroll", requestUpdate, { passive: true });
    list.addEventListener("pointerdown", onDown);
    list.addEventListener("pointermove", onMove);
    list.addEventListener("pointerup", onUp);
    list.addEventListener("pointercancel", onUp);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", requestUpdate);
      list.removeEventListener("pointerdown", onDown);
      list.removeEventListener("pointermove", onMove);
      list.removeEventListener("pointerup", onUp);
      list.removeEventListener("pointercancel", onUp);
      track.style.height = "";
      list.style.cssText = "";
    };
  }, []);

  return (
    <ul ref={ref} aria-label={label} className={className}>
      {children}
    </ul>
  );
}