"use client";

import { Box } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { categoryColorIndices } from "./categoryColors";

export default function ThemeDistributionBar({
  count,
  maxCount,
  categoryLabels,
  index,
}: {
  count: number;
  maxCount: number;
  categoryLabels: string[];
  index: number;
}) {
  const theme = useTheme();
  const colors = theme.palette.categoricalColors.all;
  const colorIndex = categoryColorIndices(categoryLabels, colors.length)[index] ?? 0;

  return (
    <Box
      sx={{
        width: `${(count / maxCount) * 100}%`,
        minWidth: 4,
        height: 12,
        bgcolor: colors[colorIndex % colors.length],
        borderRadius: 1,
      }}
    />
  );
}