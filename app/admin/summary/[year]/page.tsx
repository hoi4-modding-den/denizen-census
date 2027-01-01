import {
    Box,
    Button,
    Container,
    Collapse,
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from "@mui/material";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import countries from "@/app/components/censusQuestions/countries.json";
import { isAdmin } from "../../access";
import {
    getAdminSnapshot,
    getAdminSubmittedAnswers,
    type AdminQuestion,
} from "../../data";
import NoDataPage from "@/app/NoData";
import ThemeDistributionBar from "@/app/theme/ThemeDistributionBar";
import CensusTrends from "@/app/trends/CensusTrends";
import { buildCensusTrendData } from "@/app/trends/trendData";
import { countNoResponses } from "@/app/census/answerCounts";
import MarkdownContent from "@/app/components/MarkdownContent";
import ScrollableTable from "@/app/admin/summary/[year]/scrollableTable"

const MAX_VISIBLE_TEXT_RESPONSES = 8;
const TEXT_RESPONSE_ROW_HEIGHT_PX = 56;
const TEXT_RESPONSE_HEADER_HEIGHT_PX = 48;

const countryNames = new Map(
    Object.values(countries).flatMap((region) =>
        region.countries.map((country) => [country.code, country.label] as const),
    ),
);

function answerValues(answer: unknown) {
    return Array.isArray(answer) ? answer : [answer];
}

function answerLabel(question: AdminQuestion, value: unknown) {
    if (typeof value !== "string" && typeof value !== "number") {
        return JSON.stringify(value);
    }

    const text = String(value);
    if (question.id === "country") return countryNames.get(text) ?? text;

    return question.options?.find((option) => option.value === text)?.label ?? text;
}

function getCurrentYear() {
    const now = new Date();
    return now.getFullYear();
}

export default function AdminSummaryPage({
    params,
}: {
    params: Promise<{ year: string }>;
}) {
    return (
        <Suspense
            fallback={
                <Container maxWidth="lg" sx={{ py: 5 }}>
                    <Typography color="text.secondary">Loading summary...</Typography>
                </Container>
            }
        >
            <AdminSummaryContent params={params} />
        </Suspense>
    );
}

async function AdminSummaryContent({
    params,
}: {
    params: Promise<{ year: string }>;
}) {
    await connection();

    if (!(await isAdmin())) notFound();

    const { year: yearParam } = await params;
    const year = Number(yearParam);
    if (!/^\d+$/.test(yearParam) || !Number.isInteger(year)) notFound();

    const [sections, responses] = await Promise.all([
        getAdminSnapshot(year),
        getAdminSubmittedAnswers(year),
    ]);

    const trendData = buildCensusTrendData(
        sections.flatMap((s) => s.questions),
        responses,
        1,
    );

    const noDataDescription = sections.length === 0 && responses.length > 0 ?
        "Responses exist, but the snapshot for this year is unavailable."
        : sections.length === 0 && responses.length === 0 ?
            year < getCurrentYear() ?
                "No responses were collected for this year."
                : "The census for this year has not yet been conducted."
        : undefined;

    return (
        <>
            {responses.length > 0 && sections.length > 0 && (
                <CensusTrends
                    censusYear={year}
                    questions={trendData.questions}
                    trends={trendData.trends}
                />
            )}
            
            <Container maxWidth="lg" sx={{ py: 5 }}>
                <Stack spacing={4}>
                    <Stack
                        direction={{ xs: "column", sm: "row" }}
                        spacing={2}
                        sx={{ justifyContent: "space-between", alignItems: "center" }}
                    >
                        <Box>
                            <Typography component="h1" variant="h3">
                                {year} Census Summary
                            </Typography>
                            <Typography color="text.secondary">
                                {responses.length} submitted responses
                            </Typography>
                        </Box>
                        <Button href={`/admin?year=${year}`} variant="outlined">
                            View individual responses
                        </Button>
                    </Stack>

                    {responses.length === 0 || sections.length === 0 ? (
                        <NoDataPage year={year} backHref={`/admin?year=${year}`} backLabel="Go Back" description={noDataDescription} />
                    ) : (
                        <>
                            {sections.map((section) => (
                                <Box key={section.sectionId}>
                                    <Typography component="h2" variant="h4" sx={{ mb: 2 }}>
                                        {section.sectionTitle}
                                    </Typography>
                                    <Stack spacing={3}>
                                        {section.questions
                                            .filter((question) => question.type !== "captcha")
                                            .map((question) => {
                                                const textResponses = responses
                                                    .flatMap((response) =>
                                                        answerValues(response.answers[question.id]),
                                                    )
                                                    .filter((answer) =>
                                                        answer !== null &&
                                                        answer !== undefined &&
                                                        answer !== "",
                                                    );

                                                const isTextQuestion =
                                                    question.type === "inputField";

                                                if (isTextQuestion) {
                                                    const numberedTextAnswers = responses.flatMap((response, index) => {
                                                        const answer = response.answers[question.id];

                                                        return typeof answer === "string" && answer.trim()
                                                            ? [{ submissionNumber: index + 1, answer }]
                                                            : [];
                                                    });

                                                    return (
                                                        <Paper key={question.id} variant="outlined" sx={{ p: 3 }}>
                                                            <Typography variant="h6" sx={{ mb: 2 }}>
                                                                {question.label}
                                                            </Typography>
                                                            {numberedTextAnswers.length === 0 ? (
                                                                <Typography color="text.secondary">
                                                                    No responses
                                                                </Typography>
                                                            ) : (
                                                                <Stack spacing={1}>
                                                                    <ScrollableTable
                                                                        maxHeight={`${TEXT_RESPONSE_HEADER_HEIGHT_PX + MAX_VISIBLE_TEXT_RESPONSES * TEXT_RESPONSE_ROW_HEIGHT_PX}px`}
                                                                    >
                                                                        <Table size="small" stickyHeader>
                                                                            <TableHead>
                                                                                <TableRow>
                                                                                    <TableCell></TableCell>
                                                                                    <TableCell>Response</TableCell>
                                                                                </TableRow>
                                                                            </TableHead>
                                                                            <TableBody>
                                                                                {numberedTextAnswers.map(({ submissionNumber, answer }) => (
                                                                                    <TableRow key={submissionNumber}>
                                                                                        <TableCell
                                                                                            align="right"
                                                                                            sx={{
                                                                                                width: 48,
                                                                                                fontVariantNumeric: "tabular-nums",
                                                                                            }}
                                                                                        >
                                                                                            {submissionNumber}
                                                                                        </TableCell>
                                                                                        <TableCell>
                                                                                            <MarkdownContent text={answer} />
                                                                                        </TableCell>
                                                                                    </TableRow>
                                                                                ))}
                                                                            </TableBody>
                                                                        </Table>
                                                                    </ScrollableTable>
                                                                </Stack>
                                                            )}
                                                        </Paper>
                                                    );
                                                }

                                                const counts = new Map<string, number>();
                                                for (const answer of textResponses) {
                                                    const label = answerLabel(question, answer);
                                                    counts.set(label, (counts.get(label) ?? 0) + 1);
                                                }
                                                const noResponseCount = countNoResponses(responses, question.id);
                                                if (noResponseCount > 0) {
                                                    counts.set("No response", noResponseCount);
                                                }

                                                const points = [...counts.entries()].sort(
                                                    ([labelA, countA], [labelB, countB]) =>
                                                        countB - countA || labelA.localeCompare(labelB),
                                                );
                                                const maxCount = Math.max(...points.map(([, count]) => count), 1);
                                                const categoryLabels = points.map(([label]) => label);

                                                return (
                                                    <Paper key={question.id} variant="outlined" sx={{ p: 3 }}>
                                                        <Typography variant="h6" sx={{ mb: 2 }}>
                                                            {question.label}
                                                        </Typography>
                                                        {points.length === 0 ? (
                                                            <Typography color="text.secondary">
                                                                No responses
                                                            </Typography>
                                                        ) : (
                                                            <Table size="small">
                                                                <TableHead>
                                                                    <TableRow sx={{ bgcolor: "background.tableHeader" }}>
                                                                        <TableCell>Response</TableCell>
                                                                        <TableCell width="55%">Distribution</TableCell>
                                                                        <TableCell align="right">Count</TableCell>
                                                                    </TableRow>
                                                                </TableHead>
                                                                <TableBody>
                                                                    {points.map(([label, count], index) => (
                                                                        <TableRow key={label}>
                                                                            <TableCell>{label}</TableCell>
                                                                            <TableCell>
                                                                                <ThemeDistributionBar
                                                                                    count={count}
                                                                                    maxCount={maxCount}
                                                                                    categoryLabels={categoryLabels}
                                                                                    index={index}
                                                                                />
                                                                            </TableCell>
                                                                            <TableCell align="right">{count}</TableCell>
                                                                        </TableRow>
                                                                    ))}
                                                                </TableBody>
                                                            </Table>
                                                        )}
                                                    </Paper>
                                                );
                                            })}
                                    </Stack>
                                </Box>
                            ))}
                        </>
                    )}
                </Stack>
            </Container>
        </>
    );
}
