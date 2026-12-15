"use client";

import { DarkMode, LightMode } from "@mui/icons-material";
import { IconButton } from "@mui/material";
import { useThemeMode } from "./ThemeProvider";

export default function ThemeModeToggle() {
  const { mode, toggleTheme } = useThemeMode();
  const nextMode = mode === "dark" ? "light" : "dark";

  return (
    <IconButton
      aria-label={`Switch to ${nextMode} mode`}
      title={`Switch to ${nextMode} mode`}
      color="inherit"
      onClick={toggleTheme}
    >
      {mode === "dark" ? <LightMode /> : <DarkMode />}
    </IconButton>
  );
}