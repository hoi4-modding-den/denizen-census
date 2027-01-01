"use client";

import { useState } from "react";
import { 
    Accordion,
        AccordionDetails,
        AccordionSummary,
    Box, 
    Checkbox,
    Container, 
    Divider,
    FormControlLabel, 
    Stack, 
    ToggleButtonGroup,
        ToggleButton,
    Typography,
    useTheme
} from "@mui/material";
import {
    CartesianGrid,
    ComposedChart,
        Area, 
        Line,
    ResponsiveContainer,
    Tooltip,
    XAxis, 
    YAxis,
} from "recharts";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";

type TrendQuestion = {
    id: string;
    label: string;
    categories: Array<{ id: string; label: string }>;
}

type TrendPoint = {
    bucket: string;
    submissions: number | null;
    [seriesId: string]: string | number | null;
}

const MAX_ENABLED_CAT = 4;
const seriesId = (questionId: string, categoryId: string) => `${questionId}::${categoryId}`;

export default function CensusTrends({
    censusYear,
    questions,
    trends,
}: {
    censusYear: string;
    questions: TrendQuestion[];
    trends: TrendPoint[];
}) {
    const theme = useTheme();
    const palette = theme.palette.categoricalColors.all;
    const entries = questions.flatMap((q) => q.categories.map((c) => ({
        id: seriesId(q.id, c.id),
        q,
        c,
    })),);

    const [enabled, setEnabled] = useState<string[]>([]);
    const [chartType, setChartType] = useState<"area" | "line">("area");
    const [customColors, setCustomColors] = useState<Record<string, string>>({});

    function toggleEntry(id: string) {
        setEnabled((cur) =>
            cur.includes(id)
                ? cur.filter((x) => x !== id)
                : cur.length < MAX_ENABLED_CAT
                    ? [...cur, id]
                    : cur,
        );
    }

    const latest = trends.at(-1);
    const prev = trends.at(-2);

    const change = latest && prev &&
        typeof latest.submissions === "number" &&
        typeof prev.submissions === "number"
        ? latest.submissions - prev.submissions
        : null;

    const prctChange = 
        change !== null
        && prev
        && typeof prev.submissions === "number"
        && prev.submissions > 0
            ? (change / prev.submissions) * 100
            : null;
    
    const areaSize = (id: string) =>
        trends.reduce((s, p) => {
            const v = p[id];
            return s + (typeof v === "number" ? v : 0);
        }, 0);
    
    const orderedEnable = [...enabled].sort((a, b) => areaSize(b) - areaSize(a) || a.localeCompare(b),);

    const tooltipFormatter = ({active, payload, }: {active?: boolean; payload?: ReadonlyArray<{ payload?: unknown; }>; }) => {
        if (!active || !payload?.length) return null;

        const point = payload[0].payload as TrendPoint | undefined;
        if (!point) return null;

        const date = new Intl.DateTimeFormat(undefined, {
            dateStyle: "short",
        }).format(new Date(`${point.bucket}T12:00:00`));

        const pointIndex = trends.findIndex((t) => t.bucket === point.bucket);

        let changeLabel: string | null = null;
        const submissions = point.submissions;
        const prevSubmissions = pointIndex > 0 ? trends[pointIndex - 1].submissions : null;

        if (
            typeof submissions === "number" &&
            typeof prevSubmissions === "number" &&
            prevSubmissions !== 0
        ) {
            const change = ((submissions - prevSubmissions) / prevSubmissions) * 100;

            const formattedChange = new Intl.NumberFormat(undefined, {
                maximumFractionDigits: 1,
                signDisplay: "exceptZero",
            }).format(change);

            changeLabel = `${formattedChange}%`;
        }

        return (
            <Box
                sx={{
                    minWidth: 220,
                    px: 1.5,
                    py: 1,
                    border: `1px solid ${theme.palette.divider}`,
                    borderRadius: 1,
                    bgcolor: theme.palette.background.paper,
                    color: theme.palette.text.primary,
                    boxShadow: theme.shadows[3],
                }}
            >
                <Typography variant="body2">
                    <strong>{date}</strong>
                    {" "}
                    {typeof submissions === "number" ? new Intl.NumberFormat().format(submissions) : "No data"}
                    {changeLabel && ` (${changeLabel})`}
                </Typography>

                <Divider sx={{ my: 1 }} />

                {questions.map((q) => {
                    const toggledCategories = q.categories.filter((c) =>
                        enabled.includes(seriesId(q.id, c.id)),
                    );

                    if (toggledCategories.length === 0) return null;

                    return (
                        <Box key={q.id} sx={{ mb: 1 }}>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                {q.label}
                            </Typography>

                            {toggledCategories.map((c) => {
                                const id = seriesId(q.id, c.id);
                                const value = point[id];
                                const entry = entries.find((i) => i.id === id);
                                const index = entry ? entries.indexOf(entry) : 0;
                                const colour = customColors[id] ?? palette[index % palette.length];

                                return (
                                    <Stack
                                        key={id}
                                        direction="row"
                                        sx={{ alignItems: "center", pl: 1.5 }}
                                    >
                                        <Box
                                            component="span"
                                            aria-hidden
                                            sx={{
                                                width: 8,
                                                height: 8,
                                                flexShrink: 0,
                                                borderRadius: "50%",
                                                bgcolor: colour,
                                                border: `1px solid ${theme.palette.divider}`,
                                            }}
                                        />
                                        <Typography
                                            key={id}
                                            variant="body2"
                                            sx={{ pl: 1.5 }}
                                        >
                                            {c.label} - {" "}
                                            {typeof value === "number" ? new Intl.NumberFormat().format(value) : "No data"}
                                        </Typography>
                                    </Stack>
                                );
                            })}
                        </Box>
                    );
                })}
            </Box>
        )
    }

    return (
        <Container maxWidth="lg" sx={{ py: 5 }}>
            <Accordion disableGutters>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Typography variant="h5" component="h2">By Week Trends</Typography>
                </AccordionSummary>
                <AccordionDetails>
                    <Stack spacing={3}>
                        <Box>
                            {questions.map((q) => (
                                <Accordion key={q.id} disableGutters>
                                    <AccordionSummary>
                                        <Typography variant="h6">{q.label}</Typography>
                                    </AccordionSummary>
                                    <AccordionDetails>
                                        <Box
                                            sx={{
                                                display: "grid",
                                                gridTemplateColumns: {
                                                    xs: "1fr",
                                                    sm: "repeat(2, minmax(0, 1fr))",
                                                    md: "repeat(3, minmax(0, 1fr))",
                                                },
                                                gap: 1,
                                            }}
                                        >
                                            {q.categories.map((c, i) => {
                                                const id = seriesId(q.id, c.id);
                                                const checked = enabled.includes(id);
                                                const colour = customColors[id] ?? palette[i % palette.length];

                                                return (
                                                    <Stack
                                                        key={id}
                                                        direction="row"
                                                        sx={{ alignItems: "center", justifyContent: "center" }}
                                                    >
                                                        <FormControlLabel
                                                            sx={{ m: 0}}
                                                            control={
                                                                <Checkbox
                                                                    checked={checked}
                                                                    disabled={
                                                                        !checked &&
                                                                        enabled.length >= MAX_ENABLED_CAT
                                                                    }
                                                                    onChange={() => toggleEntry(id)}
                                                                />
                                                                }
                                                            label={c.label}
                                                        />
                                                        {checked && (
                                                            <input
                                                                type="color"
                                                                aria-label={`Color for ${q.label}: ${c.label}`}
                                                                value={colour}
                                                                onChange={(e) =>
                                                                    setCustomColors((cur) => ({
                                                                        ...cur,
                                                                        [id]: e.target.value,
                                                                    }))
                                                                }
                                                            />
                                                        )}
                                                    </Stack>
                                                );
                                            })}
                                        </Box>
                                    </AccordionDetails>
                                </Accordion>
                            ))}
                        </Box>

                        <Box sx={{ width: "100%", height: 400 }}>
                            <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
                                <ToggleButtonGroup
                                    value={chartType}
                                    exclusive
                                    onChange={(_, value) => {
                                        if (value) setChartType(value);
                                    }}
                                    size="small"
                                    aria-label="Trend Chart Type"
                                >
                                    <ToggleButton value="area" disabled={chartType === "area" || enabled.length === 0}>Area</ToggleButton>
                                    <ToggleButton value="line" disabled={chartType === "line" || enabled.length === 0}>Line</ToggleButton>
                                </ToggleButtonGroup>
                            </Stack>
                            <ResponsiveContainer>
                                <ComposedChart data={trends}>
                                    <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
                                    <XAxis
                                        dataKey="bucket"
                                        tick={{ fill: theme.palette.text.secondary }}
                                    />
                                    <YAxis
                                        allowDecimals={false}
                                        tick={{ fill: theme.palette.text.secondary }}
                                    />
                                    <Tooltip
                                        cursor={{ fill: theme.palette.action.hover }}
                                        content={tooltipFormatter}
                                    />
                                    {orderedEnable.map((id) => {
                                        const entry = entries.find((e) => e.id === id);
                                        if (!entry) return null;

                                        const index = entries.indexOf(entry);
                                        const colour = customColors[id] ?? palette[index % palette.length];

                                        return chartType === "area" ? (
                                            <Area
                                                key={id}
                                                type="monotone"
                                                dataKey={id}
                                                name={`${entry.q.label}: ${entry.c.label}`}
                                                fill={colour}
                                                stroke={colour}
                                                fillOpacity={0.75}
                                                strokeWidth={2}
                                                connectNulls={false}
                                                isAnimationActive={false}
                                            />
                                        ): (
                                            <Line
                                            key={id}
                                            type="monotone"
                                            dataKey={id}
                                            name={`${entry.q.label}: ${entry.c.label}`}
                                            stroke={colour}
                                            strokeWidth={2}
                                            isAnimationActive={false}
                                            dot={false}
                                        />);
                                    })}

                                    <Line
                                        type="monotone"
                                        dataKey="submissions"
                                        name="Num. of Submissions"
                                        stroke={theme.palette.primary.main}
                                        strokeWidth={3}
                                        isAnimationActive={false}
                                        dot={false}
                                    />
                                </ComposedChart>
                            </ResponsiveContainer>
                        </Box>
                    </Stack>
                </AccordionDetails>
            </Accordion>
        </Container>
    )
}