import { NextResponse } from "next/server";

const GITHUB_API = "https://api.github.com";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);

  const owner = searchParams.get("owner");
  const repo = searchParams.get("repo");
  const branch = searchParams.get("branch") ?? "main";
  const path = searchParams.get("path");

  if (!owner || !repo || !path) {
    return NextResponse.json({ error: "MISSING_PARAMS" }, { status: 400 });
  }

  // 🧱 Minimal path hardening
  if (
    path.startsWith("/") ||
    path.includes("..") ||
    path.trim().length === 0
  ) {
    return NextResponse.json({ error: "INVALID_PATH" }, { status: 400 });
  }

  // 🔐 Admin auth is enforced by middleware
  // ❌ No Redis
  // ❌ No quota
  // ❌ No session token
  // ✅ GitHub private repo is the real gate

  const url = `${GITHUB_API}/repos/${owner}/${repo}/contents/${path}?ref=${branch}`;

  const res = await fetch(url, {
    headers: {
      Accept: "application/vnd.github.raw",
      Authorization: `Bearer ${process.env.GITHUB_JOURNAL_TOKEN}`,
    },
    cache: "no-store",
  });

  if (!res.ok) {
    return NextResponse.json(
      { error: "UPSTREAM_GITHUB_ERROR", status: res.status },
      { status: 502 }
    );
  }

  const text = await res.text();

  return new NextResponse(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
