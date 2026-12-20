import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import ThemeProvider from "./theme/ThemeProvider";
import "./globals.css";
import { Box } from "@mui/material";
import ThemeModeToggle from "./theme/ThemeModeToggle";
import AppNavbar from "./components/navbar";
import Footer from "./components/footer";
import { auth } from "@/auth";

export const metadata: Metadata = {
  title: "Den Census",
  description: "Sign in to complete the Den Census.",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  const session = await auth();

  return (
    <html lang="en">
      <body>
      <ThemeProvider>
        <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
          <Suspense fallback={<Box aria-hidden sx={{ minHeight: 64 }} />}>
            <AppNavbar authenticated={!!session?.user} />
          </Suspense>
          <Box sx={{ flex: 1 }}>{children}</Box>
          <Footer />
        </Box>
      </ThemeProvider>
    </body>
    </html>
  );
}