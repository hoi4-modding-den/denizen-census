import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";
import ThemeProvider from "./theme/ThemeProvider";
import "./globals.css";
import { Box } from "@mui/material";
import AppNavbar from "./components/navbar";
import Footer from "./components/footer";
import { isLocalDevRequest } from "./devMode";

export const metadata: Metadata = {
  title: "Den Census",
  description: "Sign in to complete the Den Census.",
};

async function AuthenticatedNavbar() {
  await connection();
  const localMode = await isLocalDevRequest();
  if (localMode) return <AppNavbar authenticated={false} localMode />;

  const { auth } = await import("@/auth");
  const session = await auth();
  return <AppNavbar authenticated={!!session?.user} />;
}

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <ThemeProvider>
          <Box
            sx={{
              minHeight: "100vh",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <Suspense fallback={<AppNavbar authenticated={false} />}>
              <AuthenticatedNavbar />
            </Suspense>
            <Box sx={{ flex: 1 }}>{children}</Box>
            <Footer />
          </Box>
        </ThemeProvider>
      </body>
    </html>
  );
}