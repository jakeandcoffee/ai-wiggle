import Link from "next/link";
import { site } from "@/lib/config";

export function WiggleMark({ className = "h-5 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 20" className={className} fill="none" aria-hidden>
      <path
        d="M2 10c3-7 6-7 8 0s5 7 8 0 5-7 8 0 5 7 8 0"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-2 font-medium tracking-tight">
      <span className="text-zest transition-transform duration-300 group-hover:-rotate-6">
        <WiggleMark />
      </span>
      {site.name}
    </Link>
  );
}
