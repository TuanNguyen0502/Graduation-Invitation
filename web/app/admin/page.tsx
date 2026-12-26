"use client";
import { useCallback, useEffect, useState } from "react";
import { GROUP_LABEL, type GuestGroup } from "@/lib/api";
import { content } from "@/lib/content";

interface Dash { invitations: number; openedInvitations: number; attending: number; maybe: number; declined: number; attendingHeadcount: number; wishesPending: number; wishesApproved: number }
interface Inv { id: number; slug: string; guestName: string; salutation: string | null; guestGroup: GuestGroup; openedCount: number; rsvp: { attendance: string; guestCount: number; note: string | null } | null }
interface AWish { id: number; authorName: string; relationshipLabel: string | null; guestGroup: GuestGroup; message: string; status: string; pinned: boolean }
type Status = "PENDING" | "APPROVED" | "HIDDEN";

async function call<T>(path: string, init?: RequestInit): Promise<T | null> {
  const res = await fetch(`/api/admin/${path}`, { ...init, headers: { "Content-Type": "application/json" } });
  if (res.status === 401) return null;
  if (!res.ok) throw new Error(String(res.status));
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}

export default function AdminPage() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => { call("dashboard").then((d) => setAuthed(d !== null)).catch(() => setAuthed(false)); }, []);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
    if (res.ok) setAuthed(true); else setError("Sai mật khẩu");
  }

  if (authed === null) return <p className="p-8 text-center">Đang tải…</p>;
  if (!authed) {
    return (
      <form onSubmit={login} className="mx-auto mt-32 max-w-xs space-y-4 p-6">
        <h1 className="font-display font-extrabold text-2xl text-navy">Quản trị</h1>
        <input type="password" className="field" placeholder="Mật khẩu" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus />
        <button className="btn w-full">Đăng nhập</button>
        {error && <p className="text-sm text-red-700">{error}</p>}
      </form>
    );
  }
  return <Panel onLogout={async () => { await fetch("/api/admin/login", { method: "DELETE" }); setAuthed(false); }} />;
}

