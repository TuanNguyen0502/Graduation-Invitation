"use client";
import { motion, useReducedMotion } from "framer-motion";
import { Sparkle, Squiggle } from "./Stickers";

export function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 32, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function SectionTitle({ eyebrow, title, icon, tint = "var(--lime)" }: { eyebrow: string; title: string; icon: React.ReactNode; tint?: string }) {
  return (
    <Reveal className="mb-10 flex flex-col items-center text-center">
      <div className="relative">
        <span className="pill" style={{ background: tint }}>{icon}{eyebrow}</span>
        <span className="absolute -right-7 -top-5"><Sparkle size={26} color="var(--pink)" /></span>
      </div>
      <h2 className="font-display mt-4 text-4xl font-extrabold sm:text-5xl">{title}</h2>
      <Squiggle className="mt-3" />
    </Reveal>
  );
}

export function Photo({ src, alt, className }: { src: string | null; alt: string; className?: string }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} loading="lazy" className={`object-cover ${className ?? ""}`} />;
  }
  return (
    <div className={`flex flex-col items-center justify-center gap-1 bg-pop-sky/50 text-sm font-medium text-ink/60 ${className ?? ""}`}>
      <span className="text-3xl">📷</span>{alt}
    </div>
  );
}
