"use client";
import { motion, useReducedMotion } from "framer-motion";
import { useLenis } from "lenis/react";
import { useEffect, useState } from "react";
import { popConfetti } from "@/lib/confetti";
import { EmojiSticker, Float, Sparkle } from "./Stickers";

export function Envelope({ line, onOpen }: { line: string; onOpen: () => void }) {
  const [phase, setPhase] = useState<"closed" | "opening" | "gone">("closed");
  const reduce = useReducedMotion();
  const lenis = useLenis();

  useEffect(() => {
    if (phase === "gone") { lenis?.start(); document.body.style.overflow = ""; }
    else { lenis?.stop(); document.body.style.overflow = "hidden"; }
    return () => { document.body.style.overflow = ""; lenis?.start(); };
  }, [phase, lenis]);

  function open() {
    if (phase !== "closed") return;
    setPhase("opening");
    onOpen();
    popConfetti(true);
    setTimeout(() => setPhase("gone"), reduce ? 100 : 1600);
  }

  if (phase === "gone") return null;
  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-paper px-6"
      style={{ backgroundImage: "radial-gradient(rgba(20,20,43,.12) 1.2px, transparent 1.2px)", backgroundSize: "24px 24px" }}
      animate={phase === "opening" ? { opacity: 0 } : { opacity: 1 }}
      transition={{ duration: 0.45, delay: phase === "opening" && !reduce ? 1.05 : 0 }}
    >
      <Float className="left-[6%] top-[3%] sm:left-[8%] sm:top-[12%]" rotate={-12}><EmojiSticker emoji="🎓" /></Float>
      <Float className="right-[6%] top-[5%] sm:right-[8%] sm:top-[18%]" rotate={10} delay={1}><EmojiSticker emoji="🎉" bg="var(--lime)" /></Float>
      <Float className="bottom-[16%] left-[12%]" rotate={8} delay={2}><Sparkle size={48} color="var(--pink)" /></Float>
      <Float className="bottom-[14%] right-[10%]" rotate={-8} delay={1.5}><EmojiSticker emoji="✨" bg="var(--sky)" /></Float>

      <motion.p
        className="font-display mb-28 line-clamp-3 max-w-xs text-center text-3xl font-extrabold leading-tight"
        animate={{ opacity: phase === "opening" ? 0 : 1 }}
        transition={{ duration: 0.25 }}
      >
        {line}
      </motion.p>
      <button onClick={open} aria-label="Mở thiệp" className="group relative h-48 w-72 sm:h-56 sm:w-80 [perspective:900px]">
        <div className="absolute inset-0 rounded-xl border-2 border-ink bg-pop-blue shadow-[6px_6px_0_var(--ink)]" />
        <motion.div
          className="absolute inset-x-4 bottom-4 top-4 z-[2] rounded-lg border-2 border-ink bg-white p-3 text-center"
          initial={{ opacity: 0, y: 0 }}
          animate={phase === "opening" ? { opacity: 1, y: reduce ? 0 : -90, rotate: -3 } : { opacity: 0, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
        >
          <p className="font-display text-lg font-extrabold">Thiệp mời tốt nghiệp 🎓</p>
        </motion.div>
        <div className="absolute inset-x-0 bottom-0 z-[3] h-3/5 rounded-b-xl bg-pop-sky [clip-path:polygon(0_0,50%_55%,100%_0,100%_100%,0_100%)]" />
        <motion.div
          className="absolute inset-x-0 top-0 z-[1] h-1/2 origin-top bg-pop-pink [clip-path:polygon(0_0,100%_0,50%_100%)]"
          animate={phase === "opening" ? { rotateX: 180 } : { rotateX: 0 }}
          transition={{ duration: 0.7 }}
          style={{ transformStyle: "preserve-3d" }}
        />
        <span className="absolute left-1/2 top-[44%] z-10 flex h-12 w-12 -translate-x-1/2 items-center justify-center rounded-full border-2 border-ink bg-pop-lime text-xl shadow-[2px_2px_0_var(--ink)] transition-transform group-hover:scale-110">
          💌
        </span>
      </button>
      <p className="mt-12 animate-bounce rounded-full border-2 border-ink bg-white px-5 py-2 text-sm font-bold shadow-[3px_3px_0_var(--ink)]">Chạm để mở thiệp 👆</p>
    </motion.div>
  );
}
