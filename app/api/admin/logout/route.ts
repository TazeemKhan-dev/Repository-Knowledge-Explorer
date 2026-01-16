import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST() {
  const cookieStore = cookies();

cookieStore.set("admin-auth", "", {
  path: "/",
  expires: new Date(0),
  httpOnly: true,
  sameSite: "strict",
  secure: process.env.NODE_ENV === "production",
});


  return NextResponse.json({ success: true });
}
