"use client";
import Link from "next/link";
import { motion } from "framer-motion";

const line1 = ["Websites", "that"];
const ease = [0.22, 1, 0.36, 1] as const;

export function Hero({ count, free }: { count: number; free: number }) {
  return (
    <section className="relative overflow-hidden">
      
      <div className="relative mx-auto max-w-7xl px-5 pb-20 pt-24 sm:pt-32">
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease }}
          className="glass mb-8 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs text-mute"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-zest shadow-[0_0_8px_2px_rgb(143_227_255/0.7)]" />
          {count} prompts · {free} free · new every week
        </motion.p>

        <h1 className="font-display text-[clamp(3.2rem,10vw,9rem)] leading-[0.9] tracking-tight">
          <span className="block">
            {line1.map((w, i) => (
              <motion.span
                key={w}
                className="mr-[0.22em] inline-block"
                initial={{ opacity: 0, y: "0.5em", filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.9, delay: 0.1 + i * 0.08, ease }}
              >
                {w}
              </motion.span>
            ))}
            <motion.span
              className="text-cosmic relative inline-block pr-[0.08em] italic"
              initial={{ opacity: 0, y: "0.5em", filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.9, delay: 0.3, ease }}
            >
              move
              <svg viewBox="0 0 300 24" className="absolute -bottom-[0.12em] left-0 w-full text-zest" fill="none" aria-hidden>
                <motion.path
                  d="M3 12c18-14 30-14 48 0s30 14 48 0 30-14 48 0 30 14 48 0 30-14 48 0 30 14 48 0"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.2, delay: 0.9, ease }}
                />
              </svg>
            </motion.span>
          </span>
          <motion.span
            className="block text-paper/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.6 }}
          >
            one prompt away.
          </motion.span>
        </h1>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8, ease }}
          className="mt-10 flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between"
        >
          <p className="max-w-md text-lg text-mute">
            Preview websites, components, apps and motion running live. Copy the prompt. Paste it into Claude Code, Cursor or v0 and
            get the real thing in your own project.
          </p>
          <div className="flex gap-3">
            <Link
              href="/library"
              className="rounded-full bg-paper px-6 py-3 font-medium text-ink shadow-[0_0_40px_-8px_rgb(143_227_255/0.6)] transition hover:bg-zest"
            >
              Browse the library
            </Link>
            <Link
              href="/library?tier=free"
              className="glass rounded-full px-6 py-3 transition hover:border-paper/40"
            >
              Start free
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
