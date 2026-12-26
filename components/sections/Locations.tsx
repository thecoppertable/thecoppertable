import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRightIcon, PinIcon } from "@/components/ui/Icons";
import { getBranches } from "@/sanity/queries";

/* Soft shadow behind the words only, so text stays readable without tinting the photo */
const textShadow = "[text-shadow:0_2px_14px_rgba(0,0,0,0.8)]";

/** Small vintage divider: line — ◆ — line */
function Ornament({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`flex items-center justify-center gap-3 text-copper ${className}`}>
      <span className="h-px w-12 bg-linear-to-r from-transparent to-copper/70 sm:w-20" />
      <svg width="40" height="12" viewBox="0 0 40 12" fill="currentColor">
        <circle cx="6" cy="6" r="1.4" />
        <path d="M20 1l5 5-5 5-5-5z" />
        <circle cx="34" cy="6" r="1.4" />
      </svg>
      <span className="h-px w-12 bg-linear-to-l from-transparent to-copper/70 sm:w-20" />
    </div>
  );
}

/** Fine copper wave lines for the card corners */
function Waves({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 200 60"
      fill="none"
      stroke="currentColor"
      strokeWidth="0.7"
      className={`pointer-events-none absolute bottom-0 w-2/3 text-copper-light/60 ${className}`}
    >
      <path d="M0 60 C60 42 120 52 200 8" />
      <path d="M25 60 C80 46 130 54 200 20" />
      <path d="M50 60 C100 50 145 56 200 32" />
      <path d="M75 60 C120 53 160 58 200 44" />
    </svg>
  );
}

/* ------------------------------------------------------------------
   PHONE STACK: the section sticks under the header while you swipe up,
   and each card slides up over the one before. Pure CSS, no script.
   --stage = screen height under the header, --head = room for the title,
   --strip = how much of each earlier card stays visible.
------------------------------------------------------------------- */
const stage =
  "[--stage:calc(100svh-4rem)] [--head:7.75rem] [--strip:2.75rem] max-sm:[&_.stick]:sticky max-sm:[&_.stick]:top-16 max-sm:[&_.stick]:h-(--stage)";

/** "Our Locations": photo cards for each branch (managed in Sanity). Use headingLevel="h1" on the Locations page. */
export async function Locations({ headingLevel = "h2" }: { headingLevel?: "h1" | "h2" }) {
  const Heading = headingLevel;
  /* Ras Al Khaimah is hidden. Best long-term: unpublish it in Sanity, then this filter can go. */
  const branches = (await getBranches()).filter(
    (b) => !/ras\s*al\s*khaimah/i.test(b.emirate ?? ""),
  );

  return (
    <section
      id="locations"
      aria-labelledby="locations-title"
      className={`relative scroll-mt-16 bg-white sm:overflow-hidden sm:py-16 lg:scroll-mt-20 ${stage}`}
    >
      <div className="container-site relative">
        {/* Heading */}
        <div className="stick text-center max-sm:pt-9 sm:mb-12">
          <Heading
            id="locations-title"
            className="eyebrow-lines font-display text-2xl tracking-[0.25em] text-teal uppercase sm:text-3xl"
          >
            Our Locations
          </Heading>
          <Ornament className="mt-3" />
        </div>

        {/* Branch cards: sticky stack on phones, grid on tablet/desktop */}
        <ul
          aria-label="Our branches"
          style={{ "--count": branches.length } as CSSProperties}
          className="max-w-5xl max-sm:pointer-events-none max-sm:relative max-sm:mt-[calc(var(--stage)*-0.6)] max-sm:after:block max-sm:after:h-[calc(var(--stage)*0.2)] sm:mx-auto sm:grid sm:grid-cols-2 sm:gap-5 lg:grid-cols-3"
        >
          {branches.map((b, i) => {
            const place = [b.venue, b.area].filter(Boolean).join(", ");
            return (
              <li
                key={b.slug}
                style={{ "--i": i } as CSSProperties}
                className="stick max-sm:pt-[calc(var(--head)+var(--i)*var(--strip))] max-sm:not-first:mt-[calc(var(--stage)*0.05)]"
              >
                {/* The whole card is one link; presses in slightly when tapped */}
                <Link
                  href={`/locations/${b.slug}`}
                  aria-label={`View the ${b.emirate} branch${place ? `, ${place}` : ""}`}
                  className="group pointer-events-auto relative block overflow-hidden rounded-xl border border-copper/40 bg-teal shadow-[0_14px_28px_-16px_rgba(40,30,10,0.6)] transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_26px_44px_-18px_rgba(40,30,10,0.7)] focus-visible:ring-2 focus-visible:ring-copper focus-visible:outline-none active:translate-y-0 active:scale-[0.98] sm:rounded-2xl"
                >
                  <div className="relative max-sm:h-[calc(var(--stage)-var(--head)-(var(--count)-1)*var(--strip)-1.25rem)] sm:aspect-[4/5]">
                    {/* Photo (natural colours; only the bottom gets a soft fade) */}
                    {b.image && (
                      <Image
                        src={b.image}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 320px, (min-width: 640px) 50vw, 100vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    )}

                    {/* Soft dark fade at the bottom only, so the name and address stay readable on any photo */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-black/75 via-black/35 to-transparent"
                    />

                    {/* Details at the bottom */}
                    <div
                      className={`absolute inset-x-0 bottom-0 flex flex-col items-center px-3 pb-4 text-center sm:px-4 sm:pb-5 ${textShadow}`}
                    >
                      <div aria-hidden="true" className="flex w-full items-center gap-2 text-copper-light sm:gap-3">
                        <span className="h-px flex-1 bg-copper-light/70" />
                        <PinIcon size={16} />
                        <span className="h-px flex-1 bg-copper-light/70" />
                      </div>

                      <h3 className="mt-2 font-display text-2xl leading-tight tracking-wide text-ivory uppercase sm:mt-2 sm:text-3xl">
                        {b.emirate}
                      </h3>
                      {place && (
                        <p className="mt-0.5 font-accent text-base text-ivory italic sm:text-lg">{place}</p>
                      )}

                      {/* Looks like a button; the whole card is the link */}
                      <span
                        aria-hidden="true"
                        className="mt-3 inline-flex min-h-9 items-center gap-2 rounded-full border border-copper-light bg-black/25 px-4 py-1.5 text-[0.6rem] font-medium tracking-[0.18em] text-ivory uppercase backdrop-blur-sm transition-colors group-hover:border-copper-light group-hover:bg-copper-light group-hover:text-teal group-active:bg-copper-light group-active:text-teal sm:mt-4 sm:min-h-10 sm:px-5 sm:py-2 sm:text-[0.7rem] sm:tracking-[0.2em]"
                      >
                        View location <ArrowRightIcon size={12} />
                      </span>
                    </div>

                    {/* Copper wave lines in the corners */}
                    <Waves className="right-0" />
                    <Waves className="left-0 -scale-x-100" />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}