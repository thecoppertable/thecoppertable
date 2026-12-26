import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { getBranches } from "@/sanity/queries";

/* Giant writing behind the photos ("Where we are" in Italian) */
const GIANT_TEXT = "Dove Siamo";

/* Movement while the page is scrolled. The photos swing in from the sides and settle at a tilt,
   the giant writing slides behind them, and each picture drifts slowly inside its frame.
   Browsers without scroll animations, and people who turn motion off, simply see the finished layout. */
const motionCss = `
.branch { rotate: var(--tilt); }
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    @keyframes branch-in {
      from { opacity: 0; translate: var(--from) 70px; rotate: calc(var(--tilt) * 3.5); }
      45% { opacity: 1; }
      to { opacity: 1; translate: 0 0; rotate: var(--tilt); }
    }
    @keyframes giant-left { from { translate: 12% 0; } to { translate: -38% 0; } }
    @keyframes giant-right { from { translate: -45% 0; } to { translate: 8% 0; } }
    @keyframes photo-drift { from { translate: 0 -5%; } to { translate: 0 5%; } }
    #locations { view-timeline: --locations block; }
    .branch { animation: branch-in linear both; animation-timeline: view(); animation-range: entry 0% cover 27%; }
    .giant-left { animation: giant-left linear both; animation-timeline: --locations; }
    .giant-right { animation: giant-right linear both; animation-timeline: --locations; }
    .branch-photo { animation: photo-drift linear both; animation-timeline: view(); }
  }
}`;

/** "Our Locations": tilted photos of each branch (managed in Sanity). Use headingLevel="h1" on the Locations page. */
export async function Locations({ headingLevel = "h2" }: { headingLevel?: "h1" | "h2" }) {
  const Heading = headingLevel;
  /* Ras Al Khaimah is hidden. Best long-term: unpublish it in Sanity, then this filter can go. */
  const branches = (await getBranches()).filter(
    (b) => !/ras\s*al\s*khaimah/i.test(b.emirate ?? ""),
  );

  const giant =
    "pointer-events-none absolute left-0 font-display leading-none whitespace-nowrap text-copper/15 uppercase select-none";

  return (
    <section
      id="locations"
      aria-labelledby="locations-title"
      className="relative scroll-mt-16 overflow-clip bg-white pt-10 pb-14 sm:py-16 lg:scroll-mt-20 lg:pt-14 lg:pb-28"
    >
      <style>{motionCss}</style>

      {/* Giant writing behind the photos: two lines on phones, one on larger screens */}
      <p aria-hidden="true" className={`giant-left ${giant} top-28 text-[15rem] sm:top-40 lg:top-44 lg:text-[27rem]`}>
        {GIANT_TEXT} {GIANT_TEXT}
      </p>
      <p aria-hidden="true" className={`giant-right ${giant} bottom-12 text-[15rem] sm:hidden`}>
        {GIANT_TEXT} {GIANT_TEXT}
      </p>

      <div className="container-site relative">
        {/* Heading */}
        <p className="text-xs font-semibold tracking-[0.25em] text-copper-deep uppercase sm:text-sm">Find your table</p>
        <Heading
          id="locations-title"
          className="mt-2 font-display text-4xl leading-none text-teal sm:text-5xl lg:text-6xl"
        >
          Our <span className="text-copper">Locations</span>
        </Heading>

        {/* Branch photos: left, right, left on phones; side by side on tablet and PC */}
        <ul
          aria-label="Our branches"
          className="mt-9 flex flex-col sm:mt-14 sm:grid sm:grid-cols-3 sm:gap-6 lg:mt-20 lg:gap-12"
        >
          {branches.map((b, i) => {
            const place = [b.venue, b.area].filter(Boolean).join(", ");
            const right = i % 2 === 1;
            return (
              <li
                key={b.slug}
                className={`branch relative w-[78%] max-sm:not-first:-mt-3 sm:w-auto ${
                  right
                    ? "self-end [--from:90px] [--tilt:4deg] sm:top-6 lg:top-10"
                    : "self-start [--from:-90px] [--tilt:-4deg]"
                }`}
              >
                {/* The whole photo is one link; it lifts a little on hover and presses in when tapped */}
                <Link
                  href={`/locations/${b.slug}`}
                  aria-label={`View the ${b.emirate} branch${place ? `, ${place}` : ""}`}
                  className="group relative block rounded-2xl border-[6px] border-[#fbf6ec] bg-teal shadow-[0_24px_44px_-18px_rgba(50,32,8,0.65)] transition-transform duration-300 hover:-translate-y-2 active:scale-[0.98] lg:rounded-3xl lg:border-8"
                >
                  <div className="relative h-[clamp(11.5rem,25svh,15.5rem)] overflow-clip rounded-[0.65rem] sm:aspect-[4/5] sm:h-auto lg:rounded-2xl">
                    {b.image && (
                      <div className="branch-photo absolute inset-x-0 -inset-y-[7%]">
                        <Image
                          src={b.image}
                          alt=""
                          fill
                          sizes="(min-width: 640px) 33vw, 80vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      </div>
                    )}

                    {/* Soft dark fade at the bottom, so the name and address stay readable on any photo */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-4/5 bg-linear-to-t from-black/85 via-black/45 to-transparent"
                    />

                    <div className="absolute inset-x-0 bottom-0 px-3 pb-6 text-center sm:pb-5 lg:pb-8">
                      <h3 className="font-display text-[2rem] leading-none font-normal tracking-wide text-ivory uppercase not-italic sm:text-2xl lg:text-[2.6rem]">
                        {b.emirate}
                      </h3>
                      {place && (
                        <p className="mt-1.5 font-accent text-[1.05rem] leading-tight text-ivory italic lg:text-xl">
                          {place}
                        </p>
                      )}
                      <span
                        aria-hidden="true"
                        className="mt-2.5 inline-flex items-center gap-2 text-[0.62rem] font-semibold tracking-[0.2em] text-copper-light uppercase transition-colors group-hover:text-ivory lg:mt-4 lg:text-xs"
                      >
                        View location <ArrowRightIcon size={13} />
                      </span>
                    </div>
                  </div>
                </Link>

                {/* Number on the outer corner, clear of the next photo */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute -top-5 font-display text-[2.75rem] leading-none text-copper lg:-top-9 lg:text-7xl ${
                    right ? "right-1 lg:right-2" : "left-1 lg:left-2"
                  }`}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}