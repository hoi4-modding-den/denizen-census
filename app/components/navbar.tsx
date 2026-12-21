"use client";

import { useState, type MouseEvent } from "react";
import {
  AppBar,
  Box,
  Button,
  Drawer,
  IconButton,
  Menu,
  MenuItem,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";
import LoginIcon from "@mui/icons-material/Login";
import LogoutIcon from "@mui/icons-material/Logout";
import MenuIcon from "@mui/icons-material/Menu";
import Image from "next/image";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { useThemeMode } from "../theme/ThemeProvider";

type MenuName = "census" | "about" | "account";

export default function AppNavbar({
  authenticated,
}: {
  authenticated: boolean;
}) {
  const { mode, toggleTheme } = useThemeMode();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [openMenu, setOpenMenu] = useState<MenuName | null>(null);
  const nextMode = mode === "dark" ? "light" : "dark";

  const handleMenuOpen =
    (menu: MenuName) =>
    (event: MouseEvent<HTMLButtonElement>) => {
      setMenuAnchor(event.currentTarget);
      setOpenMenu(menu);
    };

  const handleMenuClose = () => {
    setMenuAnchor(null);
    setOpenMenu(null);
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
                  width: 44,
                  height: 44,
                  objectFit: "contain",
                }}
                priority
              />
            </Box>

            <Stack spacing={0} sx={{ minWidth: 0 }}>
              <Typography
                variant="overline"
                sx={{
                  color: "secondary.main",
                  lineHeight: 1.2,
                  textTransform: "none",
                }}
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
            sx={{
              display: { xs: "none", md: "flex" },
              alignItems: "center",
            }}
          >
            <Button
              onClick={handleMenuOpen("census")}
              sx={{ color: "text.secondary", borderRadius: 0 }}
            >
              Census
            </Button>

            <Button
              onClick={handleMenuOpen("about")}
              sx={{ color: "text.secondary", borderRadius: 0 }}
            >
              About
            </Button>

            {authenticated ? (
              <Button
                onClick={handleMenuOpen("account")}
                sx={{ color: "text.secondary", borderRadius: 0 }}
              >
                Account
              </Button>
            ) : (
              <IconButton
                component={Link}
                href="/api/auth/signin"
                aria-label="Sign in"
                title="Sign in"
                color="inherit"
              >
                <LoginIcon />
              </IconButton>
            )}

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
              title={`Switch to ${nextMode} mode`}
              color="inherit"
            >
              {mode === "dark" ? <LightModeIcon /> : <DarkModeIcon />}
            </IconButton>

            <IconButton
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
              title="Open navigation"
              color="inherit"
            >
              <MenuIcon />
            </IconButton>
          </Stack>
        </Toolbar>
      </AppBar>

      <Menu
        anchorEl={menuAnchor}
        open={openMenu === "census"}
        onClose={handleMenuClose}
      >
        <MenuItem component={Link} href="/census" onClick={handleMenuClose}>
          Start/Continue census
        </MenuItem>
        <MenuItem
          component={Link}
          href="/census/history"
          onClick={handleMenuClose}
        >
          My submissions
        </MenuItem>
      </Menu>

      <Menu
        anchorEl={menuAnchor}
        open={openMenu === "about"}
        onClose={handleMenuClose}
      >
        <MenuItem component={Link} href="/about" onClick={handleMenuClose}>
          About page
        </MenuItem>
        <MenuItem component={Link} href="/privacy" onClick={handleMenuClose}>
          Privacy Policy
        </MenuItem>
        <MenuItem
          component={Link}
          href="/census/results"
          onClick={handleMenuClose}
        >
          Published Results
        </MenuItem>
      </Menu>

      {authenticated && (
        <Menu
          anchorEl={menuAnchor}
          open={openMenu === "account"}
          onClose={handleMenuClose}
        >
          <MenuItem component={Link} href="/settings" onClick={handleMenuClose}>
            Settings
          </MenuItem>
          <MenuItem
            onClick={() => {
              handleMenuClose();
              signOut({ callbackUrl: "/" });
            }}
          >
            <LogoutIcon sx={{ mr: 1 }} />
            Log out
          </MenuItem>
        </Menu>
      )}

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
          <Typography
            variant="overline"
            sx={{ color: "secondary.main", px: 1 }}
          >
            Navigation
          </Typography>

          <Typography variant="overline" sx={{ px: 1, mt: 1 }}>
            Census
          </Typography>
          <MenuItem
            component={Link}
            href="/census"
            onClick={() => setMobileMenuOpen(false)}
          >
            Start/Continue census
          </MenuItem>
          <MenuItem
            component={Link}
            href="/census/history"
            onClick={() => setMobileMenuOpen(false)}
          >
            My submissions
          </MenuItem>

          <Typography variant="overline" sx={{ px: 1, mt: 2 }}>
            About
          </Typography>
          <MenuItem
            component={Link}
            href="/about"
            onClick={() => setMobileMenuOpen(false)}
          >
            About page
          </MenuItem>
          <MenuItem
            component={Link}
            href="/privacy"
            onClick={() => setMobileMenuOpen(false)}
          >
            Privacy Policy
          </MenuItem>
          <MenuItem
            component={Link}
            href="/census/results"
            onClick={() => setMobileMenuOpen(false)}
          >
            Published Results
          </MenuItem>

          {authenticated ? (
            <>
              <Typography variant="overline" sx={{ px: 1, mt: 2 }}>
                Account
              </Typography>
              <MenuItem
                component={Link}
                href="/settings"
                onClick={() => setMobileMenuOpen(false)}
              >
                Settings
              </MenuItem>
              <MenuItem
                onClick={() => {
                  setMobileMenuOpen(false);
                  signOut({ callbackUrl: "/" });
                }}
              >
                <LogoutIcon sx={{ mr: 1 }} />
                Log out
              </MenuItem>
            </>
          ) : (
            <MenuItem
              component={Link}
              href="/api/auth/signin"
              onClick={() => setMobileMenuOpen(false)}
            >
              <LoginIcon sx={{ mr: 1 }} />
              Sign in
            </MenuItem>
          )}
        </Stack>
      </Drawer>
    </>
  );
}