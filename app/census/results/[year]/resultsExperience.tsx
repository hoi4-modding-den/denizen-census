"use client";

import {
  Box,
  Button,
  Container,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import CountryMap from "./CountryMap";
import type { QuestionSummary } from "./summarise";

const COLORS = [
  "#78836a",
  "#b36a43",
  "#6f7d91",
  "#b29a68",
  "#718b7a",
  "#9c6b67",
];

const tooltipProps = {
  cursor: { fill: "rgba(120, 131, 106, 0.12)" },
  contentStyle: {
    backgroundColor: "#fffaf0",
    border: "1px solid #4b4d43",
  },
  labelStyle: {
    color: "#24251f",
    fontWeight: 700,
  },
  itemStyle: {
    color: "#24251f",
  },
};

export default function ResultsExperience({
  censusYear,
  respondentCount,
  summaries,
  countryCounts,
}: {
  censusYear: number;
  respondentCount: number;
  summaries: QuestionSummary[];
  countryCounts: Array<{ code: string; count: number }>;
}) {
  const countrySectionId =
    censusYear >= 2024
      ? `archive-${censusYear}`
      : "demographics";

  const sections = [
    ...new Map(
      summaries.map((summary) => [
        summary.sectionId,
        {
          id: summary.sectionId,
          title: summary.sectionTitle,
          summaries: summaries.filter(
            (candidate) =>
              candidate.sectionId === summary.sectionId,
          ),
        },
      ]),
    ).values(),
  ];

  return (
    <Container maxWidth="lg" sx={{ py: 5 }}>
      <Stack spacing={4}>
        <Box>
          <Typography variant="h3">
            {censusYear} Census Results
          </Typography>
          <Typography color="text.secondary">
            {respondentCount} submitted responses
          </Typography>
        </Box>

        <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }}>
          {sections.map((section) => (
            <Button
              key={section.id}
              component="a"
              href={`#${section.id}`}
              variant="text"
            >
              {section.title}
            </Button>
          ))}
        </Stack>

        {sections.map((section) => (
          <Box key={section.id} id={section.id}>
            <Typography variant="h3" sx={{ mt: 2, mb: 2 }}>
              {section.title}
            </Typography>

            {section.id === countrySectionId &&
              countryCounts.length > 0 && (
                <Box sx={{ mb: 3 }}>
                  <CountryMap countryCounts={countryCounts} />
                </Box>
              )}

            <Stack spacing={3}>
              {section.summaries.map((summary) => (
                <Paper
                  key={summary.id}
                  variant="outlined"
                  sx={{ p: 3 }}
                >
                  <Typography variant="h5" sx={{ mb: 2 }}>
                    {summary.label}
                  </Typography>

                  <Box sx={{ width: "100%", height: 360 }}>
                    {summary.chart === "pie" ? (
                      <ResponsiveContainer>
                        <PieChart>
                          <Pie
                            data={summary.points}
                            dataKey="value"
                            nameKey="label"
                            cx="50%"
                            cy="50%"
                            outerRadius={120}
                            label={({ name, percent }) =>
                              `${name}: ${Math.round(
                                (percent ?? 0) * 100,
                              )}%`
                            }
                          >
                            {summary.points.map((_, index) => (
                              <Cell
                                key={index}
                                fill={COLORS[index % COLORS.length]}
                              />
                            ))}
                          </Pie>
                          <Tooltip {...tooltipProps} />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <ResponsiveContainer>
                        <BarChart
                          data={summary.points}
                          layout="vertical"
                          margin={{ left: 32, right: 24 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis
                            type="number"
                            allowDecimals={false}
                          />
                          <YAxis
                            type="category"
                            dataKey="label"
                            width={150}
                            tick={{ fontSize: 12 }}
                          />
                          <Tooltip {...tooltipProps} />
                          <Bar
                            dataKey="value"
                            fill="#78836a"
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </Box>
                </Paper>
              ))}
            </Stack>
          </Box>
        ))}
      </Stack>
    </Container>
  );
}