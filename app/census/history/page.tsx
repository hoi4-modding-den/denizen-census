import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Container,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { Suspense } from "react";
import { connection } from "next/server";
import { pool } from "../../db";
import {
  auth,
  getCensusIdentity,
} from "../../../auth";

export default function HistoryPage() {
  return (
    <Container maxWidth="md" sx={{ py: 5 }}>
      <Suspense
        fallback={
          <Typography color="text.secondary">
            Loading submissions...
          </Typography>
        }
      >
        <HistoryContent />
      </Suspense>
    </Container>
  );
}

async function HistoryContent() {
  await connection();

  const session = await auth();
  const identity = getCensusIdentity(session);

  if (!identity) {
    redirect("/");
  }

  const { rows } = await pool.query(
    `SELECT s.census_year,
            s.answers,
            s.submitted_at,
            f.closes_at
     FROM census_submissions s
     JOIN census_forms f USING (census_year)
     WHERE s.census_identity = $1
       AND s.status = 'submitted'
     ORDER BY s.census_year DESC`,
    [identity],
  );

  return (
    <Stack spacing={2}>
      <Typography variant="h3">
        My submissions
      </Typography>

      {rows.length === 0 && (
        <Typography color="text.secondary">
          No submitted census responses.
        </Typography>
      )}

      {rows.map((row: {
        census_year: number;
        submitted_at: string | Date;
      }) => (
        <Link
          key={row.census_year}
          href={`/census/results/${row.census_year}`}
          style={{
            color: "inherit",
            textDecoration: "none",
          }}
        >
          <Paper
            variant="outlined"
            sx={{
              p: 3,
              color: "inherit",
              textDecoration: "none",
            }}
          >
            <Typography variant="h5">
              {row.census_year} Census
            </Typography>

            <Typography color="text.secondary">
              Submitted{" "}
              {new Date(
                row.submitted_at,
              ).toLocaleDateString()}
            </Typography>
          </Paper>
        </Link>
      ))}
    </Stack>
  );
}