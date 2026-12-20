"use client";

import { useState } from "react";
import {
  AppBar,
  Box,
  Button,
  Drawer,
  IconButton,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";
import MenuIcon from "@mui/icons-material/Menu";
import LoginIcon from "@mui/icons-material/Login";
import LogoutIcon from "@mui/icons-material/Logout";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useThemeMode } from "../theme/ThemeProvider";
import { signOut } from "next-auth/react";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Census", href: "/census" },
  { label: "Results", href: "/census/results" },
  { label: "About", href: "/about" },
];

const userAuthEnabled = process.env.NEXT_PUBLIC_FEATURE_USER_AUTH === "true";

export default function AppNavbar({authenticated, }: { authenticated: boolean; }) {
  const pathname = usePathname();
  const { mode, toggleTheme } = useThemeMode();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const nextMode = mode === "dark" ? "light" : "dark";

  const visibleNavLinks = authenticated ?
    [...navLinks, {label: "My Submissions", href: "/census/history"}, { label: "Settings", href: "/settings" }] :
    navLinks;

  const isActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }

    if (href === "/census") {
      return pathname === "/census";
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      <AppBar
        component="header"
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: "background.paper",
          color: "text.primary",
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Toolbar
          sx={{
            width: "100%",
            maxWidth: 1200,
            minHeight: 76,
            mx: "auto",
            px: { xs: 2, sm: 3 },
            gap: 2,
          }}
        >
          <Box
            component={Link}
            href="/"
            aria-label="Den Census home"
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              color: "inherit",
              textDecoration: "none",
              minWidth: 0,
            }}
          >
            <Box
              sx={{
                width: 44,
                height: 44,
                flex: "0 0 auto",
                display: "grid",
                placeItems: "center",
                borderRadius: 1,
              }}
            >
              <Image
                src="/Den Logo.png"
                alt="The Den logo"
                width={44}
                height={44}
                style={{
                  width: "44px",
                  height: "44px",
                  objectFit: "contain",
                }}
                priority
              />
            </Box>
            <Stack spacing={0} sx={{ minWidth: 0 }}>
              <Typography
                variant="overline"
                sx={{ color: "secondary.main", lineHeight: 1.2, textTransform: "none" }}
              >
                HOI4 Modding Den
              </Typography>
              <Typography variant="h6" noWrap>
                Community Census
              </Typography>
            </Stack>
          </Box>

          <Box sx={{ flex: 1 }} />

          <Stack
            direction="row"
            spacing={1}
            sx={{ display: { xs: "none", md: "flex" }, alignItems: "center" }}
          >
            {visibleNavLinks.map((item) => (
              <Button
                key={item.href}
                component={Link}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                sx={{
                  color: isActive(item.href) ? "primary.main" : "text.secondary",
                  borderBottom: "2px solid",
                  borderColor: isActive(item.href) ? "secondary.main" : "transparent",
                  borderRadius: 0,
                  px: 1.5,
                }}
              >
                {item.label}
              </Button>
            ))}
            {authenticated ? (
              <IconButton
                onClick={() => signOut({ callbackUrl: "/" })}
                aria-label="Sign out"
                title="Sign out"
              >
                <LogoutIcon />
              </IconButton>
            ) : userAuthEnabled ? (
              <IconButton
                component={Link}
                href="/api/auth/signin"
                aria-label="Sign in"
                title="Sign in"
                color="inherit"
              >
                <LoginIcon />
              </IconButton>
            ) : null}
            <IconButton
              onClick={toggleTheme}
              aria-label={`Switch to ${nextMode} mode`}
              title={`Switch to ${nextMode} mode`}
              color="inherit"
            >
              {mode === "dark" ? <LightModeIcon /> : <DarkModeIcon />}
            </IconButton>
          </Stack>

          <Stack
            direction="row"
            spacing={0.5}
            sx={{ display: { xs: "flex", md: "none" } }}
          >
            <IconButton
              onClick={toggleTheme}
              aria-label={`Switch to ${nextMode} mode`}
              color="inherit"
            >
              {mode === "dark" ? <LightModeIcon /> : <DarkModeIcon />}
            </IconButton>
            <IconButton
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
              color="inherit"
            >
              <MenuIcon />
            </IconButton>
          </Stack>
        </Toolbar>
      </AppBar>

      <Drawer
        anchor="right"
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        sx={{
          "& .MuiDrawer-paper": {
            width: { xs: 280, sm: 320 },
            bgcolor: "background.paper",
            color: "text.primary",
          },
        }}
      >
        <Stack spacing={1} sx={{ p: 2 }}>
          <Typography variant="overline" sx={{ color: "secondary.main", px: 1 }}>
            NAVIGATION
          </Typography>
          {visibleNavLinks.map((item) => (
            <Button
              key={item.href}
              component={Link}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              aria-current={isActive(item.href) ? "page" : undefined}
              sx={{
                justifyContent: "flex-start",
                color: isActive(item.href) ? "primary.main" : "text.primary",
              }}
            >
              {item.label}
            </Button>
          ))}
          {authenticated ? (
              <IconButton
                onClick={() => signOut({ callbackUrl: "/" })}
                aria-label="Sign out"
                title="Sign out"
              >
                <LogoutIcon />
              </IconButton>
            ) : userAuthEnabled ? (
              <IconButton
                component={Link}
                href="/api/auth/signin"
                aria-label="Sign in"
                title="Sign in"
                color="inherit"
              >
                <LoginIcon />
              </IconButton>
            ) : null}
        </Stack>
      </Drawer>
    </>
  );
}