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
import { alpha, useTheme } from "@mui/material/styles";
import CountryMap from "./CountryMap";
import type { QuestionSummary } from "./summarise";
import { categoryColorIndices } from "@/app/theme/categoryColors";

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
  const theme = useTheme();
  const colors = theme.palette.categoricalColors.all;
  const tooltipProps = {
    cursor: { fill: alpha(theme.palette.primary.main, 0.12) },
    contentStyle: {
      backgroundColor: theme.palette.background.paper,
      border: `1px solid ${theme.palette.divider}`,
    },
    labelStyle: {
      color: theme.palette.text.primary,
      fontWeight: 700,
    },
    itemStyle: {
      color: theme.palette.text.primary,
    },
  };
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
  const colorIndicesBySummary = new Map(
    summaries.map((summary) => [
      summary,
      categoryColorIndices(
        summary.points.map((point) => point.label),
        colors.length,
      ),
    ]),
  );
  const pointColor = (summary: QuestionSummary, index: number) =>
    summary.points[index]?.label === "No response"
      ? theme.palette.categoricalColors.grays[0]
      : colors[colorIndicesBySummary.get(summary)?.[index] ?? 0];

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
                                fill={pointColor(summary, index)}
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
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke={theme.palette.divider}
                          />
                          <XAxis
                            type="number"
                            allowDecimals={false}
                          />
                          <YAxis
                            type="category"
                            dataKey="label"
                            width={150}
                            tick={{
                              fontSize: 12,
                              fill: theme.palette.text.secondary,
                            }}
                          />
                          <Tooltip {...tooltipProps} />
                          <Bar
                            dataKey="value"
                          >
                            {summary.points.map((_, index) => (
                              <Cell
                                key={index}
                                fill={pointColor(summary, index)}
                              />
                            ))}
                          </Bar>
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