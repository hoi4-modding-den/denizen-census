import NextAuth from "next-auth";
import Discord from "next-auth/providers/discord";
import Google from "next-auth/providers/google";
import { createHmac } from "node:crypto";

export const { handlers, auth, signIn, signOut } = NextAuth({
    trustHost: true,
    providers: [
        Discord({ issuer: "https://discord.com" }),
        Google,
    ],
    callbacks: {
        jwt({ token, account }) {
            const censusToken = token as typeof token & {
                censusIdentity?: string;
            };

            if (account) {
                const secret = process.env.CENSUS_ID_SECRET;
                if (!secret) {
                    throw new Error("CENSUS_ID_SECRET is required");
                }

                censusToken.censusIdentity = createHmac("sha256", secret)
                .update(`${account.provider}:${account.providerAccountId}`)
                .digest("hex");
            }

            return censusToken;
        },
        session({ session, token }) {
            const censusToken = token as typeof token & {
                censusIdentity?: string;
            };

            if (session.user && typeof censusToken.censusIdentity === "string") {
                const censusUser = session.user as typeof session.user & {censusIdentity?: string;};
                censusUser.censusIdentity = censusToken.censusIdentity;
            }

            return session;
        },
  },
});

export function getCensusIdentity(
  session: unknown,
): string | null {
  if (!session || typeof session !== "object") {
    return null;
  }

  if (!("user" in session)) {
    return null;
  }

  const user = (session as { user?: unknown }).user;

  if (!user || typeof user !== "object") {
    return null;
  }

  if (!("censusIdentity" in user)) {
    return null;
  }

  const identity = (user as {
    censusIdentity?: unknown;
  }).censusIdentity;

  return typeof identity === "string"
    ? identity
    : null;
}