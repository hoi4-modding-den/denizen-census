import {
    Alert,
    Button,
    Container,
    MenuItem,
    Paper,
    Stack,
    Table,
    TableCell,
    TableHead,
    TableRow,
    TextField,
    Typography,
} from "@mui/material";
import { connection } from "next/server";
import { isAdmin } from "./access";
import { loginAdmin, logoutAdmin } from "./actions";
import {
  getAdminResponses,
  getAdminSnapshots,
  getAdminYears,
} from "./data";
import ResponseTable, { type AdminResponseRow } from "./ResponseTable";
import { Suspense } from "react";

import FirstPageIcon from "@mui/icons-material/FirstPage";
import LastPageIcon from "@mui/icons-material/LastPage";

type SearchParams = {
    error?: string;
    year?: string;
    status?: string;
    search?: string;
    sort?: string;
    order?: string;
    page?: string;
}


export default function AdminPage({
    searchParams,
}: { searchParams: Promise<SearchParams> }) {
    return (
        <Suspense
            fallback={
                <Container maxWidth="md" sx={{ py: 5 }}>
                    <Typography color="text.secondary">Loading...</Typography>
                </Container>
            }
        >
            <AdminContent searchParams={searchParams} />
        </Suspense>
    );
}

async function AdminContent({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await connection();

  const params = await searchParams;

  if (!(await isAdmin())) {
    return (
      <Container maxWidth="xs" sx={{ py: 8 }}>
        <Paper variant="outlined" sx={{ p: 3 }}>
          <form action={loginAdmin}>
            <Stack spacing={2}>
              <Typography component="h1" variant="h4">
                Census Admin
              </Typography>

              {params.error === "invalid" && (
                <Alert severity="error">
                  Incorrect password
                </Alert>
              )}

              <TextField
                name="password"
                label="Password"
                type="password"
                required
                fullWidth
              />

              <Button type="submit" variant="contained">
                Sign in
              </Button>
            </Stack>
          </form>
        </Paper>
      </Container>
    );
  }

  const year = params.year ? Number(params.year) : undefined;
  const status =
    params.status === "draft" || params.status === "submitted"
      ? params.status
      : undefined;

  const sort =
    params.sort === "submitted_at" ||
    params.sort === "updated_at" ||
    params.sort === "census_year"
      ? params.sort
      : "submitted_at";

  const page = Math.max(Number(params.page ?? 1) || 1, 1);
  const pageSize = 50;

  const data = await getAdminResponses({
    year,
    status,
    search: params.search,
    sort,
    order: params.order === "asc" ? "asc" : "desc",
    page,
    pageSize,
  });

  const exportQuery = new URLSearchParams();
  const [availableYears, snapshots] = await Promise.all([
    getAdminYears(),
    getAdminSnapshots([...new Set(data.rows.map((row) => row.census_year))]),
  ]);

  if (year) exportQuery.set("year", String(year));
  if (status) exportQuery.set("status", status);
  if (params.search) exportQuery.set("search", params.search);

  return (
    <Container maxWidth="lg" sx={{ py: 5 }}>
      <Stack spacing={3}>
        <Stack
          direction="row"
          sx={{ justifyContent: "space-between" }}
        >
          <Typography component="h1" variant="h3">
            Census Responses
          </Typography>

          <form action={logoutAdmin}>
            <Button type="submit" variant="outlined">
              Log out
            </Button>
          </form>
        </Stack>

        <Paper variant="outlined" sx={{ p: 2 }}>
          <form>
            <Stack
              direction={{ xs: "column", md: "row" }}
              spacing={2}
            >
              <TextField
                name="search"
                label="Search identity or answers"
                defaultValue={params.search ?? ""}
              />

              <TextField
                name="year"
                label="Year"
                select
                defaultValue={params.year ?? ""}
                sx={{ minWidth: 120 }}
              >
                <MenuItem value="">All years</MenuItem>
                {availableYears.map((y) => (
                    <MenuItem key={y} value={y}>
                        {y}
                    </MenuItem>
                ))}
              </TextField>

              <TextField
                name="status"
                label="Status"
                select
                defaultValue={params.status ?? ""}
                sx={{ minWidth: 160 }}
              >
                <MenuItem value="">All statuses</MenuItem>
                <MenuItem value="draft">Draft</MenuItem>
                <MenuItem value="submitted">Submitted</MenuItem>
              </TextField>

              <TextField
                name="sort"
                label="Sort"
                select
                defaultValue={sort}
                sx={{ minWidth: 180 }}
              >
                <MenuItem value="submitted_at">Submitted date</MenuItem>
                <MenuItem value="updated_at">Updated date</MenuItem>
                <MenuItem value="census_year">Census year</MenuItem>
              </TextField>

              <TextField
                name="order"
                label="Direction"
                select
                defaultValue={params.order ?? "desc"}
                sx={{ minWidth: 140 }}
              >
                <MenuItem value="desc">Descending</MenuItem>
                <MenuItem value="asc">Ascending</MenuItem>
              </TextField>

              <Button type="submit" variant="contained">
                Apply
              </Button>

              <Button
                href={`/admin/export?${exportQuery}`}
                variant="outlined"
              >
                Export CSV
              </Button>

              {year && (
                <Button
                  href={`/admin/summary/${year}`}
                  variant="outlined"
                >
                  View summary
                </Button>
              )}
            </Stack>
          </form>
        </Paper>

        <Typography color="text.secondary">
          {data.denominatorTotal
            ? `${data.total} ${data.total === 1 ? "response" : "responses"} / ${data.denominatorTotal} ${data.denominatorTotal === 1 ? "response" : "responses"}`
            : `${data.total} ${data.total === 1 ? "response" : "responses"}`}
        </Typography>

        <Paper variant="outlined" sx={{ overflowX: "auto" }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Census identity</TableCell>
                <TableCell>Year</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Submitted</TableCell>
                <TableCell>Answers</TableCell>
              </TableRow>
            </TableHead>

            <ResponseTable
              rows={data.rows as AdminResponseRow[]}
              snapshots={snapshots}
            />
          </Table>
        </Paper>

        <Stack direction="row" spacing={1}>
          {page > 1 && (
            <>
            <Button
                href={`/admin?page=1&${exportQuery}`}
                variant="outlined"
            >
              <FirstPageIcon fontSize="small" />
            </Button>

            <Button
              href={`/admin?page=${page - 1}&${exportQuery}`}
              variant="outlined"
            >
              Previous
            </Button>
            </>
          )}

          <Typography color="text.secondary" sx={{ alignSelf: "center" }}>
            Page {page} of {Math.ceil(data.total / pageSize)}
          </Typography>

          {page * pageSize < data.total && (
            <>
            <Button
              href={`/admin?page=${page + 1}&${exportQuery}`}
              variant="outlined"
            >
              Next
            </Button>

            <Button
                href={`/admin?page=${Math.ceil(data.total / pageSize)}&${exportQuery}`}
                variant="outlined"
            >
                <LastPageIcon fontSize="small" />
            </Button>
            </>
          )}
        </Stack>
      </Stack>
    </Container>
  );
}