import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const API_PREFIX = "/api/v1";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const baseUrl = process.env.API_URL;
  if (!baseUrl) return NextResponse.json({ message: "API_URL missing" }, { status: 500 });

  const cookieStore = await cookies();
  const cookie = cookieStore.toString();
  const res = await fetch(`${baseUrl.replace(/\/+$/, "")}${API_PREFIX}/files/${encodeURIComponent(id)}`, {
    headers: cookie ? { Cookie: cookie } : undefined,
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    return new NextResponse(text, { status: res.status, headers: { "Content-Type": res.headers.get("Content-Type") ?? "application/json" } });
  }

  const headers = new Headers();
  const contentType = res.headers.get("Content-Type");
  const disposition = res.headers.get("Content-Disposition");
  if (contentType) headers.set("Content-Type", contentType);
  if (disposition) headers.set("Content-Disposition", disposition);
  return new NextResponse(res.body, { status: 200, headers });
}
