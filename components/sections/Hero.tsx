"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PauseIcon, PlayIcon } from "@/components/ui/Icons";

/* ------------------------------------------------------------------
   HERO VIDEO: free Mixkit clip "Pasta dish with tomato on black plates"
   https://mixkit.co/free-stock-video/pasta-dish-with-tomato-on-black-plates-29928/
   The browser tries each link in order and plays the first one that works
   (best quality first). To use another Mixkit clip, change the number 29928.
   Before launch: download the clip to /public/videos/hero.mp4 and use
   ["/videos/hero.mp4"] here, so it loads from your own site.
   NOTE: /images/hero-poster.jpg is not in /public yet — add one still frame.
------------------------------------------------------------------- */
const HERO_VIDEOS = [
  "https://assets.mixkit.co/videos/29928/29928-1080.mp4",
  "https://assets.mixkit.co/videos/29928/29928-720.mp4",
  "https://assets.mixkit.co/videos/29928/29928-360.mp4",
];
const HERO_POSTER = "/images/hero-poster.jpg";

/* Words under the big name. Change freely. */
const TAGLINE_1 = "French elegance";
const TAGLINE_2 = "Italian warmth";

const ease = [0.22, 1, 0.36, 1] as const;

/** One word of the wordmark: letters rise out of a soft blur, one after another */
function Word({ text, delay, reduce }: { text: string; delay: number; reduce: boolean | null }) {
  return (
    <span aria-hidden="true" className="inline-block whitespace-nowrap">
      {Array.from(text).map((ch, i) => (
        <motion.span
          key={i}
          className="inline-block"
          initial={reduce ? false : { opacity: 0, y: "0.35em", filter: "blur(12px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 1.1, delay: delay + i * 0.06, ease }}
        >
          {ch}
        </motion.span>
      ))}
    </span>
  );
}

export function Hero() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);
  const reduce = useReducedMotion();

  /* Reduced motion: pause the video */
  useEffect(() => {
    if (reduce) {
      videoRef.current?.pause();
      setPlaying(false);
    }
  }, [reduce]);

  const toggleVideo = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
      setPlaying(true);
    } else {
      video.pause();
      setPlaying(false);
    }
  };

  const fadeUp = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 1, delay, ease },
        };

  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="relative z-10 -mt-20 h-svh min-h-[600px] overflow-hidden bg-teal-dark lg:-mt-24"
    >
      {/* Full-screen video */}
      <motion.video
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-cover"
        initial={reduce ? false : { scale: 1.08 }}
        animate={{ scale: 1 }}
        transition={{ duration: 2.8, ease }}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster={HERO_POSTER}
        aria-hidden="true"
      >
        {HERO_VIDEOS.map((src) => (
          <source key={src} src={src} type="video/mp4" />
        ))}
      </motion.video>

      {/* Darken the video so the big name reads clearly */}
      <div aria-hidden="true" className="absolute inset-0 bg-black/40" />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(0,0,0,0.45)_100%)]"
      />

      {/* Name + tagline */}
      <div className="relative flex h-full flex-col items-center justify-center px-5 pt-16 text-center [text-shadow:0_4px_30px_rgba(0,0,0,0.35)]">
        <h1 id="hero-title" aria-label="The Copper Table Bistro" className="font-display text-cream italic">
          <motion.span
            aria-hidden="true"
            className="block text-2xl leading-none text-copper-light sm:text-4xl lg:text-5xl"
            {...fadeUp(0.2)}
          >
            The
          </motion.span>
          <span className="mt-1 block text-[28vw] leading-[0.82] font-medium tracking-[-0.02em] sm:text-[15vw] sm:leading-[0.9] lg:text-[min(14.5vw,16rem)]">
            <Word text="Copper" delay={0.35} reduce={reduce} />
            <span className="block sm:hidden" />
            <span className="hidden sm:inline"> </span>
            <Word text="Table" delay={0.7} reduce={reduce} />
          </span>
        </h1>

        <motion.p
          className="mt-6 font-display text-xl leading-tight tracking-[0.08em] text-ivory uppercase sm:mt-8 sm:text-3xl lg:text-4xl"
          {...fadeUp(1.2)}
        >
          {TAGLINE_1}
          <span aria-hidden="true" className="mx-3 hidden text-copper-light sm:inline">
            •
          </span>
          <br className="sm:hidden" />
          {TAGLINE_2}
        </motion.p>

        <motion.div className="mt-9 flex flex-col items-center gap-5 sm:mt-12 sm:flex-row sm:gap-8" {...fadeUp(1.5)}>
          <Link
            href="/reservation"
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-ivory px-8 text-xs font-semibold tracking-[0.25em] text-charcoal uppercase shadow-lg transition-colors [text-shadow:none] hover:bg-copper-light sm:text-sm"
          >
            Book a table
          </Link>
          <Link
            href="/menu"
            className="text-xs font-medium tracking-[0.3em] text-ivory uppercase underline decoration-copper-light underline-offset-8 transition-colors hover:text-copper-light sm:text-sm"
          >
            View menu
          </Link>
        </motion.div>
      </div>

      {/* Pause / play: required for accessibility on moving backgrounds */}
      <button
        type="button"
        onClick={toggleVideo}
        aria-label={playing ? "Pause background video" : "Play background video"}
        className="absolute right-5 bottom-8 flex h-11 w-11 items-center justify-center rounded-full border border-ivory/60 bg-black/20 text-ivory backdrop-blur-sm transition-colors hover:border-copper hover:text-copper-light sm:right-8"
      >
        {playing ? <PauseIcon size={18} /> : <PlayIcon size={18} />}
      </button>
    </section>
  );
}