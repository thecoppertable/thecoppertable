"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { ArrowRightIcon, PauseIcon, PlayIcon } from "@/components/ui/Icons";

/* Ratings from Google Maps, checked 28 December 2026. Update them from time to time. */
const branches = [
  {
    name: "Al Zahia, Sharjah",
    rating: "4.8",
    count: "5,400+",
    link: "https://search.google.com/local/reviews?placeid=ChIJKwoOpnlfXz4R4yrIU35rKAQ",
  },
  {
    name: "Umm Al Quwain",
    rating: "4.9",
    count: "1,400+",
    link: "https://search.google.com/local/reviews?placeid=ChIJp-HnaDn_9T4RjoPvR_yd7CA",
  },
];

/* Short lines from real Google reviews, word for word. Never add invented ones.
   Add the guest's first name in "guest" to show it. */
const reviews = [
  { quote: "The food was beautifully presented, with great attention to detail.", guest: "", branch: "Al Zahia" },
  { quote: "Love their chicken schnitzel the most! Been going there for two years.", guest: "", branch: "Al Zahia" },
  { quote: "Atmosphere and ambience was truly warming and overall amazing.", guest: "", branch: "Umm Al Quwain" },
  { quote: "The steak was incredibly tender, the salad was fresh and delicious.", guest: "", branch: "Al Zahia" },
  { quote: "The dishes were delicious, well-prepared, and beautifully presented.", guest: "", branch: "Umm Al Quwain" },
];

/* How long each quote stays, in milliseconds */
const STAY = 6500;

/** Row of stars, filled to match the rating (4.8 fills 96%). */
function Stars({ rating }: { rating: string }) {
  const row = "★★★★★";
  return (
    <span aria-hidden="true" className="relative inline-block text-base leading-none tracking-[0.2em] text-copper/25">
      {row}
      <span
        className="absolute inset-0 overflow-hidden whitespace-nowrap text-copper"
        style={{ width: `${(Number(rating) / 5) * 100}%` }}
      >
        {row}
      </span>
    </span>
  );
}

/** Guest reviews: one quote at a time with plenty of space, and the real Google rating of each branch. */
export function Reviews() {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const reduce = useReducedMotion();
  const auto = playing && !reduce;

  useEffect(() => {
    if (!auto) return;
    const timer = window.setTimeout(() => setActive((i) => (i + 1) % reviews.length), STAY);
    return () => window.clearTimeout(timer);
  }, [active, auto]);

  const go = (step: number) => {
    setPlaying(false);
    setActive((i) => (i + step + reviews.length) % reviews.length);
  };
  const review = reviews[active];
  const control =
    "flex h-11 w-11 items-center justify-center rounded-full border border-copper/60 text-copper-deep transition-colors hover:bg-teal hover:text-ivory";

  return (
    <section aria-labelledby="reviews-title" className="relative overflow-clip bg-[#fbf6ec] py-16 sm:py-20 lg:py-28">
      {/* Large quote mark behind the words */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 font-accent text-[20rem] leading-none text-copper/12 select-none lg:text-[30rem]"
      >
        “
      </span>

      <div className="container-site relative text-center">
        <p className="text-xs font-semibold tracking-[0.25em] text-copper-deep uppercase sm:text-sm">Guest Reviews</p>
        <h2 id="reviews-title" className="mt-2 font-display text-4xl leading-none text-teal sm:text-5xl lg:text-6xl">
          Loved by our <span className="text-copper">Guests</span>
        </h2>

        {/* One quote at a time. The hidden copies keep the height steady. */}
        <div className="mx-auto mt-10 grid max-w-4xl items-center lg:mt-14">
          {reviews.map((r) => (
            <div key={r.quote} aria-hidden="true" className="invisible col-start-1 row-start-1">
              <p className="font-accent text-[1.9rem] leading-tight italic sm:text-5xl lg:text-6xl">“{r.quote}”</p>
              <p className="mt-6 text-sm">.</p>
            </div>
          ))}
          <div className="col-start-1 row-start-1" aria-live={auto ? "off" : "polite"}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.blockquote
                key={active}
                initial={{ opacity: 0, y: reduce ? 0 : 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: reduce ? 0 : -12 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              >
                <p className="font-accent text-[1.9rem] leading-tight text-balance text-teal italic sm:text-5xl lg:text-6xl">
                  “{review.quote}”
                </p>
                <footer className="mt-6 text-xs font-semibold tracking-[0.18em] text-copper-deep uppercase sm:text-sm">
                  {review.guest || "Google review"} · {review.branch}
                </footer>
              </motion.blockquote>
            </AnimatePresence>
          </div>
        </div>

        {/* Controls */}
        <div className="mt-8 flex items-center justify-center gap-4">
          <button type="button" onClick={() => go(-1)} aria-label="Previous review" className={control}>
            <ArrowRightIcon size={16} className="rotate-180" />
          </button>
          {!reduce && (
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? "Pause reviews" : "Play reviews"}
              className={control}
            >
              {playing ? <PauseIcon size={14} /> : <PlayIcon size={14} />}
            </button>
          )}
          <button type="button" onClick={() => go(1)} aria-label="Next review" className={control}>
            <ArrowRightIcon size={16} />
          </button>
        </div>

        {/* Google rating of each branch */}
        <ul className="mx-auto mt-12 grid max-w-3xl grid-cols-2 divide-x divide-copper/30 border-y border-copper/30 lg:mt-16">
          {branches.map((b) => (
            <li key={b.name}>
              <a
                href={b.link}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${b.name}: ${b.rating} out of 5 from ${b.count} Google reviews. Read them on Google.`}
                className="group flex h-full flex-col items-center px-2 py-7 transition-colors hover:bg-white lg:py-9"
              >
                <span className="font-display text-6xl leading-none text-teal lg:text-8xl">{b.rating}</span>
                <span className="mt-2">
                  <Stars rating={b.rating} />
                </span>
                <span className="mt-3 font-accent text-lg leading-tight text-teal italic lg:text-2xl">{b.name}</span>
                <span className="mt-2 text-[0.7rem] text-charcoal/75 underline decoration-copper/50 underline-offset-4 group-hover:text-copper-deep sm:text-sm">
                  {b.count} Google reviews
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
