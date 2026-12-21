"use client";

import { Fragment, useState } from "react";
import {
    Box,
    Button,
    Divider,
    TableBody,
    TableCell,
    TableRow,
    Typography,
} from "@mui/material";
import countries from "@/app/components/censusQuestions/countries.json";
import type { AdminQuestion, AdminSection } from "./data";

export type AdminResponseRow = {
    census_identity: string;
    census_year: number;
    answers: Record<string, unknown>;
    status: "submitted" | "draft";
    submitted_at: string | null;
    updated_at: string;
};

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

export default function ResponseTable({
    rows,
    snapshots,
}: {
    rows: AdminResponseRow[];
    snapshots: Map<number, AdminSection[]>;
}) {
    const [expandedIdentity, setExpandedIdentity] = useState<string | null>(null);

    return (
        <TableBody>
            {rows.map((row) => {
                const key = `${row.census_year}:${row.census_identity}`;
                const expanded = expandedIdentity === key;
                const sections = snapshots.get(row.census_year) ?? [];
                const questions = sections.flatMap((section) =>
                    section.questions
                        .filter((question) => question.type !== "captcha")
                        .map((question) => ({ section, question })),
                );
                const knownIds = new Set(questions.map(({ question }) => question.id));

                return (
                    <Fragment key={key}>
                        <TableRow>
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
                            <TableCell>
                                <Button
                                    size="small"
                                    variant="text"
                                    aria-expanded={expanded}
                                    onClick={() => setExpandedIdentity(expanded ? null : key)}
                                >
                                    {expanded ? "Hide answers" : "View answers"}
                                </Button>
                            </TableCell>
                        </TableRow>
                        {expanded && (
                            <TableRow>
                                <TableCell colSpan={5} sx={{ py: 3, bgcolor: "action.hover" }}>
                                    <Divider sx={{ mb: 2 }} />
                                    <Box
                                        sx={{
                                            display: "grid",
                                            gridTemplateColumns: {
                                                xs: "1fr",
                                                sm: "repeat(2, minmax(0, 1fr))",
                                                lg: "repeat(3, minmax(0, 1fr))",
                                            },
                                            columnGap: 0,
                                            rowGap: 3,
                                            "& > *": {
                                                px: { sm: 2, lg: 2 },
                                            },
                                            "& > *:not(:last-child)": {
                                                borderRight: {
                                                    sm: "1px solid",
                                                    lg: "1px solid",
                                                },
                                                borderColor: {
                                                    sm: "divider",
                                                    lg: "divider",
                                                },
                                            },
                                        }}
                                    >
                                        {questions.map(({ question }) => (
                                            <Box key={question.id}>
                                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                                    {question.label}
                                                </Typography>
                                                <Typography variant="body2">
                                                    {formatAnswer(question, row.answers[question.id])}
                                                </Typography>
                                            </Box>
                                        ))}
                                        {Object.entries(row.answers).map(([id, answer]) =>
                                            knownIds.has(id) || id === "captcha" ? null : (
                                                <Box key={id}>
                                                    <Typography variant="caption" color="text.secondary">
                                                        Unmapped answer
                                                    </Typography>
                                                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                                        {id}
                                                    </Typography>
                                                    <Typography variant="body2">
                                                        {formatAnswer(undefined, answer)}
                                                    </Typography>
                                                </Box>
                                            ),
                                        )}
                                    </Box>
                                </TableCell>
                            </TableRow>
                        )}
                    </Fragment>
                );
            })}
        </TableBody>
    );
}
