import { NextResponse } from "next/server";

const GITHUB_API = "https://api.github.com";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);

  const username =
    searchParams.get("username");

  if (!username) {
    return NextResponse.json(
      { error: "MISSING_USERNAME" },
      { status: 400 }
    );
  }

  try {
    const res = await fetch(
      `${GITHUB_API}/users/${username}/repos?sort=updated&per_page=100`,
      {
        headers: {
          Authorization:
            `Bearer ${process.env.GITHUB_TOKEN}`,
        },

        next: {
          revalidate: 300,
        },
      }
    );

    if (!res.ok) {
      throw new Error();
    }

    const data = await res.json();

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "FAILED_TO_FETCH_REPOS" },
      { status: 500 }
    );
  }
}