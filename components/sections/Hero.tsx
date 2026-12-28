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
  "/videos/hero-pasta.mp4",
];
const HERO_POSTER = "/images/hero-poster.jpg";

/* Words under the big name. Change freely. */
const TAGLINE_1 = "French elegance";
const TAGLINE_2 = "Italian warmth";

const ease = [0.22, 1, 0.36, 1] as const;

/* Opening: one copper light sweeps across and unveils all the text together, while it settles into place */
const heroCss = `
@media (prefers-reduced-motion: no-preference) {
  @keyframes hero-unveil { from { mask-position: 100% 0; } to { mask-position: 0 0; } }
  @keyframes hero-settle { from { transform: scale(1.07); } to { transform: none; } }
  @keyframes hero-line { from { transform: scaleX(0); } to { transform: none; } }
  .hero-text {
    mask: linear-gradient(105deg, #000 40%, transparent 60%) no-repeat 0 0 / 300% 100%;
    animation: hero-unveil 3.6s cubic-bezier(0.4, 0, 0.3, 1) both, hero-settle 4.6s cubic-bezier(0.16, 1, 0.3, 1) both;
  }
  .hero-line { animation: hero-line 2.6s cubic-bezier(0.16, 1, 0.3, 1) 1.4s both; }
}
.hero-shine {
  opacity: 0;
  mask: linear-gradient(105deg, transparent 38%, #000 50%, transparent 62%) no-repeat 100% 0 / 300% 100%;
}
@media (prefers-reduced-motion: no-preference) {
  .hero-shine { opacity: 1; animation: hero-unveil 4.1s cubic-bezier(0.4, 0, 0.3, 1) 0.25s both; }
}`;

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

  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="relative z-10 -mt-[65px] h-svh min-h-[26rem] overflow-hidden bg-teal-dark lg:-mt-[81px]"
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
        preload="auto"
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

      {/* Name + tagline: all unveiled together */}
      <style>{heroCss}</style>
      <div className="hero-text relative flex h-full flex-col items-center justify-center px-5 pt-16 text-center [text-shadow:0_4px_30px_rgba(0,0,0,0.35)]">
        <h1 id="hero-title" aria-label="The Copper Table Bistro" className="font-display text-cream italic">
          <span
            aria-hidden="true"
            className="flex items-center justify-center gap-4 text-2xl leading-none text-copper-light sm:gap-6 sm:text-4xl lg:text-5xl"
          >
            <span className="hero-line h-px w-14 origin-right bg-linear-to-l from-copper-light to-transparent sm:w-28 lg:w-44" />
            The
            <span className="hero-line h-px w-14 origin-left bg-linear-to-r from-copper-light to-transparent sm:w-28 lg:w-44" />
          </span>
          <span aria-hidden="true" className="relative mt-1 block">
            <span className="block text-[min(28vw,19svh)] leading-[0.82] font-medium tracking-[-0.02em] sm:text-[min(15vw,28svh)] sm:leading-[0.9] lg:text-[min(14.5vw,16rem,30svh)]">
                Copper<span className="block sm:hidden" />
                <span className="hidden sm:inline"> </span>Table
            </span>
            {/* Copper light passing over the letters */}
            <span className="hero-shine absolute inset-0 text-copper-light [text-shadow:none]">
              <span className="block text-[min(28vw,19svh)] leading-[0.82] font-medium tracking-[-0.02em] sm:text-[min(15vw,28svh)] sm:leading-[0.9] lg:text-[min(14.5vw,16rem,30svh)]">
                Copper<span className="block sm:hidden" />
                <span className="hidden sm:inline"> </span>Table
              </span>
            </span>
          </span>
        </h1>

        <p className="mt-[min(1.5rem,3svh)] font-display text-xl leading-tight tracking-[0.08em] text-ivory uppercase sm:mt-[min(2rem,3.5svh)] sm:text-3xl lg:text-4xl">
          {TAGLINE_1}
          <span aria-hidden="true" className="mx-3 hidden text-copper-light sm:inline">
            •
          </span>
          <br className="sm:hidden" />
          {TAGLINE_2}
        </p>

        <div className="mt-[min(2.25rem,4svh)] flex flex-col items-center gap-[min(1.25rem,2.5svh)] sm:mt-[min(3rem,5svh)] sm:flex-row sm:gap-8">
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
        </div>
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