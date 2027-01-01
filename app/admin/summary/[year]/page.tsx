import {
    Box,
    Button,
    Container,
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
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

    const noDataDescription = sections.length === 0 && responses.length > 0 ?
        "Responses exist, but the snapshot for this year is unavailable."
        : sections.length === 0 && responses.length === 0 ?
            year < getCurrentYear() ?
                "No responses were collected for this year."
                : "The census for this year has not yet been conducted."
        : undefined;

    return (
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
                                                return (
                                                    <Paper key={question.id} variant="outlined" sx={{ p: 3 }}>
                                                        <Typography variant="h6" sx={{ mb: 2 }}>
                                                            {question.label}
                                                        </Typography>
                                                        {textResponses.length === 0 ? (
                                                            <Typography color="text.secondary">
                                                                No responses
                                                            </Typography>
                                                        ) : (
                                                            <Stack spacing={1}>
                                                                {textResponses.map((answer, index) => (
                                                                    <Typography key={`${question.id}-${index}`} variant="body1">
                                                                        {answerLabel(question, answer)}
                                                                    </Typography>
                                                                ))}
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
                                                                <TableRow>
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
    );
}
