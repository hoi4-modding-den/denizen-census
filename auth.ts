import NextAuth, {
  type Account,
  type DefaultSession,
  type Session,
} from "next-auth";
import type { JWT } from "next-auth/jwt";
import Discord from "next-auth/providers/discord";
import Google from "next-auth/providers/google";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { pool } from "@/app/db";

export const LINK_COOKIE = "census_link_intent";
const providers = ["google", "discord"] as const;
type Provider = (typeof providers)[number];

export type LinkIntent = {
  provider: Provider;
  censusIdentity: string;
  expiresAt: number;
};

export type PendingAccountLink = {
  provider: Provider;
  censusIdentity: string;
  accountIdentity: string;
  linkedIdentity: string;
  linkedCensusIdentity: string;
  expiresAt: number;
};

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & {
      censusIdentity?: string;
      pendingAccountLink?: PendingAccountLink;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    censusIdentity?: string;
    pendingAccountLink?: PendingAccountLink;
  }
}

export function providerIdentity(provider: string, providerAccountId: string) {
  const secret = process.env.CENSUS_ID_SECRET;
  if (!secret) throw new Error("CENSUS_ID_SECRET is required");

  const hash = createHmac("sha256", secret)
    .update(`${provider}:${providerAccountId}`)
    .digest("hex");

  return { hash, accountIdentity: `${provider}:${hash}` };
}

export function signLinkIntent(intent: LinkIntent) {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is required");

  const payload = Buffer.from(JSON.stringify(intent)).toString("base64url");
  const signature = createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

function verifyLinkIntent(value?: string): LinkIntent | null {
  if (!value) return null;

  const [payload, signature] = value.split(".");
  if (!payload || !signature) return null;

  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is required");

  const expected = createHmac("sha256", secret).update(payload).digest("base64url");
  const expectedBuffer = Buffer.from(expected);
  const signatureBuffer = Buffer.from(signature);
  if (
    expectedBuffer.length !== signatureBuffer.length ||
    !timingSafeEqual(expectedBuffer, signatureBuffer)
  ) return null;

  try {
    const intent: unknown = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!intent || typeof intent !== "object") return null;
    const value = intent as Partial<LinkIntent>;
    if (
      !providers.includes(value.provider as Provider) ||
      typeof value.censusIdentity !== "string" ||
      typeof value.expiresAt !== "number" ||
      value.expiresAt <= Date.now()
    ) return null;
    return value as LinkIntent;
  } catch {
    return null;
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
    trustHost: true,
    pages: {
      error: "/sign-in",
      signIn: "/sign-in",
    },
    providers: [
      Discord({ issuer: "https://discord.com" }),
      Google,
    ],
    callbacks: {
      async jwt({ token, account }: { token: JWT; account?: Account | null }) {
        const censusToken = token as typeof token & {
          censusIdentity?: string;
          pendingAccountLink?: PendingAccountLink;
        };

        if (account) {
          if (!providers.includes(account.provider as Provider)) {
            throw new Error("Unsupported sign-in provider");
          }

          const provider = account.provider as Provider;
          const { hash, accountIdentity } = providerIdentity(
            provider,
            account.providerAccountId,
          );
          const jar = await cookies();
          const intent = verifyLinkIntent(jar.get(LINK_COOKIE)?.value);

          if (intent) {
            if (intent.provider !== provider) {
              throw new Error("The provider does not match the requested account link");
            }

            const existing = await pool.query(
              `SELECT census_identity FROM census_identity_accounts
               WHERE account_identity = $1`,
              [accountIdentity],
            );
            censusToken.censusIdentity = intent.censusIdentity;
            if (existing.rows[0]?.census_identity === intent.censusIdentity) {
              delete censusToken.pendingAccountLink;
            } else {
              censusToken.pendingAccountLink = {
                provider,
                censusIdentity: intent.censusIdentity,
                accountIdentity,
                linkedIdentity: hash,
                linkedCensusIdentity: existing.rows[0]?.census_identity ?? hash,
                expiresAt: intent.expiresAt,
              };
            }
          } else {
            await pool.query(
              `INSERT INTO census_identity_accounts (account_identity, census_identity)
               VALUES ($1, $2)
               ON CONFLICT (account_identity) DO NOTHING`,
              [accountIdentity, hash],
            );
            const linked = await pool.query(
              `SELECT census_identity FROM census_identity_accounts
               WHERE account_identity = $1`,
              [accountIdentity],
            );
            censusToken.censusIdentity = linked.rows[0]?.census_identity ?? hash;
            delete censusToken.pendingAccountLink;
          }
        } else if (censusToken.pendingAccountLink) {
          const pending = censusToken.pendingAccountLink;
          if (pending.expiresAt <= Date.now()) {
            delete censusToken.pendingAccountLink;
          } else {
            const linked = await pool.query(
              `SELECT census_identity FROM census_identity_accounts
               WHERE account_identity = $1`,
              [pending.accountIdentity],
            );
            if (linked.rows[0]?.census_identity === pending.censusIdentity) {
              delete censusToken.pendingAccountLink;
            } else if (
              linked.rows[0] &&
              linked.rows[0].census_identity !== pending.linkedCensusIdentity
            ) {
              censusToken.censusIdentity = linked.rows[0].census_identity;
              delete censusToken.pendingAccountLink;
            } else if (
              !linked.rows[0] &&
              pending.linkedCensusIdentity !== pending.linkedIdentity
            ) {
              censusToken.censusIdentity = pending.linkedIdentity;
              delete censusToken.pendingAccountLink;
            }
          }
        }

        return censusToken;
      },
      session({ session, token }: { session: Session; token: JWT }) {
            const censusToken = token as typeof token & {
                censusIdentity?: string;
                pendingAccountLink?: PendingAccountLink;
            };

            if (session.user && typeof censusToken.censusIdentity === "string") {
                const censusUser = session.user as typeof session.user & {
                  censusIdentity?: string;
                  pendingAccountLink?: PendingAccountLink;
                };
                censusUser.censusIdentity = censusToken.censusIdentity;
                if (censusToken.pendingAccountLink) {
                  censusUser.pendingAccountLink = censusToken.pendingAccountLink;
                }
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