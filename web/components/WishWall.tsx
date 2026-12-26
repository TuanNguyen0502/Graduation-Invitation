"use client";
import { motion } from "framer-motion";
import { Pin } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { GROUP_LABEL, PUBLIC_BASE, type GuestGroup, type Wish, type WishPage } from "@/lib/api";

const GROUP_STYLE: Record<GuestGroup, { bg: string; emoji: string }> = {
  FAMILY: { bg: "var(--pink)", emoji: "👨‍👩‍👧" },
  FRIENDS: { bg: "var(--lime)", emoji: "🧑‍🤝‍🧑" },
  COLLEAGUES: { bg: "var(--sky)", emoji: "💼" },
  MENTORS: { bg: "var(--orange)", emoji: "📚" },
  OTHER: { bg: "var(--lilac)", emoji: "✨" },
};
const TILTS = [-2, 1.5, -1, 2.5, -1.5, 1];

export function WishWall() {
  const [group, setGroup] = useState<GuestGroup | "ALL">("ALL");
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [page, setPage] = useState(0);
  const [last, setLast] = useState(true);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async (g: GuestGroup | "ALL", p: number) => {
    setLoading(true); setFailed(false);
    try {
      const q = new URLSearchParams({ page: String(p), size: "12" });
      if (g !== "ALL") q.set("group", g);
      const res = await fetch(`${PUBLIC_BASE}/api/v1/wishes?${q}`);
      if (!res.ok) throw new Error();
      const data = (await res.json()) as WishPage;
      setWishes((prev) => (p === 0 ? data.content : [...prev, ...data.content]));
      setLast(data.last); setPage(p);
    } catch { setFailed(true); } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(group, 0); }, [group, load]);

  return (
    <div>
      <div className="mb-10 flex flex-wrap justify-center gap-2">
        {(["ALL", ...Object.keys(GROUP_LABEL)] as (GuestGroup | "ALL")[]).map((g) => (
          <button key={g} onClick={() => setGroup(g)}
            className="rounded-full border-2 border-ink px-4 py-1.5 text-sm font-bold transition hover:-translate-y-0.5"
            style={{ background: group === g ? "var(--ink)" : "#fff", color: group === g ? "#fff" : "var(--ink)", boxShadow: group === g ? "none" : "2px 2px 0 var(--ink)" }}>
            {g === "ALL" ? "🌈 Tất cả" : `${GROUP_STYLE[g].emoji} ${GROUP_LABEL[g]}`}
          </button>
        ))}
      </div>
      <div className="gap-6 sm:columns-2 lg:columns-3">
        {wishes.map((w, i) => (
          <motion.figure key={w.id} className="card-pop relative mb-8 break-inside-avoid p-5"
            style={{ background: GROUP_STYLE[w.guestGroup].bg, rotate: TILTS[w.id % TILTS.length] }}
            initial={{ opacity: 0, y: 30, scale: 0.9 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true }}
            whileHover={{ rotate: 0, scale: 1.03 }} transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}>
            <span className="tape" />
            {w.pinned && <span className="mb-2 inline-flex items-center gap-1 rounded-full border-2 border-ink bg-white px-2 py-0.5 text-[11px] font-bold"><Pin size={11} />Được ghim</span>}
            <blockquote className="whitespace-pre-line text-[15px] font-medium leading-relaxed">{w.message}</blockquote>
            <figcaption className="mt-4 flex items-center gap-2 text-sm">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-ink bg-white text-lg">{GROUP_STYLE[w.guestGroup].emoji}</span>
              <span><b className="font-display text-base font-extrabold">{w.authorName}</b><br /><span className="text-xs opacity-70">{w.relationshipLabel || GROUP_LABEL[w.guestGroup]}</span></span>
            </figcaption>
          </motion.figure>
        ))}
      </div>
      {!loading && !failed && wishes.length === 0 && <p className="text-center font-semibold">Chưa có lời chúc nào. Bạn hãy là người đầu tiên nhé! 🥇</p>}
      {failed && <p className="text-center text-sm font-semibold text-red-600">Chưa tải được lời chúc. <button className="underline" onClick={() => load(group, page)}>Thử lại</button></p>}
      {!last && !loading && <div className="text-center"><button className="btn btn-ghost" onClick={() => load(group, page + 1)}>Xem thêm 👇</button></div>}
      {loading && <p className="text-center text-sm font-semibold opacity-60">Đang tải…</p>}
    </div>
  );
}
