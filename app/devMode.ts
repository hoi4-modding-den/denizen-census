import { headers } from "next/headers";

export async function isLocalDevRequest(): Promise<boolean> {
  if (process.env.NODE_ENV !== "development") return false;

  const host = (await headers()).get("host");
  if (!host) return false;

  try {
    const hostname = new URL(`http://${host}`).hostname;
    return ["localhost", "127.0.0.1", "[::1]", "::1"].includes(hostname);
  } catch {
    return false;
  }
}