"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowRightIcon } from "@/components/ui/Icons";

/* Giant writing behind the photos */
const GIANT_TEXT = "Benvenuti a Tavola";
/* How fast the giant writing moves compared with the photos (0.5 = half speed, gives depth) */
const GIANT_SPEED = 0.5;
/* How much each photo leans when it comes in, in degrees */
const LEAN = 6;
/* Short pause on the last item before the page carries on, in pixels */
const END_PAUSE = 140;

/* Temporary dishes and sample photos. These move to Sanity CMS later. */
const favourites = [
  {
    slug: "truffle-mushroom-risotto",
    name: "Truffle Mushroom Risotto",
    blurb: "Rich, creamy and full of flavour.",
    image: "https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=900&q=80",
  },
  {
    slug: "grilled-angus-steak",
    name: "Grilled Angus Steak",
    blurb: "A timeless classic.",
    image: "https://images.unsplash.com/photo-1600891964092-4316c288032e?auto=format&fit=crop&w=900&q=80",
  },
  {
    slug: "prawn-linguine",
    name: "Prawn Linguine",
    blurb: "A Mediterranean favourite.",
    image: "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=900&q=80",
  },
  {
    slug: "chocolate-fondant",
    name: "Chocolate Fondant",
    blurb: "The perfect sweet ending.",
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=80",
  },
];

type Dish = (typeof favourites)[number];

