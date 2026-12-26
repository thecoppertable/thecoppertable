import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ArrowRightIcon } from "./Icons";

type Variant = "solid" | "outline" | "outline-light";

const base =
  "inline-flex min-h-11 items-center justify-center gap-2.5 rounded-full px-6 py-3 text-sm font-medium tracking-[0.12em] uppercase transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-60";

/* Every text/background pair below passes WCAG AA (4.5:1) for small text:
   teal on copper-light 5.2 · teal on #d8996d 4.7 · ivory on copper-deep 5.3 · copper-light on teal 5.2
   Plain `copper` (#c77a4b) is kept for borders only — text on it fails contrast. */
const variants: Record<Variant, string> = {
  // Copper pill, dark text (e.g. "Explore our menu", "Subscribe")
  solid:
    "bg-linear-to-r from-copper-light to-[#d8996d] text-teal hover:from-copper-deep hover:to-copper-deep hover:text-ivory",
  // Copper outline on light backgrounds (e.g. "View location", "Our story")
  outline: "border border-copper text-teal hover:border-copper-deep hover:bg-copper-deep hover:text-ivory",
  // Copper outline on teal backgrounds (e.g. "Reserve a table" in the header)
  "outline-light": "border border-copper text-copper-light hover:border-copper-light hover:bg-copper-light hover:text-teal",
};

type Props = {
  children: ReactNode;
  variant?: Variant;
  /** Show the arrow after the text */
  arrow?: boolean;
  /** Custom icon after the text (replaces the arrow) */
  icon?: ReactNode;
  className?: string;
  href?: string;
  external?: boolean;
  type?: "button" | "submit";
  onClick?: () => void;
  disabled?: boolean;
  "aria-label"?: string;
};

/** One button for the whole site. Renders a link when `href` is set, otherwise a <button>. */
export function Button({
  children,
  variant = "solid",
  arrow = false,
  icon,
  className,
  href,
  external = false,
  type = "button",
  ...rest
}: Props) {
  const classes = cn(base, variants[variant], className);
  const content = (
    <>
      {children}
      {icon ?? (arrow && <ArrowRightIcon size={18} />)}
    </>
  );

  if (href && external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes} aria-label={rest["aria-label"]}>
        {content}
      </a>
    );
  }
  if (href) {
    return (
      <Link href={href} className={classes} aria-label={rest["aria-label"]}>
        {content}
      </Link>
    );
  }
  return (
    <button type={type} className={classes} {...rest}>
      {content}
    </button>
  );
}