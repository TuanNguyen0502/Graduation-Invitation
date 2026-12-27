import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { COOKIE, isValidToken } from "@/lib/adminSession";
import {
  createInvitation, dashboard, deleteWish, listInvitations, listWishesByStatus, moderateWish,
} from "@/lib/data";
import { WISH_STATUSES, type WishStatus } from "@/lib/model";
import { parseModeration, parseNewInvitation, ValidationError } from "@/lib/validate";

const json = (body: unknown, status = 200) => NextResponse.json(body, { status });

async function handle(req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  if (!isValidToken((await cookies()).get(COOKIE)?.value)) return json({ error: "Unauthorized" }, 401);
  const [a, b] = (await ctx.params).path;
  const m = req.method;
  try {
    if (a === "dashboard" && !b && m === "GET") return json(await dashboard());

    if (a === "invitations" && !b) {
      if (m === "GET") return json(await listInvitations());
      if (m === "POST") {
        const created = await createInvitation(parseNewInvitation(await req.json().catch(() => ({}))));
        return json(created, 201);
      }
    }

    if (a === "wishes" && !b && m === "GET") {
      const status = (new URL(req.url).searchParams.get("status") ?? "PENDING") as WishStatus;
      if (!WISH_STATUSES.includes(status)) return json({ error: "Invalid status" }, 400);
      return json({ content: await listWishesByStatus(status) });
    }

    if (a === "wishes" && b) {
      const id = Number(b);
      if (!Number.isInteger(id)) return json({ error: "Invalid id" }, 400);
      if (m === "PATCH") {
        const ok = await moderateWish(id, parseModeration(await req.json().catch(() => ({}))));
        return ok ? json({ ok: true }) : json({ error: "Not found" }, 404);
      }
      if (m === "DELETE") return (await deleteWish(id)) ? json({ ok: true }) : json({ error: "Not found" }, 404);
    }
    return json({ error: "Not found" }, 404);
  } catch (e) {
    if (e instanceof ValidationError) return json({ error: e.message }, 400);
    console.error(e);
    return json({ error: "Server error" }, 500);
  }
}

export { handle as GET, handle as POST, handle as PATCH, handle as DELETE };
