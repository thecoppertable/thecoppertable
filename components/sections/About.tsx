"use client";

import { motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { Parisienne } from "next/font/google";
import Image from "next/image";
import { useRef } from "react";
import { Button } from "@/components/ui/Button";

/* Handwritten font, used only for the signature line */
const script = Parisienne({ weight: "400", subsets: ["latin"], display: "swap" });

/* Temporary sample photos, replace later with your own. */
const ROOM_IMAGE =
  "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=1200&q=80";
const ROOM_ALT = "The dining room at The Copper Table Bistro";
const FOOD_IMAGE =
  "https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=900&q=80";
const FOOD_ALT = "A plate of mushroom risotto";

/* The story. Words between *stars* are shown in copper. */
const STORY = [
  "The Copper Table Bistro brings the charm of a traditional *French-Italian* bistro to the UAE — a place where *timeless recipes,* quality ingredients and *warm hospitality* come together.",
  "From classic favourites to modern creations, every dish is crafted with passion, offering an *unforgettable* dining experience for all occasions.",
];
const SIGNATURE = "Benvenuti a Tavola";

type Props = {
  /** Use "h1" on the About page, "h2" on the homepage. */
  headingLevel?: "h1" | "h2";
  /** Button under the text. */
  cta?: { href: string; label: string };
};

/* Makes the movement glide instead of jumping with every small swipe */
const GLIDE = { stiffness: 140, damping: 28, mass: 0.4 };

/** Splits the text into words and marks the ones between *stars*. */
function toWords(text: string) {
  return text.split("*").flatMap((part, i) =>
    part
      .split(" ")
      .filter(Boolean)
      .map((word) => ({ word, copper: i % 2 === 1 })),
  );
}

function Word({
  word,
  copper,
  progress,
  range,
}: {
  word: string;
  copper: boolean;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.18, 1]);
  return (
    <motion.span style={{ opacity }} className={copper ? "text-copper-deep" : undefined}>
      {word}{" "}
    </motion.span>
  );
}

/** Paragraph that fills with ink word by word as the page is scrolled. */
function StoryParagraph({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.92", "end 0.75"] });
  const words = toWords(text);
  return (
    <p ref={ref}>
      {words.map(({ word, copper }, i) => (
        <Word
          key={i}
          word={word}
          copper={copper}
          progress={scrollYProgress}
          range={[i / words.length, Math.min(1, (i + 4) / words.length)]}
        />
      ))}
    </p>
  );
}

/** Curved corner of the copper frame, with a small diamond. */
function Corner({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      fill="none"
      className={`absolute h-8 w-8 bg-[#fbf6ec] stroke-copper sm:h-10 sm:w-10 ${className}`}
    >
      <path d="M31.5 0A31.5 31.5 0 0 1 0 31.5" />
      <path d="M10 5l5 5-5 5-5-5z" className="fill-copper stroke-none" />
    </svg>
  );
}

/** Small divider: line, diamond, line */
function Divider() {
  return (
    <div aria-hidden="true" className="flex items-center justify-center gap-3">
      <span className="h-px w-14 bg-linear-to-r from-transparent to-copper sm:w-24" />
      <span className="h-2 w-2 rotate-45 bg-copper" />
      <span className="h-px w-14 bg-linear-to-l from-transparent to-copper sm:w-24" />
    </div>
  );
}

/** The signature, written from left to right as it comes into view. */
function Signature() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.95", "end 0.72"] });
  const progress = useSpring(scrollYProgress, GLIDE);
  const clipPath = useTransform(progress, (v) => `inset(-30% ${reduce ? 0 : (1 - v) * 100}% -30% -5%)`);
  return (
    <div ref={ref} className="mt-7 -rotate-3 lg:mt-8">
      <motion.p
        lang="it"
        style={{ clipPath }}
        className={`${script.className} text-center text-[min(2.25rem,8.6vw)] leading-tight whitespace-nowrap text-copper-deep sm:text-5xl`}
      >
        {SIGNATURE}
      </motion.p>
    </div>
  );
}

/**
 * About section: a vintage bistro menu card on olive, with photos peeking out behind it.
 * The card rises, the photos drift and the story fills with ink as the page is scrolled.
 */
