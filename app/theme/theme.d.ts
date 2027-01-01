import '@mui/material/styles';

declare module '@mui/material/styles' {
  interface PaletteColor {
    main: string;
    light: string;
    dark: string;
    contrastText?: string;
  }

  interface TypeBackground {
    tableHeader: string;
  }

  interface Palette {
    yellow: PaletteColor;
    orange: PaletteColor;
    dataColors: {
      palette: string[];
    };
    titleBar: {
      main: string;
    };
    categoricalColors: {
      reds: string[];
      oranges: string[];
      yellows: string[];
      greens: string[];
      blues: string[];
      purples: string[];
      grays: string[];
      all: string[];
    };
  }

  interface PaletteOptions {
    yellow?: {
      main: string;
      light?: string;
      dark?: string;
      contrastText?: string;
    };
    orange?: {
      main: string;
      light?: string;
      dark?: string;
      contrastText?: string;
    };
    dataColors?: {
      palette: string[];
    };
    titleBar?: {
      main: string;
    };
    categoricalColors?: {
      reds?: string[];
      oranges?: string[];
      yellows?: string[];
      greens?: string[];
      blues?: string[];
      purples?: string[];
      grays?: string[];
      all?: string[];
    };
  }

  // Allow responsive fontSize in Typography variants
  interface TypographyStyleOptions {
    fontSize?: string | number | { xs?: string | number; sm?: string | number; md?: string | number; lg?: string | number; xl?: string | number };
  }
}