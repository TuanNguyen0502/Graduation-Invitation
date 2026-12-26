"use client";
import { Send } from "lucide-react";
import { useState } from "react";
import { PUBLIC_BASE, type Attendance, type Rsvp } from "@/lib/api";
import { popConfetti } from "@/lib/confetti";

const OPTIONS: { value: Attendance; label: string; emoji: string; bg: string }[] = [
  { value: "ATTENDING", label: "Mình sẽ đến!", emoji: "🥳", bg: "var(--lime)" },
  { value: "MAYBE", label: "Chưa chắc lắm", emoji: "🤔", bg: "var(--sky)" },
  { value: "DECLINED", label: "Tiếc là không đến được", emoji: "😢", bg: "var(--pink)" },
];

export function RsvpForm({ slug, initial }: { slug: string; initial: Rsvp | null }) {
  const [attendance, setAttendance] = useState<Attendance | null>(initial?.attendance ?? null);
  const [guestCount, setGuestCount] = useState(initial?.guestCount ?? 1);
  const [note, setNote] = useState(initial?.note ?? "");
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">(initial ? "saved" : "idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!attendance) return;
    setState("saving");
    try {
      const res = await fetch(`${PUBLIC_BASE}/api/v1/invitations/${encodeURIComponent(slug)}/rsvp`, {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attendance, guestCount, note: note || null }),
      });
      setState(res.ok ? "saved" : "error");
      if (res.ok && attendance === "ATTENDING") popConfetti();
    } catch { setState("error"); }
  }

  return (
    <form onSubmit={submit} className="card-pop mx-auto max-w-md space-y-5 p-6">
      <div className="grid gap-3">
        {OPTIONS.map((o) => (
          <label key={o.value} className="flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-ink px-4 py-3 font-semibold transition hover:-translate-y-0.5"
            style={{ background: attendance === o.value ? o.bg : "#fff", boxShadow: attendance === o.value ? "4px 4px 0 var(--ink)" : "none" }}>
            <input type="radio" name="attendance" className="sr-only" checked={attendance === o.value}
              onChange={() => { setAttendance(o.value); setState("idle"); }} />
            <span className="text-2xl">{o.emoji}</span>{o.label}
          </label>
        ))}
      </div>
      {attendance && attendance !== "DECLINED" && (
        <label className="block text-sm font-semibold">Số người đi cùng (tính cả bạn) 👥
          <select className="field mt-1 font-normal" value={guestCount} onChange={(e) => setGuestCount(Number(e.target.value))}>
            {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
      )}
      <label className="block text-sm font-semibold">Ghi chú (không bắt buộc) 📝
        <textarea className="field mt-1 font-normal" rows={2} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} />
      </label>
      <button className="btn w-full" disabled={!attendance || state === "saving"}>
        <Send size={18} />{state === "saving" ? "Đang gửi…" : state === "saved" ? "Cập nhật phản hồi" : "Gửi phản hồi"}
      </button>
      {state === "saved" && <p className="text-center text-sm font-semibold">Cảm ơn bạn, mình đã nhận được phản hồi 💙</p>}
      {state === "error" && <p className="text-center text-sm font-semibold text-red-600">Chưa gửi được, bạn thử lại nhé.</p>}
    </form>
  );
}
