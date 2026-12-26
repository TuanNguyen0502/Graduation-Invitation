"use client";
import { PenLine } from "lucide-react";
import { useState } from "react";
import { GROUP_LABEL, PUBLIC_BASE, type GuestGroup } from "@/lib/api";
import { popConfetti } from "@/lib/confetti";

export function WishForm({ slug, defaultName }: { slug?: string; defaultName?: string }) {
  const [authorName, setAuthorName] = useState(defaultName ?? "");
  const [relationshipLabel, setRel] = useState("");
  const [guestGroup, setGroup] = useState<GuestGroup>("FRIENDS");
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    try {
      const res = await fetch(`${PUBLIC_BASE}/api/v1/wishes`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ authorName, relationshipLabel: relationshipLabel || null, guestGroup, message, invitationSlug: slug }),
      });
      if (res.ok) { setState("sent"); setMessage(""); popConfetti(true); } else setState("error");
    } catch { setState("error"); }
  }

  if (state === "sent") {
    return (
      <div className="card-pop mx-auto max-w-md bg-pop-lime p-8 text-center">
        <p className="text-5xl">💌</p>
        <p className="font-display mt-2 text-3xl font-extrabold">Cảm ơn bạn!</p>
        <p className="mt-2 text-sm">Lời chúc đã được gửi và sẽ xuất hiện trên tường sau khi mình duyệt.</p>
        <button className="btn btn-ghost mt-5" onClick={() => setState("idle")}>Viết thêm</button>
      </div>
    );
  }
  return (
    <form onSubmit={submit} className="card-pop mx-auto max-w-md space-y-4 p-6">
      <input className="field" required maxLength={150} placeholder="Tên của bạn 😊" value={authorName} onChange={(e) => setAuthorName(e.target.value)} />
      <div className={`grid gap-3 ${slug ? "" : "grid-cols-2"}`}>
        <input className="field" maxLength={80} placeholder="Bạn là gì của Tuấn? (bạn cùng lớp…)" value={relationshipLabel} onChange={(e) => setRel(e.target.value)} />
        {!slug && (
          <select className="field" value={guestGroup} onChange={(e) => setGroup(e.target.value as GuestGroup)}>
            {(Object.keys(GROUP_LABEL) as GuestGroup[]).map((g) => <option key={g} value={g}>{GROUP_LABEL[g]}</option>)}
          </select>
        )}
      </div>
      <textarea className="field" required rows={4} maxLength={1500} placeholder="Viết lời chúc của bạn ở đây… 💬" value={message} onChange={(e) => setMessage(e.target.value)} />
      <button className="btn w-full" disabled={state === "sending"}><PenLine size={18} />{state === "sending" ? "Đang gửi…" : "Gửi lời chúc"}</button>
      {state === "error" && <p className="text-center text-sm font-semibold text-red-600">Chưa gửi được, bạn thử lại nhé.</p>}
    </form>
  );
}
