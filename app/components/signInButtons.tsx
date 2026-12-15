"use client";

import { signIn } from "next-auth/react";
import {
  Box,
  Button,
  Stack,
} from "@mui/material";
import { useThemeMode } from "@/app/theme/ThemeProvider";

const borderRadi = 6;

export default function ProviderSignInButtons({spacing = 1.5, borderRadius = borderRadi}: {spacing?: number; borderRadius?: number}) {
  const { mode } = useThemeMode();

  return (
    <Stack
      spacing={spacing ?? 1.5}
      aria-label="Sign in options"
      sx={{ width: "min(420px, 100%)" }}
    >
      <Button
        fullWidth
        size="large"
        startIcon={
          <Box
            component="img"
            src="/discordLogoLight.svg"
            alt=""
            aria-hidden="true"
            sx={{
              width: 118,
              height: 26,
              objectFit: "contain",
            }}
          />
        }
        sx={{
          minHeight: 52,
          bgcolor: "#5865F2",
          color: "#FFFFFF",
          border: "1px solid #5865F2",
          borderRadius: borderRadius,
          textTransform: "none",
          "&:hover": {
            bgcolor: "#4752C4",
            borderColor: "#4752C4",
          },
        }}
        onClick={() =>
          signIn("discord", {
            callbackUrl: "/census",
          })
        }
      >
        Continue with Discord
      </Button>

      <Button
        fullWidth
        size="large"
        startIcon={
          <Box
            component="img"
            src={
              mode === "dark"
                ? "/googleLogoDark.svg"
                : "/googleLogoLight.svg"
            }
            alt=""
            aria-hidden="true"
            sx={{
              width: 40,
              height: 40,
            }}
          />
        }
        sx={{
          minHeight: 52,
          bgcolor:
            mode === "dark"
              ? "#131314"
              : "#FFFFFF",
          color:
            mode === "dark"
              ? "#E3E3E3"
              : "#1F1F1F",
          border: "1px solid",
          borderColor:
            mode === "dark"
              ? "#8E918F"
              : "#747775",
          borderRadius: borderRadius,
          textTransform: "none",
          "&:hover": {
            bgcolor:
              mode === "dark"
                ? "#202124"
                : "#F8F9FA",
            borderColor:
              mode === "dark"
                ? "#B5B9B6"
                : "#505654",
          },
        }}
        onClick={() =>
          signIn("google", {
            callbackUrl: "/census",
          })
        }
      >
        Continue with Google
      </Button>
    </Stack>
  );
}