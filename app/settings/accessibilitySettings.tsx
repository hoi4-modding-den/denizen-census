"use client";

import {
  Divider,
  FormControlLabel,
  Stack,
  Switch,
  Typography,
} from "@mui/material";
import { useThemeMode } from "@/app/theme/ThemeProvider";

export default function AccessibilitySettings() {
  const { accessibility, setAccessibility } = useThemeMode();

  const toggle = (key: keyof typeof accessibility) => {
    setAccessibility((current) => ({
      ...current,
      [key]: !current[key],
    }));
  };

  return (
    <Stack spacing={2}>
      <Typography component="h2" variant="h5">
        Accessibility
      </Typography>

      <FormControlLabel
        control={
          <Switch
            checked={accessibility.largeText}
            onChange={() => toggle("largeText")}
          />
        }
        label="Large text"
      />

      <FormControlLabel
        control={
          <Switch
            checked={accessibility.highContrast}
            onChange={() => toggle("highContrast")}
          />
        }
        label="High contrast"
      />

      <FormControlLabel
        control={
          <Switch
            checked={accessibility.reduceMotion}
            onChange={() => toggle("reduceMotion")}
          />
        }
        label="Reduce motion"
      />

      <Typography variant="body2" color="text.secondary">
        Preferences are stored on this device.
      </Typography>

      <Divider />
    </Stack>
  );
}