function Panel({ onLogout }: { onLogout: () => void }) {
  const [dash, setDash] = useState<Dash | null>(null);
  const [invs, setInvs] = useState<Inv[]>([]);
  const [tab, setTab] = useState<Status>("PENDING");
  const [wishes, setWishes] = useState<AWish[]>([]);
  const [form, setForm] = useState({ guestName: "", salutation: "anh", customGreeting: "", guestGroup: "FRIENDS" as GuestGroup });
  const [msg, setMsg] = useState("");

  const refresh = useCallback(async () => {
    try {
      setDash(await call<Dash>("dashboard"));
      setInvs((await call<Inv[]>("invitations")) ?? []);
      setWishes((await call<{ content: AWish[] }>(`wishes?status=${tab}`))?.content ?? []);
    } catch { setMsg("Không kết nối được API"); }
  }, [tab]);
  useEffect(() => { refresh(); }, [refresh]);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    try {
      await call("invitations", { method: "POST", body: JSON.stringify({ ...form, customGreeting: form.customGreeting || null }) });
      setForm({ ...form, guestName: "", customGreeting: "" });
      setMsg("Đã tạo link"); refresh();
    } catch { setMsg("Tạo link thất bại"); }
  }
  const link = (slug: string) => `${content.siteUrl}/i/${slug}`;
  async function moderate(id: number, body: object) { await call(`wishes/${id}`, { method: "PATCH", body: JSON.stringify(body) }); refresh(); }
  async function remove(id: number) { if (confirm("Xóa vĩnh viễn lời chúc này?")) { await call(`wishes/${id}`, { method: "DELETE" }); refresh(); } }

  return (
    <main className="mx-auto max-w-4xl space-y-10 p-6">
      <header className="flex items-center justify-between">
        <h1 className="font-display font-extrabold text-3xl text-navy">Quản trị thiệp</h1>
        <button className="btn btn-ghost" onClick={onLogout}>Đăng xuất</button>
      </header>
      {msg && <p className="rounded-lg bg-bronze/15 px-4 py-2 text-sm">{msg}</p>}

      {dash && (
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {([["Lời mời", dash.invitations], ["Đã mở", dash.openedInvitations], ["Sẽ đến (người)", dash.attendingHeadcount],
            ["Chưa chắc", dash.maybe], ["Không đến", dash.declined], ["Chờ duyệt", dash.wishesPending], ["Đã duyệt", dash.wishesApproved]] as const).map(([l, v]) => (
            <div key={l} className="card-pop p-4"><div className="font-display font-extrabold text-3xl text-navy">{v}</div><div className="text-xs text-ink/60">{l}</div></div>
          ))}
        </section>
      )}

      <section>
        <h2 className="mb-3 font-display font-extrabold text-xl text-navy">Tạo link mời</h2>
        <form onSubmit={create} className="grid gap-3 card-pop p-4 sm:grid-cols-4">
          <input className="field" placeholder="Xưng hô (anh, chị, bạn, thầy…)" value={form.salutation} onChange={(e) => setForm({ ...form, salutation: e.target.value })} />
          <input className="field" required placeholder="Tên khách" value={form.guestName} onChange={(e) => setForm({ ...form, guestName: e.target.value })} />
          <select className="field" value={form.guestGroup} onChange={(e) => setForm({ ...form, guestGroup: e.target.value as GuestGroup })}>
            {(Object.keys(GROUP_LABEL) as GuestGroup[]).map((g) => <option key={g} value={g}>{GROUP_LABEL[g]}</option>)}
          </select>
          <button className="btn">Tạo</button>
          <input className="field sm:col-span-4" placeholder="Lời chào riêng (không bắt buộc, ghi đè lời chào mặc định)" value={form.customGreeting} onChange={(e) => setForm({ ...form, customGreeting: e.target.value })} />
        </form>
        <ul className="mt-4 divide-y-2 divide-ink card-pop overflow-hidden">
          {invs.map((i) => (
            <li key={i.id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm">
              <div>
                <b>{[i.salutation, i.guestName].filter(Boolean).join(" ")}</b> <span className="text-ink/60">· {GROUP_LABEL[i.guestGroup]} · mở {i.openedCount} lần</span>
                <div className="text-ink/70">{i.rsvp ? `${i.rsvp.attendance} · ${i.rsvp.guestCount} người${i.rsvp.note ? ` · ${i.rsvp.note}` : ""}` : "Chưa phản hồi"}</div>
              </div>
              <button className="btn btn-ghost !px-4 !py-1.5" onClick={() => { navigator.clipboard.writeText(link(i.slug)); setMsg(`Đã chép: ${link(i.slug)}`); }}>Chép link</button>
            </li>
          ))}
          {invs.length === 0 && <li className="p-4 text-ink/60">Chưa có lời mời nào.</li>}
        </ul>
      </section>

      <section>
        <h2 className="mb-3 font-display font-extrabold text-xl text-navy">Duyệt lời chúc</h2>
        <div className="mb-3 flex gap-2">
          {(["PENDING", "APPROVED", "HIDDEN"] as Status[]).map((s) => (
            <button key={s} onClick={() => setTab(s)} className={`rounded-full border px-4 py-1.5 text-sm ${tab === s ? "border-navy bg-navy text-ivory" : "border-navy/20"}`}>
              {{ PENDING: "Chờ duyệt", APPROVED: "Đã duyệt", HIDDEN: "Đã ẩn" }[s]}
            </button>
          ))}
        </div>
        <ul className="space-y-3">
          {wishes.map((w) => (
            <li key={w.id} className="card-pop p-4">
              <p className="whitespace-pre-line">{w.message}</p>
              <p className="mt-2 text-sm text-ink/60">{w.authorName} · {w.relationshipLabel || GROUP_LABEL[w.guestGroup]}</p>
              <div className="mt-3 flex flex-wrap gap-2 text-sm">
                {w.status !== "APPROVED" && <button className="btn !px-4 !py-1.5" onClick={() => moderate(w.id, { status: "APPROVED" })}>Duyệt</button>}
                {w.status !== "HIDDEN" && <button className="btn btn-ghost !px-4 !py-1.5" onClick={() => moderate(w.id, { status: "HIDDEN" })}>Ẩn</button>}
                <button className="btn btn-ghost !px-4 !py-1.5" onClick={() => moderate(w.id, { pinned: !w.pinned })}>{w.pinned ? "Bỏ ghim" : "Ghim"}</button>
                <button className="btn btn-ghost !px-4 !py-1.5 !border-red-700 !text-red-700" onClick={() => remove(w.id)}>Xóa</button>
              </div>
            </li>
          ))}
          {wishes.length === 0 && <li className="text-ink/60">Không có lời chúc nào.</li>}
        </ul>
      </section>
    </main>
  );
}
