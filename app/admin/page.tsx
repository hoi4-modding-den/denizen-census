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
import { isAdmin } from "./access";
import { loginAdmin, logoutAdmin } from "./actions";
import {
  getAdminResponses,
  getAdminSnapshots,
  getAdminYears,
  type AdminQuestion,
  type AdminSection,
} from "./data";
import countries from "@/app/components/censusQuestions/countries.json";
import { Suspense } from "react";

type SearchParams = {
    error?: string;
    year?: string;
    status?: string;
    search?: string;
    sort?: string;
    order?: string;
    page?: string;
}

const countryNames = new Map(
    Object.values(countries).flatMap((region) =>
        region.countries.map((country) => [country.code, country.label] as const),
    ),
);

function formatAnswer(question: AdminQuestion | undefined, answer: unknown) {
    if (answer === null || answer === undefined || answer === "") return "No answer";

    const values = Array.isArray(answer) ? answer : [answer];
    const labels = values.map((value) => {
        if (typeof value !== "string" && typeof value !== "number") {
            return JSON.stringify(value);
        }

        const text = String(value);
        if (question?.id === "country") return countryNames.get(text) ?? text;

        const option = question?.options?.find((candidate) => candidate.value === text);
        return option?.label ?? text;
    });

    return labels.join(", ");
}

function AnswerDetails({
    answers,
    sections,
}: {
    answers: Record<string, unknown>;
    sections: AdminSection[];
}) {
    const questions = sections.flatMap((section) =>
        section.questions
            .filter((question) => question.type !== "captcha")
            .map((question) => ({ section, question })),
    );

    const knownIds = new Set(questions.map(({ question }) => question.id));

    return (
        <details>
            <summary>View answers</summary>
            <Stack spacing={1} sx={{ py: 1, minWidth: 360 }}>
                {questions.map(({ section, question }) => (
                    <Stack key={question.id} spacing={0.25}>
                        <Typography variant="caption" color="text.secondary">
                            {section.sectionTitle}
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {question.label}
                        </Typography>
                        <Typography variant="body2">
                            {formatAnswer(question, answers[question.id])}
                        </Typography>
                    </Stack>
                ))}
                {Object.entries(answers).map(([id, answer]) =>
                    knownIds.has(id) || id === "captcha" ? null : (
                        <Stack key={id} spacing={0.25}>
                            <Typography variant="caption" color="text.secondary">
                                Unmapped answer
                            </Typography>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                {id}
                            </Typography>
                            <Typography variant="body2">
                                {formatAnswer(undefined, answer)}
                            </Typography>
                        </Stack>
                    ),
                )}
            </Stack>
        </details>
    );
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
                    <AnswerDetails
                      answers={row.answers}
                      sections={snapshots.get(row.census_year) ?? []}
                    />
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