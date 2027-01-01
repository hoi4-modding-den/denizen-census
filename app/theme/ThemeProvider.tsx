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
  paletteRange: "simplified" | "full";
};

interface ThemeContextType {
  mode: ThemeMode;
  toggleTheme: () => void;
  accessibility: AccessibilitySettings;
  setAccessibility: Dispatch<SetStateAction<AccessibilitySettings>>;
}

const defaultAccessibility: AccessibilitySettings = {
  largeText: false,
  highContrast: false,
  reduceMotion: false,
  paletteRange: "full",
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
  const fullCategoricalColors = accessibility.highContrast
    ? dark
      ? ["#FFFFFF", "#FFFF00", "#00FFFF", "#00FF00", "#FF80FF", "#FFA500", "#80BFFF", "#FF8080", "#B6FF00", "#FFC0CB", "#D0D0D0", "#FF5E00"]
      : ["#000000", "#9C0000", "#004C99", "#5C3D00", "#006633", "#660066", "#005B5B", "#8A2E6B", "#1F5D1F", "#8C3B00", "#333333", "#6B4E00"]
    : dark
      ? ["#A7B49B", "#D08067", "#8FA8C7", "#D0AE68", "#78A88A", "#B79BCB", "#D990AE", "#72C2C2", "#C5CE70", "#B2C5D8", "#E39B73", "#B7BAC4"]
      : ["#385747", "#A44D3C", "#456A91", "#9B793A", "#39785A", "#6E4B8B", "#AD5F7D", "#287D80", "#707C35", "#596B7C", "#BD6541", "#53565F"];
  const categoricalColors = fullCategoricalColors.slice(
    0,
    accessibility.paletteRange === "simplified" ? 6 : fullCategoricalColors.length,
  );
  const categoricalSubset = (...indices: number[]) =>
    indices
      .map((index) => categoricalColors[index])
      .filter((color): color is string => color !== undefined);
  const dataColors = accessibility.highContrast
    ? dark
      ? ["#000000", "#FFFFFF", "#FFFF00", "#00FFFF"]
      : ["#FFFFFF", "#000000", "#9C0000", "#004C99"]
    : dark
      ? ["#263E32", "#385747", "#788A70", "#D08067"]
      : ["#EEF1EB", "#A7B49B", "#587563", "#A44D3C"];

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
        tableHeader: accessibility.highContrast
          ? dark ? "#000000" : "#FFFFFF"
          : dark ? "#1C2A21" : "#F5F5F5",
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
      dataColors: { palette: dataColors },
      categoricalColors: {
      reds: categoricalSubset(1, 6, 10),
      oranges: categoricalSubset(3, 10, 11),
      yellows: categoricalSubset(3, 8),
      greens: categoricalSubset(0, 4, 8),
      blues: categoricalSubset(2, 7, 9),
      purples: categoricalSubset(5, 6),
      grays: [dark ? "#D0D0D0" : "#4A4A4A"],
        all: categoricalColors,
      },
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

export default function ThemeProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [mode, setMode] = useState<ThemeMode>("dark");
  const [accessibility, setAccessibility] =
    useState<AccessibilitySettings>(defaultAccessibility);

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
          {children}
        </MuiThemeProvider>
      </AppRouterCacheProvider>
    </ThemeContext.Provider>
  );
}