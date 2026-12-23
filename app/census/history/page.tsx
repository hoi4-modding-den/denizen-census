import { redirect } from "next/navigation";
import {
  Box,
  Button,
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
import {
  deleteSubmission,
  modifySubmission,
} from "../actions";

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
    `SELECT
        s.census_year,
        s.answers,
        s.submitted_at,
        f.closes_at,
        COALESCE(f.closes_at > now(), false) AS editable,
        COALESCE(f.closes_at <= now(), false) AS results_published
     FROM census_submissions s
     LEFT JOIN census_forms f USING (census_year)
     WHERE s.census_identity = $1
       AND s.status = 'submitted'
     ORDER BY s.census_year DESC`,
    [identity],
  );

  return (
    <Stack spacing={3}>
      <Typography component="h1" variant="h3">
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
        closes_at: string | Date | null;
        editable: boolean;
        results_published: boolean;
      }) => (
        <Paper
          key={row.census_year}
          variant="outlined"
          sx={{ p: 3 }}
        >
          <Stack spacing={2}>
            <Box>
              <Typography variant="h5">
                {row.census_year} Census
              </Typography>

              <Typography color="text.secondary">
                Submitted{" "}
                {new Date(
                  row.submitted_at,
                ).toLocaleDateString()}
              </Typography>
            </Box>

            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1}
            >
              {row.results_published ? (
                <Button
                  component="a"
                  href={`/census/results/${row.census_year}`}
                  variant="outlined"
                >
                  View results
                </Button>
              ) : (
                <Typography color="text.secondary">
                  {row.closes_at && !row.editable
                    ? "Submission period closed"
                    : "Results not published yet"}
                </Typography>
              )}
            </Stack>

            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1}
            >
              {row.editable && (
                <>
                  <form
                    action={modifySubmission.bind(
                      null,
                      row.census_year,
                    )}
                  >
                    <Button
                      type="submit"
                      variant="contained"
                      fullWidth
                    >
                      Modify submission
                    </Button>
                  </form>

                  <form
                    action={deleteSubmission.bind(
                      null,
                      row.census_year,
                    )}
                  >
                    <Button
                      type="submit"
                      variant="outlined"
                      color="error"
                      fullWidth
                    >
                      Delete submission
                    </Button>
                  </form>
                </>
              )}
            </Stack>
          </Stack>
        </Paper>
      ))}
    </Stack>
  );
}