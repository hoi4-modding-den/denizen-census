import { auth, getCensusIdentity, type PendingAccountLink } from "@/auth";
import { pool } from "@/app/db";
import { redirect } from "next/navigation";

const providerLabels: Record<string, string> = {
  google: "Google",
  discord: "Discord",
};

export async function getSettingsView() {
  const session = await auth();
  const identity = getCensusIdentity(session);
  if (!identity) redirect("/sign-in");

  const sessionWithPending = session as {
    user?: {
    pendingAccountLink?: PendingAccountLink;
    };
  } | null;
  const pending = sessionWithPending?.user?.pendingAccountLink;
  const accounts = await pool.query(
    `SELECT account_identity FROM census_identity_accounts
     WHERE census_identity = $1 ORDER BY linked_at`,
    [identity],
  );

  const linkedProviders = [...new Set(
    accounts.rows
      .map((row) => row.account_identity.split(":", 1)[0])
      .filter((provider): provider is "google" | "discord" =>
        provider === "google" || provider === "discord"),
  )];

  let linkAttempt: {
    provider: "google" | "discord";
    conflicts: {
      year: number;
      options: { identity: string; label: string }[];
    }[];
  } | null = null;

  if (
    pending &&
    pending.censusIdentity === identity &&
    pending.expiresAt > Date.now() &&
    (pending.provider === "google" || pending.provider === "discord")
  ) {
    const identityProvider = new Map<string, string>();
    const sourceIdentities = [
      identity,
      pending.linkedCensusIdentity,
      pending.linkedIdentity,
    ];
    identityProvider.set(pending.linkedIdentity, pending.provider);

    for (const row of accounts.rows) {
      const [provider, hash] = row.account_identity.split(":", 2);
      if ((provider === "google" || provider === "discord") && hash) {
        identityProvider.set(hash, provider);
        sourceIdentities.push(hash);
      }
    }

    const linkedAccounts = await pool.query(
      `SELECT account_identity FROM census_identity_accounts
       WHERE census_identity = $1`,
      [pending.linkedCensusIdentity],
    );
    for (const row of linkedAccounts.rows) {
      const [provider, hash] = row.account_identity.split(":", 2);
      if ((provider === "google" || provider === "discord") && hash) {
        identityProvider.set(hash, provider);
        sourceIdentities.push(hash);
      }
    }

    const { rows } = await pool.query(
      `SELECT census_identity, census_year, status, submitted_at, updated_at
       FROM census_submissions
       WHERE census_identity = ANY($1::text[])
       ORDER BY census_year, census_identity`,
      [[...new Set(sourceIdentities)]],
    );
    const byYear = new Map<number, typeof rows>();
    for (const row of rows) {
      const yearRows = byYear.get(row.census_year) ?? [];
      yearRows.push(row);
      byYear.set(row.census_year, yearRows);
    }

    const conflicts = [...byYear.entries()]
      .filter(([, yearRows]) => yearRows.length > 1)
      .map(([year, yearRows]) => ({
        year,
        options: yearRows.map((row) => {
          const provider = identityProvider.get(row.census_identity);
          const accountLabel = row.census_identity === identity
            ? "Current account"
            : row.census_identity === pending.linkedCensusIdentity
              ? "Account being linked"
            : provider
              ? `${providerLabels[provider]} account`
              : "Linked account";
          const date = row.submitted_at
            ? `submitted ${new Date(row.submitted_at).toLocaleDateString()}`
            : `draft, updated ${new Date(row.updated_at).toLocaleDateString()}`;
          return {
            identity: row.census_identity,
            label: `${accountLabel} (${row.census_identity.slice(-6)}): ${date}`,
          };
        }),
      }));

    linkAttempt = { provider: pending.provider, conflicts };
  }

  return { linkedProviders, linkAttempt };
}