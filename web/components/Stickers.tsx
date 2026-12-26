"use client";
import { motion, useReducedMotion } from "framer-motion";

/** Floating decorative wrapper. Position it with className (absolute offsets). */
export function Float({ children, className = "", delay = 0, rotate = 0, amp = 10 }: {
  children: React.ReactNode; className?: string; delay?: number; rotate?: number; amp?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      aria-hidden
      className={`pointer-events-none absolute select-none ${className}`}
      initial={{ rotate }}
      animate={reduce ? undefined : { y: [0, -amp, 0], rotate: [rotate - 4, rotate + 4, rotate - 4] }}
      transition={{ duration: 5 + delay, repeat: Infinity, ease: "easeInOut", delay }}
    >
      {children}
    </motion.div>
  );
}

export function EmojiSticker({ emoji, size = 64, bg = "#fff" }: { emoji: string; size?: number; bg?: string }) {
  return (
    <div
      className="flex items-center justify-center rounded-full border-2 border-ink shadow-[3px_3px_0_var(--ink)]"
      style={{ width: size, height: size, fontSize: size * 0.5, background: bg }}
    >
      {emoji}
    </div>
  );
}

export function Sparkle({ size = 40, color = "var(--lime)" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} stroke="var(--ink)" strokeWidth="1.3" strokeLinejoin="round">
      <path d="M12 0.8C13 8 16 11 23.2 12C16 13 13 16 12 23.2C11 16 8 13 0.8 12C8 11 11 8 12 0.8Z" />
    </svg>
  );
}

export function Burst({ size = 70, color = "var(--pink)", children }: { size?: number; color?: string; children?: React.ReactNode }) {
  const pts = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2, r = i % 2 ? 36 : 48;
    return `${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");
  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="absolute inset-0" fill={color} stroke="var(--ink)" strokeWidth="2.5" strokeLinejoin="round">
        <polygon points={pts} />
      </svg>
      <div className="relative text-center font-display text-xs font-extrabold leading-tight">{children}</div>
    </div>
  );
}

export function Squiggle({ color = "var(--blue)", className = "" }: { color?: string; className?: string }) {
  return (
    <svg width="120" height="14" viewBox="0 0 120 14" fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" className={className}>
      <path d="M3 7 Q 13 -1 23 7 T 43 7 T 63 7 T 83 7 T 103 7 T 117 7" />
    </svg>
  );
}

export function Marquee({ items }: { items: string[] }) {
  const row = (
    <div className="flex shrink-0 items-center gap-8 pr-8">
      {items.map((t, i) => <span key={i} className="whitespace-nowrap font-display text-xl font-extrabold uppercase">{t}</span>)}
    </div>
  );
  return (
    <div className="overflow-hidden border-y-2 border-ink bg-pop-blue py-3 text-white">
      <div className="marquee">{row}{row}{row}{row}</div>
    </div>
  );
}