export function About({ headingLevel = "h2", cta = { href: "/about", label: "Our story" } }: Props) {
  const Heading = headingLevel;
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const move = reduce ? 0 : 1;

  // The card rises and straightens as the section comes in
  const enter = useScroll({ target: ref, offset: ["start 1", "start 0.3"] });
  const entering = useSpring(enter.scrollYProgress, GLIDE);
  const cardY = useTransform(entering, [0, 1], [140 * move, 0]);
  const cardRotate = useTransform(entering, [0, 1], [-4 * move, 0]);

  // The photos drift at different speeds the whole way through
  const pass = useScroll({ target: ref, offset: ["start end", "end start"] });
  const passing = useSpring(pass.scrollYProgress, GLIDE);
  const roomY = useTransform(passing, [0, 1], [90 * move, -90 * move]);
  const roomRotate = useTransform(passing, [0, 1], [-14 * move, -3]);
  const foodY = useTransform(passing, [0, 1], [150 * move, -110 * move]);
  const foodRotate = useTransform(passing, [0, 1], [14 * move, 3]);

  const photo =
    "absolute overflow-hidden rounded-2xl border-[6px] border-[#fbf6ec] bg-teal-dark shadow-[0_24px_50px_-18px_rgba(0,0,0,0.65)] lg:border-8";

  return (
    <section ref={ref} aria-labelledby="about-title" className="overflow-clip bg-teal">
      <div className="container-site relative pt-44 pb-52 sm:pt-52 sm:pb-60 lg:py-32">
        {/* ---------- Photos behind the card ---------- */}
        <motion.div
          style={{ y: roomY, rotate: roomRotate }}
          className={`${photo} top-12 left-3 h-52 w-[62%] max-w-80 sm:left-10 lg:top-28 lg:left-0 lg:h-[26rem] lg:w-[31%] lg:max-w-none`}
        >
          <Image src={ROOM_IMAGE} alt={ROOM_ALT} fill sizes="(min-width: 1024px) 32vw, 62vw" className="object-cover" />
        </motion.div>
        <motion.div
          style={{ y: foodY, rotate: foodRotate }}
          className={`${photo} right-3 bottom-10 h-56 w-[62%] max-w-80 sm:right-10 lg:right-0 lg:bottom-24 lg:h-[26rem] lg:w-[31%] lg:max-w-none`}
        >
          <Image src={FOOD_IMAGE} alt={FOOD_ALT} fill sizes="(min-width: 1024px) 32vw, 62vw" className="object-cover" />
        </motion.div>

        {/* ---------- Menu card ---------- */}
        <motion.div
          style={{ y: cardY, rotate: cardRotate }}
          className="relative mx-auto max-w-xl bg-[#fbf6ec] shadow-[0_30px_70px_-20px_rgba(0,0,0,0.7)] lg:max-w-[38rem]"
        >
          {/* Copper frame */}
          <div aria-hidden="true" className="absolute inset-1.5 border border-copper/45" />
          <div aria-hidden="true" className="absolute inset-3.5 border border-copper" />
          <Corner className="top-3.5 left-3.5" />
          <Corner className="top-3.5 right-3.5 rotate-90" />
          <Corner className="right-3.5 bottom-3.5 rotate-180" />
          <Corner className="bottom-3.5 left-3.5 -rotate-90" />

          <div className="relative px-9 py-14 text-center sm:px-16 sm:py-16">
            <p className="text-[0.68rem] font-semibold tracking-[0.25em] text-copper-deep uppercase sm:text-sm">
              About The Copper Table
            </p>
            <Heading
              id="about-title"
              className="mt-4 font-display text-[2.6rem] leading-[0.95] text-teal sm:text-6xl lg:text-6xl"
            >
              A Taste of <span className="block text-copper">France &amp; Italy</span>
            </Heading>

            <div className="mt-5">
              <Divider />
            </div>

            {/* Dictionary line */}
            <p className="mt-5 font-accent text-xl leading-snug text-teal italic sm:text-2xl">
              <span className="block text-[0.72rem] font-semibold tracking-[0.12em] not-italic [font-family:var(--font-inter)]">
                copper table <span className="font-normal text-charcoal/70">[kop-er tay-buhl] · noun</span>
              </span>
              <span className="mt-1.5 block text-balance">A place where France and Italy share one table.</span>
            </p>

            <div className="mt-7 space-y-4 text-left text-base leading-relaxed font-medium text-teal sm:text-lg">
              {STORY.map((text) => (
                <StoryParagraph key={text} text={text} />
              ))}
            </div>

            <Signature />

            <Button href={cta.href} arrow className="mt-8">
              {cta.label}
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}