"use server";

import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  auth,
  getCensusIdentity,
  LINK_COOKIE,
  signIn,
  signOut,
  signLinkIntent,
  type LinkIntent,
  type PendingAccountLink,
} from "@/auth";
import { pool } from "@/app/db";

const providers = ["google", "discord"] as const;
type Provider = (typeof providers)[number];

function isProvider(value: unknown): value is Provider {
  return typeof value === "string" && providers.includes(value as Provider);
}

async function requireSession() {
  const session = await auth();
  const censusIdentity = getCensusIdentity(session);
  if (!session?.user || !censusIdentity) redirect("/sign-in");
  return { session, censusIdentity };
}

export async function beginProviderLink(value: Provider) {
  if (!isProvider(value)) throw new Error("Unsupported sign-in provider");
  const { censusIdentity } = await requireSession();
  const intent: LinkIntent = {
    provider: value,
    censusIdentity,
    expiresAt: Date.now() + 10 * 60_000,
  };

  const publicOrigin = process.env.AUTH_URL;
  if (!publicOrigin) throw new Error("AUTH_URL is required");

  (await cookies()).set(LINK_COOKIE, signLinkIntent(intent), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });

  await signIn(value, { redirectTo: new URL("/settings/finish", publicOrigin).toString() });
}

export async function removeProviderLink(value: Provider) {
  if (!isProvider(value)) throw new Error("Unsupported sign-in provider");
  const { censusIdentity } = await requireSession();
  const client = await pool.connect();
  let rotatesIdentity = false;

  try {
    await client.query("BEGIN");
    const { rows } = await client.query(
      `SELECT account_identity FROM census_identity_accounts
       WHERE census_identity = $1 FOR UPDATE`,
      [censusIdentity],
    );
    const linkedProviders = new Set(rows.map(
      (row) => row.account_identity.split(":", 1)[0],
    ));

    if (!linkedProviders.has(value)) throw new Error("Provider is not linked");
    if (linkedProviders.size < 2) throw new Error("Cannot unlink the only sign-in method");

    const removedAccounts = rows
      .filter((row) => row.account_identity.split(":", 1)[0] === value)
      .map((row) => row.account_identity);
    const retainedAccounts = rows
      .filter((row) => row.account_identity.split(":", 1)[0] !== value)
      .map((row) => row.account_identity);
    rotatesIdentity = removedAccounts.includes(`${value}:${censusIdentity}`);
    const nextIdentity = rotatesIdentity ? randomUUID() : censusIdentity;

    if (rotatesIdentity) {
      await client.query(
        `UPDATE census_submissions SET census_identity = $1, updated_at = now()
         WHERE census_identity = $2`,
        [nextIdentity, censusIdentity],
      );
      await client.query(
        `UPDATE census_identity_accounts SET census_identity = $1
         WHERE account_identity = ANY($2::text[])`,
        [nextIdentity, retainedAccounts],
      );
    }

    await client.query(
      `DELETE FROM census_identity_accounts WHERE account_identity = ANY($1::text[])`,
      [removedAccounts],
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }

  if (rotatesIdentity) await signOut({ redirectTo: "/sign-in" });
  redirect("/settings");
}

function getPendingLink(session: unknown) {
  const sessionWithPending = session as {
    user?: {
    pendingAccountLink?: PendingAccountLink;
    };
  } | null;
  
  return sessionWithPending?.user?.pendingAccountLink;
}

export async function resolveLinkConflicts(formData: FormData) {
  const { session, censusIdentity } = await requireSession();
  const pending = getPendingLink(session);
  if (
    !pending ||
    pending.censusIdentity !== censusIdentity ||
    pending.expiresAt <= Date.now() ||
    !isProvider(pending.provider) ||
    pending.accountIdentity !== `${pending.provider}:${pending.linkedIdentity}`
  ) {
    throw new Error("The account-link request expired. Start linking again.");
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const existing = await client.query(
      `SELECT census_identity FROM census_identity_accounts
       WHERE account_identity = $1 FOR UPDATE`,
      [pending.accountIdentity],
    );
    if (existing.rows[0]) {
      if (existing.rows[0].census_identity !== pending.linkedCensusIdentity) {
        throw new Error("The linked account changed. Start linking again.");
      }
    } else if (pending.linkedCensusIdentity !== pending.linkedIdentity) {
      throw new Error("The linked account mapping changed. Start linking again.");
    }

    const mappedAccounts = await client.query(
      `SELECT account_identity FROM census_identity_accounts
       WHERE census_identity = ANY($1::text[])
       ORDER BY account_identity FOR UPDATE`,
      [[censusIdentity, pending.linkedCensusIdentity]],
    );
    const sourceIdentities = [
      censusIdentity,
      pending.linkedCensusIdentity,
      pending.linkedIdentity,
      ...mappedAccounts.rows.map((row) => row.account_identity.split(":", 2)[1]),
    ].filter((value): value is string => Boolean(value));
    const uniqueSourceIdentities = [...new Set(sourceIdentities)];

    const { rows: submissions } = await client.query(
      `SELECT census_identity, census_year, answers, status, submitted_at, updated_at
       FROM census_submissions
       WHERE census_identity = ANY($1::text[])
       ORDER BY census_year, census_identity
       FOR UPDATE`,
      [uniqueSourceIdentities],
    );

    const byYear = new Map<number, typeof submissions>();
    for (const submission of submissions) {
      const yearRows = byYear.get(submission.census_year) ?? [];
      yearRows.push(submission);
      byYear.set(submission.census_year, yearRows);
    }

    for (const [year, yearRows] of byYear) {
      let keepIdentity = yearRows[0].census_identity;
      if (yearRows.length > 1) {
        const choices = formData.getAll(`keep-${year}`);
        if (choices.length !== 1 || typeof choices[0] !== "string") {
          throw new Error(`Choose one submission to keep for ${year}`);
        }
        keepIdentity = choices[0];
        if (!yearRows.some((row) => row.census_identity === keepIdentity)) {
          throw new Error(`Invalid submission choice for ${year}`);
        }
      }

      await client.query(
        `DELETE FROM census_submissions
         WHERE census_year = $1 AND census_identity = ANY($2::text[])
           AND census_identity <> $3`,
        [year, uniqueSourceIdentities, keepIdentity],
      );

      if (keepIdentity !== censusIdentity) {
        await client.query(
          `UPDATE census_submissions SET census_identity = $1, updated_at = now()
           WHERE census_identity = $2 AND census_year = $3`,
          [censusIdentity, keepIdentity, year],
        );
      }
    }

    if (pending.linkedCensusIdentity !== censusIdentity) {
      await client.query(
        `UPDATE census_identity_accounts SET census_identity = $1
         WHERE census_identity = $2`,
        [censusIdentity, pending.linkedCensusIdentity],
      );
    }

    await client.query(
      `INSERT INTO census_identity_accounts (account_identity, census_identity)
       VALUES ($1, $2)
       ON CONFLICT (account_identity) DO NOTHING`,
      [pending.accountIdentity, censusIdentity],
    );
    const linked = await client.query(
      `SELECT census_identity FROM census_identity_accounts
       WHERE account_identity = $1`,
      [pending.accountIdentity],
    );
    if (linked.rows[0]?.census_identity !== censusIdentity) {
      throw new Error("This provider account is already linked to another account");
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }

  redirect("/settings?linked=1");
}