import {
    Alert,
    Button,
    Container,
    MenuItem,
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    TextField,
    Typography,
} from "@mui/material";
import { redirect } from "next/navigation";
import { isAdmin } from "./access";
import { loginAdmin, logoutAdmin } from "./actions";
import { getAdminResponses } from "./data";
import {Suspense} from "react";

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
                type="number"
                defaultValue={params.year ?? ""}
              />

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
            </Stack>
          </form>
        </Paper>

        <Typography color="text.secondary">
          {data.total} responses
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

            <TableBody>
              {data.rows.map((row) => (
                <TableRow key={`${row.census_year}:${row.census_identity}`}>
                  <TableCell sx={{ fontFamily: "monospace" }}>
                    {row.census_identity}
                  </TableCell>
                  <TableCell>{row.census_year}</TableCell>
                  <TableCell>{row.status}</TableCell>
                  <TableCell>
                    {row.submitted_at
                      ? new Date(row.submitted_at).toLocaleString()
                      : "Not submitted"}
                  </TableCell>
                  <TableCell sx={{ minWidth: 360 }}>
                    <details>
                      <summary>View answers</summary>
                      <pre style={{ whiteSpace: "pre-wrap" }}>
                        {JSON.stringify(row.answers, null, 2)}
                      </pre>
                    </details>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>

        <Stack direction="row" spacing={1}>
          {page > 1 && (
            <Button
              href={`/admin?page=${page - 1}&${exportQuery}`}
              variant="outlined"
            >
              Previous
            </Button>
          )}

          {page * pageSize < data.total && (
            <Button
              href={`/admin?page=${page + 1}&${exportQuery}`}
              variant="outlined"
            >
              Next
            </Button>
          )}
        </Stack>
      </Stack>
    </Container>
  );
}