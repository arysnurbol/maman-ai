import {
  Car,
  Coffee,
  Droplets,
  Footprints,
  Grid2x2,
  PawPrint,
  Snowflake,
  SprayCan,
  Truck,
  WashingMachine,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import type { CategoryKey } from "@/lib/categories";

export const categoryIcons: Record<CategoryKey, LucideIcon> = {
  appliances: WashingMachine,
  repair_pickup: Footprints,
  plumbing: Droplets,
  electric: Zap,
  cleaning: SprayCan,
  office: Coffee,
  windows: Grid2x2,
  cargo: Truck,
  snow: Snowflake,
  roadside: Car,
  vet: PawPrint,
  other: Wrench,
};

export function Logo({ href, dark = true }: { href: string; dark?: boolean }) {
  return (
    <Link href={href} className="group flex items-center gap-2.5" aria-label="Maman AI">
      <svg viewBox="0 0 64 64" className="h-9 w-9 transition-transform group-hover:-rotate-6" aria-hidden="true">
        <defs>
          <linearGradient id="logo-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#3ec5f5" />
            <stop offset="1" stopColor="#8b7cf6" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill={dark ? "#ffffff14" : "#0a0f1c"} />
        <path d="M16 44V22l16 14 16-14v22" fill="none" stroke="url(#logo-g)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="48" cy="16" r="5" fill="#fcc934" />
      </svg>
      <span className={`font-display text-[19px] font-semibold tracking-tight ${dark ? "text-white" : "text-ink-900"}`}>
        maman<span className="text-ai">.ai</span>
      </span>
    </Link>
  );
}

export function SectionHead({
  eyebrow,
  title,
  subtitle,
  dark = false,
  center = false,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  dark?: boolean;
  center?: boolean;
}) {
  return (
    <div className={`mb-12 max-w-3xl md:mb-16 ${center ? "mx-auto text-center" : ""}`} data-reveal>
      <div
        className={`mb-4 inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold ${
          dark ? "bg-white/5 text-sky-300 ring-1 ring-white/10" : "bg-sky-50 text-sky-700 ring-1 ring-sky-100"
        }`}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${dark ? "bg-sky-300" : "bg-sky-500"}`} />
        {eyebrow}
      </div>
      <h2
        className={`font-display text-[30px] font-semibold leading-[1.15] tracking-tight text-balance md:text-[44px] ${
          dark ? "text-white" : "text-ink-900"
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p className={`mt-5 text-lg leading-relaxed text-pretty md:text-xl ${dark ? "text-white/60" : "text-slate-600"}`}>{subtitle}</p>
      )}
    </div>
  );
}

/** Primary call-to-action. Large tap target on purpose: usability over density. */
export function CtaLink({
  href,
  children,
  variant = "sun",
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  variant?: "sun" | "ghost" | "dark";
  className?: string;
}) {
  const styles = {
    sun: "bg-sun text-ink-900 shadow-[0_10px_40px_-10px_rgba(252,201,52,0.7)] hover:bg-[#ffd75a] hover:shadow-[0_14px_50px_-10px_rgba(252,201,52,0.85)]",
    ghost: "bg-white/5 text-white ring-1 ring-white/15 hover:bg-white/10",
    dark: "bg-ink-900 text-white hover:bg-ink-800",
  }[variant];
  return (
    <Link
      href={href}
      className={`inline-flex min-h-14 items-center justify-center gap-2.5 rounded-2xl px-7 text-[17px] font-bold transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 ${styles} ${className}`}
    >
      {children}
    </Link>
  );
}
