import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { LINK_COOKIE } from "@/auth";

export async function GET(request: Request) {
  const publicOrigin = process.env.AUTH_URL;
  if (!publicOrigin) throw new Error("AUTH_URL is required");

  (await cookies()).delete(LINK_COOKIE);
  return NextResponse.redirect(new URL("/settings", publicOrigin));
}