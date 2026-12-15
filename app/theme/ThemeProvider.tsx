'use client';

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode, } from 'react';
import { createTheme, ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import { CssBaseline } from '@mui/material';
import "@fontsource/roboto/400.css";
import "@fontsource/roboto/500.css";
import "@fontsource/roboto/700.css";

type ThemeMode = 'light' | 'dark';

interface ThemeContextType {
  mode: ThemeMode;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useThemeMode = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  // Return default light mode during SSR/prerendering when context is not available
  if (!context) {
    return {
      mode: 'light',
      toggleTheme: () => {},
    };
  }
  return context;
};

function createAppTheme(mode: ThemeMode) {
  const dark = mode === "dark";

  return createTheme({
    palette: {
      mode,
      primary: {
        main: dark ? "#A7B49B" : "#385747",
        light: dark ? "#C3CEB9" : "#587563",
        dark: dark ? "#788A70" : "#263E32",
        contrastText: dark ? "#17211B" : "#FFFFFF",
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
        default: dark ? "#17211B" : "#EEF1EB",
        paper: dark ? "#222E26" : "#FFFFFF",
      },
      text: {
        primary: dark ? "#E8EDE5" : "#202A23",
        secondary: dark ? "#B7C0B5" : "#59665D",
      },
      divider: dark ? "rgba(232, 237, 229, 0.14)" : "rgba(32, 42, 35, 0.14)",
    },
    typography: {
      fontFamily: '"Roboto", sans-serif',
      h1: { fontFamily: 'Georgia, "Times New Roman", serif', fontWeight: 700 },
      h2: { fontFamily: 'Georgia, "Times New Roman", serif', fontWeight: 700 },
      h3: { fontFamily: 'Georgia, "Times New Roman", serif', fontWeight: 700 },
      h4: { fontFamily: 'Georgia, "Times New Roman", serif', fontWeight: 700 },
      h5: { fontFamily: 'Georgia, "Times New Roman", serif', fontWeight: 700 },
      h6: { fontFamily: 'Georgia, "Times New Roman", serif', fontWeight: 700 },
      button: { fontWeight: 600, textTransform: "none" },
    },
    shape: { borderRadius: 4 },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            minHeight: "100vh",
            backgroundColor: dark ? "#17211B" : "#EEF1EB",
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: { backgroundImage: "none" },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: { borderRadius: 4 },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: { backgroundImage: "none" },
        },
      },
    },
  });
}

export default function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>("dark");

  useEffect(() => {
    const savedMode = window.localStorage.getItem("themeMode");
    if (savedMode === "light" || savedMode === "dark") {
      setMode(savedMode);
    }

    document.documentElement.dataset.theme = savedMode === "light" ? "light" : "dark";
  }, []);

  const toggleTheme = () => {
    setMode((currentMode) => {
      const nextMode = currentMode === "dark" ? "light" : "dark";
      window.localStorage.setItem("themeMode", nextMode);
      document.documentElement.dataset.theme = nextMode === "light" ? "light" : "dark";
      return nextMode;
    });
  };

  const theme = useMemo(() => createAppTheme(mode), [mode]);
  const contextValue = useMemo(() => ({ mode, toggleTheme }), [mode]);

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