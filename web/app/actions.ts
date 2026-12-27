"use server";
// Public server actions. They run on the server and talk to MySQL directly; the browser never sees DB credentials.
import { insertWish, listApprovedWishes, markOpened, upsertRsvp } from "@/lib/data";
import type { GuestGroup, WishPage } from "@/lib/model";
import { GUEST_GROUPS } from "@/lib/model";
import { parseRsvp, parseWish, ValidationError } from "@/lib/validate";

type Result = { ok: true } | { ok: false; error: string };

function fail(e: unknown): Result {
  if (e instanceof ValidationError) return { ok: false, error: e.message };
  console.error(e);
  return { ok: false, error: "Có lỗi xảy ra, bạn thử lại nhé." };
}

export async function openInvitation(slug: string): Promise<void> {
  if (typeof slug !== "string" || slug.length > 120) return;
  try { await markOpened(slug); } catch (e) { console.error(e); }
}

export async function saveRsvp(slug: string, input: unknown): Promise<Result> {
  try {
    if (typeof slug !== "string" || slug.length > 120) return { ok: false, error: "Link không hợp lệ" };
    const found = await upsertRsvp(slug, parseRsvp(input));
    return found ? { ok: true } : { ok: false, error: "Không tìm thấy lời mời" };
  } catch (e) { return fail(e); }
}

export async function sendWish(input: unknown): Promise<Result> {
  try {
    const found = await insertWish(parseWish(input));
    return found ? { ok: true } : { ok: false, error: "Không tìm thấy lời mời" };
  } catch (e) { return fail(e); }
}

export async function fetchWishes(group: GuestGroup | "ALL", page: number): Promise<WishPage> {
  const g = GUEST_GROUPS.includes(group as GuestGroup) ? (group as GuestGroup) : null;
  const p = Number.isInteger(page) && page >= 0 && page < 1000 ? page : 0;
  return listApprovedWishes(g, p, 12);
}
