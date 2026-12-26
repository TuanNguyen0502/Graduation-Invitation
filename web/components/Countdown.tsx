"use client";
import { useEffect, useState } from "react";
import { ceremonyMs } from "@/lib/content";

export function useCeremonyState() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  return { now, over: now !== null && now >= ceremonyMs };
}

const TILES = [
  ["var(--lime)", -2], ["var(--pink)", 2], ["var(--sky)", -1.5], ["var(--orange)", 2.5],
] as const;

export function Countdown() {
  const { now, over } = useCeremonyState();
  if (now === null) return <div className="h-28" />;
  if (over) return <p className="font-display text-center text-3xl font-extrabold">Cảm ơn bạn đã đến và đồng hành cùng mình 🥹</p>;
  const s = Math.floor((ceremonyMs - now) / 1000);
  const parts = [
    ["Ngày", Math.floor(s / 86400)], ["Giờ", Math.floor((s % 86400) / 3600)],
    ["Phút", Math.floor((s % 3600) / 60)], ["Giây", s % 60],
  ] as const;
  return (
    <div className="mx-auto grid max-w-lg grid-cols-4 gap-3">
      {parts.map(([label, v], i) => (
        <div key={label} className="card-pop py-4 text-center" style={{ background: TILES[i][0], transform: `rotate(${TILES[i][1]}deg)` }}>
          <div className="font-display text-4xl font-extrabold tabular-nums sm:text-5xl">{String(v).padStart(2, "0")}</div>
          <div className="mt-1 text-[11px] font-bold uppercase tracking-widest">{label}</div>
        </div>
      ))}
    </div>
  );
}
