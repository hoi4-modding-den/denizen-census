"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
  type Dispatch,
  type SetStateAction,
} from "react";
import {
  createTheme,
  ThemeProvider as MuiThemeProvider,
} from "@mui/material/styles";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import { Box, CssBaseline } from "@mui/material";
import "@fontsource/roboto/400.css";
import "@fontsource/roboto/500.css";
import "@fontsource/roboto/700.css";

type ThemeMode = "light" | "dark";

export type AccessibilitySettings = {
  largeText: boolean;
  highContrast: boolean;
  reduceMotion: boolean;
};

interface ThemeContextType {
  mode: ThemeMode;
  toggleTheme: () => void;
  accessibility: AccessibilitySettings;
  setAccessibility: Dispatch<SetStateAction<AccessibilitySettings>>;
  transitionTheme: (
    nextMode: ThemeMode,
    origin?: { x: number; y: number },
  ) => void;
}

const defaultAccessibility: AccessibilitySettings = {
  largeText: false,
  highContrast: false,
  reduceMotion: false,
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function useThemeMode(): ThemeContextType {
  const context = useContext(ThemeContext);

  if (!context) {
    return {
      mode: "light",
      toggleTheme: () => {},
      accessibility: defaultAccessibility,
      setAccessibility: () => {},
    };
  }

  return context;
}

function createAppTheme(
  mode: ThemeMode,
  accessibility: AccessibilitySettings,
) {
  const dark = mode === "dark";
  const primaryMain = accessibility.highContrast
    ? dark ? "#FFFFFF" : "#000000"
    : dark ? "#A7B49B" : "#385747";

  return createTheme({
    palette: {
      mode,
      primary: {
        main: primaryMain,
        light: dark ? "#C3CEB9" : "#587563",
        dark: dark ? "#788A70" : "#263E32",
        contrastText: accessibility.highContrast
          ? dark ? "#000000" : "#FFFFFF"
          : dark ? "#17211B" : "#FFFFFF",
      },
      secondary: {
        main: dark ? "#D08067" : "#A44D3C",
        light: dark ? "#E09A83" : "#BD6855",
        dark: dark ? "#A95E49" : "#7D382D",
        contrastText: "#FFFFFF",
      },
      warning: {
        main: dark ? "#D0AE68" : "#9B793A",
      },
      background: {
        default: accessibility.highContrast
          ? dark ? "#000000" : "#FFFFFF"
          : dark ? "#17211B" : "#EEF1EB",
        paper: accessibility.highContrast
          ? dark ? "#0A0A0A" : "#FFFFFF"
          : dark ? "#222E26" : "#FFFFFF",
      },
      text: {
        primary: accessibility.highContrast
          ? dark ? "#FFFFFF" : "#000000"
          : dark ? "#E8EDE5" : "#202A23",
        secondary: accessibility.highContrast
          ? dark ? "#FFFFFF" : "#000000"
          : dark ? "#B7C0B5" : "#59665D",
      },
      divider: dark
        ? "rgba(232, 237, 229, 0.14)"
        : "rgba(32, 42, 35, 0.14)",
    },
    typography: {
      fontFamily: '"Roboto", sans-serif',
      fontSize: accessibility.largeText ? 18 : 16,
      h1: {
        fontFamily: 'Georgia, "Times New Roman", serif',
        fontWeight: 700,
        fontSize: accessibility.largeText ? "3rem" : "2.5rem",
      },
      h2: {
        fontFamily: 'Georgia, "Times New Roman", serif',
        fontWeight: 700,
        fontSize: accessibility.largeText ? "2.25rem" : "2rem",
      },
      h3: {
        fontFamily: 'Georgia, "Times New Roman", serif',
        fontWeight: 700,
        fontSize: accessibility.largeText ? "2rem" : "1.75rem",
      },
      h4: {
        fontFamily: 'Georgia, "Times New Roman", serif',
        fontWeight: 700,
        fontSize: accessibility.largeText ? "1.75rem" : "1.5rem",
      },
      h5: {
        fontFamily: 'Georgia, "Times New Roman", serif',
        fontWeight: 700,
        fontSize: accessibility.largeText ? "1.5rem" : "1.25rem",
      },
      h6: {
        fontFamily: 'Georgia, "Times New Roman", serif',
        fontWeight: 700,
        fontSize: accessibility.largeText ? "1.25rem" : "1.125rem",
      },
      button: {
        fontWeight: 600,
        textTransform: "none",
      },
    },
    shape: {
      borderRadius: 4,
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            minHeight: "100vh",
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 4,
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
          },
        },
      },
    },
  });
}

const ThemeTransitionOverlay = ({
  nextMode,
}: { nextMode: ThemeMode }) => (
  <Box
    aria-hidden
    sx={{
      position: "fixed",
      inset: 0,
      zIndex: 1300,
      pointerEvents: "none",
      background:
        nextMode === "light"
        ? "radial-gradient(circle at 50% 100%, #FFF5C7 0% #E7C8A7 24%, #EEF1EB 58%)"
        : "radial-gradient(circle at 50% 100%, #D08067 0%, #4B5E50 28%, #17211B 62%)",
        clipPath: "circle(0% at 50% 100%)",
        animation: "themeSunrise 700ms ease-in-out forwards",

        "@keyframes themeSunrise": {
          "0%": {
            clipPath: "circle(0% at 50% 100%)",
          },
          "100%": {
            clipPath: "circle(150% at 50% 100%)",
          }
        },
    }}
  />
);

export default function ThemeProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [mode, setMode] = useState<ThemeMode>("dark");
  const [accessibility, setAccessibility] =
    useState<AccessibilitySettings>(defaultAccessibility);
  const [transitionOverlay, setTransitionOverlay] = useState<ThemeMode | null>(null);

  useEffect(() => {
    const savedMode = window.localStorage.getItem("themeMode");

    if (savedMode === "light" || savedMode === "dark") {
      setMode(savedMode);
    }

    const savedAccessibility =
      window.localStorage.getItem("accessibility");

    if (savedAccessibility) {
      try {
        setAccessibility({
          ...defaultAccessibility,
          ...JSON.parse(savedAccessibility),
        });
      } catch {
        window.localStorage.removeItem("accessibility");
      }
    }

    document.documentElement.dataset.theme =
      savedMode === "light" ? "light" : "dark";
  }, []);

  useEffect(() => {
    window.localStorage.setItem(
      "accessibility",
      JSON.stringify(accessibility),
    );

    document.documentElement.dataset.largeText =
      accessibility.largeText ? "true" : "false";
    document.documentElement.dataset.highContrast =
      accessibility.highContrast ? "true" : "false";
    document.documentElement.dataset.reduceMotion =
      accessibility.reduceMotion ? "true" : "false";
  }, [accessibility]);

  const toggleTheme = () => {
    setMode((currentMode) => {
      const nextMode = currentMode === "dark" ? "light" : "dark";

      window.localStorage.setItem("themeMode", nextMode);
      document.documentElement.dataset.theme = nextMode;

      return nextMode;
    });
  };

  const theme = useMemo(
    () => createAppTheme(mode, accessibility),
    [mode, accessibility],
  );

  const contextValue = useMemo(
    () => ({
      mode,
      toggleTheme,
      accessibility,
      setAccessibility,
    }),
    [mode, accessibility],
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      <AppRouterCacheProvider>
        <MuiThemeProvider theme={theme}>
          <CssBaseline />
          {transitionOverlay && (
            <ThemeTransitionOverlay nextMode={transitionOverlay} />
          )}
          {children}
        </MuiThemeProvider>
      </AppRouterCacheProvider>
    </ThemeContext.Provider>
  );
}