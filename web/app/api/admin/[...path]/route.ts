import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { COOKIE, isValidToken } from "@/lib/adminSession";

const API = (process.env.API_URL ?? "http://localhost:8080").replace(/\/+$/, "");

async function proxy(req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  if (!isValidToken((await cookies()).get(COOKIE)?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { path } = await ctx.params;
  const url = new URL(req.url);
  const hasBody = !["GET", "HEAD", "DELETE"].includes(req.method);
  const upstream = await fetch(`${API}/api/v1/admin/${path.map(encodeURIComponent).join("/")}${url.search}`, {
    method: req.method,
    headers: { "X-Admin-Key": process.env.ADMIN_API_KEY ?? "", "Content-Type": "application/json" },
    body: hasBody ? await req.text() : undefined,
    cache: "no-store",
  }).catch(() => null);
  if (!upstream) return NextResponse.json({ error: "API unreachable" }, { status: 502 });
  return new NextResponse(upstream.status === 204 ? null : await upstream.text(), {
    status: upstream.status, headers: { "Content-Type": upstream.headers.get("Content-Type") ?? "application/json" },
  });
}

export { proxy as GET, proxy as POST, proxy as PATCH, proxy as DELETE };