/** Photo card: comes in leaning, then straightens as it reaches the middle of the screen. */
function DishCard({ dish, index, x }: { dish: Dish; index: number; x: MotionValue<number> }) {
  const ref = useRef<HTMLLIElement>(null);
  const reduce = useReducedMotion();
  const rotate = useTransform(x, (moved) => {
    const card = ref.current;
    if (!card || reduce) return 0;
    const middle = card.offsetLeft + card.offsetWidth / 2 + moved;
    const fromMiddle = (middle - window.innerWidth / 2) / (window.innerWidth / 2);
    return Math.min(1, Math.max(0, fromMiddle)) * LEAN * (index % 2 ? 1 : -1);
  });

  return (
    <li ref={ref} className={`w-(--card) shrink-0 ${index % 2 ? "translate-y-5 lg:translate-y-8" : ""}`}>
      <motion.div style={{ rotate }}>
        <Link
          href={`/menu#${dish.slug}`}
          aria-label={`Explore dish: ${dish.name}`}
          draggable={false}
          className="group relative block rounded-2xl shadow-[0_26px_44px_-20px_rgba(60,40,15,0.55)] lg:rounded-3xl"
        >
          <div className="relative aspect-[4/5] overflow-hidden rounded-[inherit] bg-teal">
            <Image
              src={dish.image}
              alt=""
              fill
              draggable={false}
              sizes="(min-width: 1024px) 24vw, 66vw"
              className="object-cover transition-transform duration-700 group-hover:scale-107"
            />
            {/* Soft fade so the name stays readable on any photo */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-black/80 via-black/35 to-transparent"
            />
            <div className="absolute inset-x-0 bottom-0 p-4 text-center lg:p-6">
              <h3 className="font-display text-[1.7rem] leading-none font-normal tracking-wide text-ivory uppercase not-italic sm:text-3xl lg:text-4xl">
                {dish.name}
              </h3>
              <p className="mt-1.5 font-accent text-base leading-tight text-ivory/90 italic lg:text-xl">{dish.blurb}</p>
            </div>
          </div>
          {/* Number on the corner */}
          <span
            aria-hidden="true"
            className="absolute -top-5 right-2 font-display text-4xl leading-none text-copper lg:-top-8 lg:right-3 lg:text-6xl"
          >
            {String(index + 1).padStart(2, "0")}
          </span>
        </Link>
      </motion.div>
    </li>
  );
}

/**
 * "Our Guest Favourites": the section sticks to the screen while the page is scrolled,
 * the dishes glide left, and giant writing moves slowly behind them. Same on phone and PC.
 */
export function Dishes() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLUListElement>(null);
  const reduce = useReducedMotion();

  const target = useMotionValue(0);
  const glide = useSpring(target, { stiffness: 220, damping: 36, mass: 0.5 });
  const x = reduce ? target : glide;
  const giantX = useTransform(x, (v) => v * GIANT_SPEED);

  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    const row = rowRef.current;
    if (!track || !stage || !row) return;

    let distance = 0; // how far the dishes travel
    let stickyTop = 0;

    const update = () => {
      const scrolled = stickyTop - track.getBoundingClientRect().top;
      target.set(-Math.min(distance, Math.max(0, scrolled)));
    };
    const setup = () => {
      stickyTop = parseFloat(getComputedStyle(stage).top) || 0;
      distance = Math.max(0, row.scrollWidth - stage.clientWidth);
      track.style.height = `${stage.offsetHeight + distance + END_PAUSE}px`;
      update();
    };
    /** Scrolls the page to the point where the dishes have moved this far. */
    const goTo = (moved: number, behavior: ScrollBehavior) => {
      const start = track.getBoundingClientRect().top + window.scrollY - stickyTop;
      window.scrollTo({ top: start + Math.min(distance, Math.max(0, moved)), behavior });
    };

    // Sideways swipe on the photos moves them too
    let lastX: number | null = null;
    const onDown = (e: PointerEvent) => {
      lastX = e.pointerType === "touch" ? e.clientX : null;
    };
    const onMove = (e: PointerEvent) => {
      if (lastX === null) return;
      const step = lastX - e.clientX;
      lastX = e.clientX;
      goTo(stickyTop - track.getBoundingClientRect().top + step, "instant");
    };
    const onUp = () => {
      lastX = null;
    };
    // Keyboard: bring the focused dish into view
    const onFocus = (e: FocusEvent) => {
      const link = e.target as HTMLElement;
      const item = link.closest("li");
      if (item && link.matches(":focus-visible")) {
        goTo(item.offsetLeft + item.offsetWidth / 2 - stage.clientWidth / 2, "instant");
      }
    };

    setup();
    const resize = new ResizeObserver(setup);
    resize.observe(stage);
    resize.observe(row);
    window.addEventListener("scroll", update, { passive: true });
    row.addEventListener("pointerdown", onDown);
    row.addEventListener("pointermove", onMove);
    row.addEventListener("pointerup", onUp);
    row.addEventListener("pointercancel", onUp);
    row.addEventListener("focusin", onFocus);

    return () => {
      resize.disconnect();
      window.removeEventListener("scroll", update);
      row.removeEventListener("pointerdown", onDown);
      row.removeEventListener("pointermove", onMove);
      row.removeEventListener("pointerup", onUp);
      row.removeEventListener("pointercancel", onUp);
      row.removeEventListener("focusin", onFocus);
      track.style.height = "";
    };
  }, [target]);

  return (
    <section aria-labelledby="favourites-title" className="bg-white">
      <div ref={trackRef}>
        <div
          ref={stageRef}
          className="sticky top-16 flex h-[calc(100svh-4rem)] [--card:min(66vw,20rem,calc((100svh-21rem)*0.8))] min-h-[30rem] flex-col overflow-clip lg:top-20 lg:h-[calc(100svh-5rem)] lg:[--card:min(24vw,calc((100svh-24rem)*0.8))]"
        >
          {/* Heading */}
          <div className="container-site relative z-10 w-full pt-10 lg:pt-12">
            <p className="text-xs font-semibold tracking-[0.25em] text-copper-deep uppercase sm:text-sm">
              A Taste to Remember
            </p>
            <h2 id="favourites-title" className="mt-2 font-display text-4xl leading-none text-teal sm:text-5xl lg:text-6xl">
              Our Guest <span className="text-copper">Favourites</span>
            </h2>
            <p className="mt-2 hidden font-accent text-2xl text-charcoal/75 italic lg:block">
              Discover the dishes that bring everyone back to the table.
            </p>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center">
            {/* Giant writing behind the photos */}
            <motion.p
              aria-hidden="true"
              style={{ x: giantX }}
              className="pointer-events-none absolute left-0 -translate-y-[calc(var(--card)*0.55)] pl-4 font-display text-[min(20rem,38svh)] leading-none whitespace-nowrap text-copper/20 uppercase select-none lg:translate-y-0 lg:text-[min(30rem,55svh)] lg:text-copper/15"
            >
              {GIANT_TEXT}
            </motion.p>

            {/* Dishes */}
            <motion.ul
              ref={rowRef}
              aria-label="Guest favourites"
              style={{ x }}
              className="relative flex w-max touch-pan-y items-center gap-6 px-5 sm:px-8 lg:gap-12 lg:pr-24 lg:pl-[30vw]"
            >
              {favourites.map((dish, i) => (
                <DishCard key={dish.slug} dish={dish} index={i} x={x} />
              ))}

              {/* Last stop: round link to the full menu */}
              <li className="shrink-0">
                <Link
                  href="/menu"
                  draggable={false}
                  className="flex h-[calc(var(--card)*0.85)] w-[calc(var(--card)*0.85)] flex-col items-center justify-center gap-3 rounded-full bg-teal p-4 text-center text-ivory transition-[background-color,transform] duration-300 hover:scale-104 hover:bg-copper-deep"
                >
                  <span className="font-display text-3xl leading-none uppercase lg:text-5xl">Explore full menu</span>
                  <ArrowRightIcon size={24} className="text-copper-light" />
                </Link>
              </li>
            </motion.ul>
          </div>
        </div>
      </div>
    </section>
  );
}