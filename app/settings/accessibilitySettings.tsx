"use client";

import {
  Divider,
  FormControlLabel,
  Stack,
  Switch,
  Snackbar,
  Typography,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";
import { useThemeMode } from "@/app/theme/ThemeProvider";
import { useState, type ChangeEvent } from "react";

export default function AccessibilitySettings() {
  const { accessibility, setAccessibility } = useThemeMode();
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  const toggle = (key: keyof typeof accessibility, enabled: boolean, label: string,) => {
    setAccessibility((current) => ({
      ...current,
      [key]: enabled,
    }));
    setSnackbarMessage(`${label} ${enabled ? "enabled" : "disabled"}`,);
    setSnackbarOpen(true);
  };

  return (
    <>
      <Stack spacing={2}>
        <Typography component="h2" variant="h5">
          Accessibility
        </Typography>

        <FormControlLabel
          control={
            <Switch
              checked={accessibility.largeText}
              onChange={(event: ChangeEvent<HTMLInputElement>) => toggle("largeText", event.target.checked, "Large text")}
            />
          }
          label="Large text"
        />

        <FormControlLabel
          control={
            <Switch
              checked={accessibility.highContrast}
              onChange={(event: ChangeEvent<HTMLInputElement>) => toggle("highContrast", event.target.checked, "High contrast")}
            />
          }
          label="High contrast"
        />

        <FormControlLabel
          control={
            <Switch
              checked={accessibility.reduceMotion}
              onChange={(event: ChangeEvent<HTMLInputElement>) => toggle("reduceMotion", event.target.checked, "Reduced motion")}
            />
          }
          label="Reduce motion"
        />

        <Stack spacing={1}>
          <Typography component="h3" variant="h6">
            Chart color palette
          </Typography>
          <ToggleButtonGroup
            exclusive
            value={accessibility.paletteRange}
            aria-label="Chart color palette"
            onChange={(_, paletteRange: "simplified" | "full" | null) => {
              if (!paletteRange) return;
              setAccessibility((current) => ({ ...current, paletteRange }));
              setSnackbarMessage(
                `${paletteRange === "simplified" ? "Simplified" : "Full range"} palette selected`,
              );
              setSnackbarOpen(true);
            }}
          >
            <ToggleButton value="simplified">Simplified (6)</ToggleButton>
            <ToggleButton value="full">Full range (12)</ToggleButton>
          </ToggleButtonGroup>
        </Stack>

        <Typography variant="body2" color="text.secondary">
          Preferences are stored on this device.
        </Typography>

        <Divider />
      </Stack>
      <Snackbar
        anchorOrigin={{ vertical: "bottom", horizontal: "left"}}
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={() => setSnackbarOpen(false)}
        message={snackbarMessage}
      />
    </>
  );
}