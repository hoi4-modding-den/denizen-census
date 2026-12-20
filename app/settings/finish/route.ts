import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { LINK_COOKIE } from "@/auth";

export async function GET(request: Request) {
  (await cookies()).delete(LINK_COOKIE);
  return NextResponse.redirect(new URL("/settings", request.url));
}