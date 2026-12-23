"use client";

import { useState, type MouseEvent } from "react";
import {
  AppBar,
  Box,
  Button,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";
import { keyframes } from "@mui/material/styles";

// Icons
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";
import LoginIcon from "@mui/icons-material/Login";
import LogoutIcon from "@mui/icons-material/Logout";
import MenuIcon from "@mui/icons-material/Menu";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";

// Components
import Image from "next/image";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { useThemeMode } from "../theme/ThemeProvider";

type MenuName = "census" | "about" | "account";

const reveal = keyframes`
  from { clip-path: circle(0% at 50% 100%); }
  to { clip-path: circle(150% at 50% 100%); }
`;

const conceal = keyframes`
  from { clip-path: circle(150% at 50% 100%); }
  to { clip-path: circle(0% at 50% 100%); }
`;

const menuReveal = keyframes`
  from {
    opacity: 0;
    transform: translateY(-8px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
`;

const menuConceal = keyframes`
  from {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
  to {
    opacity: 0;
    transform: translateY(-8px) scale(0.98);
  }
`;

export default function AppNavbar({
    authenticated,
    localMode = false,
}: {
    authenticated: boolean;
    localMode?: boolean;
}) {
    const { mode, toggleTheme } = useThemeMode();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
    const [openMenu, setOpenMenu] = useState<MenuName | null>(null);
    const nextMode = mode === "dark" ? "light" : "dark";
    const [themeAnimating, setThemeAnimating] = useState(false);

    const handleThemeToggle = () => {
        setThemeAnimating(true);
        toggleTheme();

        window.setTimeout(() => {
            setThemeAnimating(false);
        }, 500);
    };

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
                            <ArrowDropDownIcon />
                        </Button>

                        <Button
                            onClick={handleMenuOpen("about")}
                            sx={{ color: "text.secondary", borderRadius: 0 }}
                        >
                            About
                            <ArrowDropDownIcon />
                        </Button>

                        {authenticated ? (
                            <Button
                                onClick={handleMenuOpen("account")}
                                sx={{ color: "text.secondary", borderRadius: 0 }}
                            >
                                Account
                                <ArrowDropDownIcon />
                            </Button>
                        ) : localMode ? null : (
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
                            onClick={handleThemeToggle}
                            aria-label={`Switch to ${nextMode} mode`}
                            title={`Switch to ${nextMode} mode`}
                            color="inherit"
                            sx={{
                                position: "relative",
                                width: 40,
                                height: 40,

                               "& .theme-preview": {
                                    opacity: 0,
                                    zIndex: 1,
                                    transform: "translate(3px, -3px) scale(0.68)",
                                    transformOrigin: "top right",
                                    transition: "opacity 220ms ease-out, transform 220ms ease-out",
                                },

                                "&:hover .theme-preview": {
                                    opacity: 1,
                                    zIndex: 3,
                                },

                                "&:hover .theme-current": {
                                    clipPath: "polygon(0 0, 0 100%, 100% 100%)",
                                },

                                "&:not(:hover) .theme-current": {
                                    clipPath: "none",
                                },

                                "@media (prefers-reduced-motion: reduce)": {
                                    "& *": {
                                        animation: "none",
                                        transition: "none",
                                    },
                                },
                            }}
                            className = {themeAnimating ? "theme-animating" : undefined}
                        >
                            <Box
                                sx={{
                                    position: "relative",
                                    width: 24,
                                    height: 24,
                                }}
                            >
                                <LightModeIcon
                                    key={`light-${mode}`}
                                    className={mode === "light" ? "theme-current" : "theme-preview"}
                                    sx={{
                                        position: "absolute",
                                        inset: 0,
                                        m: "auto",
                                        zIndex: mode === "dark" ? 1 : 2,
                                        opacity: mode === "dark" ? 0 : 1,
                                        animation:
                                            mode === "light" && themeAnimating
                                                ? `${reveal} 500ms ease-in-out forwards`
                                                : "none",
                                        pointerEvents: "none",
                                    }}
                                />

                                <DarkModeIcon
                                    key={`dark-${mode}`}
                                    className={mode === "dark" ? "theme-current" : "theme-preview"}
                                    sx={{
                                        position: "absolute",
                                        inset: 0,
                                        m: "auto",
                                        zIndex: mode === "dark" ? 2 : 1,
                                        opacity: mode === "dark" ? 1 : 0,
                                        animation:
                                            mode === "dark" && themeAnimating
                                                ? `${reveal} 500ms ease-in-out forwards`
                                                : "none",
                                        pointerEvents: "none",
                                    }}
                                />
                            </Box>
                        </IconButton>
                    </Stack>

                    <Stack
                        direction="row"
                        spacing={0.5}
                        sx={{ display: { xs: "flex", md: "none" } }}
                    >
                        <IconButton
                            onClick={handleThemeToggle}
                            aria-label={`Switch to ${nextMode} mode`}
                            title={`Switch to ${nextMode} mode`}
                            color="inherit"
                            sx={{
                                position: "relative",
                                width: 40,
                                height: 40,
                                overflow: "hidden",
                            }}
                        >
                            <LightModeIcon
                                className="theme-current"
                                sx={{
                                    position: "absolute",
                                    inset: 0,
                                    animation: `${mode === "dark" ? conceal : reveal} 0.5s ease-in-out`,
                                }}
                            />

                            <DarkModeIcon
                                className="theme-current"
                                sx={{
                                    position: "absolute",
                                    inset: 0,
                                    animation: `${mode === "dark" ? reveal : conceal} 0.5s ease-in-out`,
                                }}
                            />  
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
                keepMounted
                transitionDuration={{
                    enter: 150,
                    exit: 150,
                }}
                slotProps={{
                    paper: {
                        sx: {
                            mt: 1,
                            transformOrigin: "top right",
                            animation: `${
                                openMenu === "census" ? menuReveal : menuConceal
                            } 150ms ease-out`,
                        },
                    },
                }}
            >
                <MenuItem component={Link} href="/census" onClick={handleMenuClose}>
                    Start/Continue Census
                </MenuItem>
                <MenuItem
                    component={Link}
                    href="/census/history"
                    onClick={handleMenuClose}
                >
                    My Submissions
                </MenuItem>
            </Menu>

            <Menu
                anchorEl={menuAnchor}
                open={openMenu === "about"}
                onClose={handleMenuClose}
                keepMounted
                transitionDuration={{
                    enter: 150,
                    exit: 150,
                }}
                slotProps={{
                    paper: {
                        sx: {
                            mt: 1,
                            transformOrigin: "top right",
                            animation: `${openMenu === "about" ? menuReveal : menuConceal} 150ms ease-out`,
                        },
                    },
                }}
            >
                <MenuItem component={Link} href="/about" onClick={handleMenuClose}>
                    About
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
                    keepMounted
                    transitionDuration={{
                        enter: 150,
                        exit: 150,
                    }}
                    slotProps={{
                        paper: {
                            sx: {
                                mt: 1,
                                transformOrigin: "top right",
                                animation: `${openMenu === "account" ? menuReveal : menuConceal} 150ms ease-out`,
                            },
                        },
                    }}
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
                        Log Out
                    </MenuItem>
                </Menu>
            )}

            <Drawer
                anchor="right"
                open={mobileMenuOpen}
                onClose={() => setMobileMenuOpen(false)}
            >
                <List sx={{ width: { xs: 280, sm: 320 }, py: 2 }}>

                    <Typography variant="overline" sx={{ px: 2, mt: 1 }}>
                        Census
                    </Typography>

                    <ListItemButton
                        component={Link}
                        href="/census"
                        onClick={() => setMobileMenuOpen(false)}
                    >
                        <ListItemText primary="Start/Continue Census" />
                    </ListItemButton>

                    <ListItemButton
                        component={Link}
                        href="/census/history"
                        onClick={() => setMobileMenuOpen(false)}
                    >
                        <ListItemText primary="My Submissions" />
                    </ListItemButton>

                    <Typography variant="overline" sx={{ px: 2, mt: 2 }}>
                        About
                    </Typography>

                    <ListItemButton
                        component={Link}
                        href="/about"
                        onClick={() => setMobileMenuOpen(false)}
                    >
                        <ListItemText primary="About" />
                    </ListItemButton>

                    <ListItemButton
                        component={Link}
                        href="/privacy"
                        onClick={() => setMobileMenuOpen(false)}
                    >
                        <ListItemText primary="Privacy Policy" />
                    </ListItemButton>

                    <ListItemButton
                        component={Link}
                        href="/census/results"
                        onClick={() => setMobileMenuOpen(false)}
                    >
                        <ListItemText primary="Published Results" />
                    </ListItemButton>

                    {authenticated ? (
                        <>
                        <Typography variant="overline" sx={{ px: 2, mt: 2 }}>
                            Account
                        </Typography>

                        <ListItemButton
                            component={Link}
                            href="/settings"
                            onClick={() => setMobileMenuOpen(false)}
                        >
                            <ListItemText primary="Settings" />
                        </ListItemButton>

                        <ListItemButton
                            onClick={() => {
                            setMobileMenuOpen(false);
                            signOut({ callbackUrl: "/" });
                            }}
                        >
                            <ListItemIcon sx={{ minWidth: 40 }}>
                            <LogoutIcon />
                            </ListItemIcon>
                            <ListItemText primary="Log out" />
                        </ListItemButton>
                        </>
                    ) : localMode ? null : (
                        <ListItemButton
                        component={Link}
                        href="/api/auth/signin"
                        onClick={() => setMobileMenuOpen(false)}
                        >
                        <ListItemIcon sx={{ minWidth: 40 }}>
                            <LoginIcon />
                        </ListItemIcon>
                        <ListItemText primary="Sign in" />
                        </ListItemButton>
                    )}
                </List>
            </Drawer>
        </>
    );
}