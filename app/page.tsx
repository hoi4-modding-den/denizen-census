import { Suspense } from "react";
import { connection } from "next/server";
import { auth } from "@/auth";
import {
  Box,
  Button,
  Stack,
  Typography,
} from "@mui/material";

export default function HomePage() {
  return (
    <Suspense fallback={<HomeContent authenticated={false} />}>
      <AuthenticatedHomeContent />
    </Suspense>
  );
}

async function AuthenticatedHomeContent() {
  await connection();
  const session = await auth();
  return <HomeContent authenticated={!!session?.user} />;
}

function HomeContent({ authenticated }: { authenticated: boolean }) {
  return (
    <Box
      component="main"
      sx={{
        minHeight: "70vh",
        py: { xs: 5, md: 8 },
        px: { xs: 2, sm: 3 },
      }}
    >
      <Stack
        sx={{
          width: "min(720px, 100%)",
          mx: "auto",
          alignItems: "center",
          textAlign: "center",
        }}
        spacing={8}
      >
        <Stack spacing={4}>
          <Typography component="h1" variant="h3">
            HOI4 Modding Den Community Census
          </Typography>

          <Typography
            color="text.secondary"
            sx={{
              lineHeight: 1.75,
              textAlign: "left",
            }}
          >
            Complete the annual census covering demographics,
            interests, modding preferences, and the HOI4 Modding Den
            community. Sign in once to save drafts, submit responses,
            and view your private submission history.
          </Typography>

          <Typography
            color="text.secondary"
            sx={{
              lineHeight: 1.75,
              textAlign: "left",
            }}
          >
            When submissions close, aggregate results, charts, and
            country summaries are published without displaying
            individual text responses.
          </Typography>
        </Stack>

        <Stack spacing={1.5} sx={{ width: "min(420px, 100%)" }}>
          {authenticated ? (
            <>
              <Button
                href="/census"
                fullWidth
                variant="contained"
                size="large"
              >
                Continue census
              </Button>
              <Button
                href="/census/history"
                fullWidth
                variant="outlined"
                size="large"
              >
                My submissions
              </Button>
              <Button
                href="/settings"
                fullWidth
                variant="text"
                size="large"
              >
                Account settings
              </Button>
            </>
          ) : (
            <Button
              href="/sign-in"
              fullWidth
              variant="contained"
              size="large"
            >
              Sign in
            </Button>
          )}

          <Button
            href="/privacy"
            fullWidth
            variant="text"
            size="large"
          >
            Privacy Policy and Terms of Service
          </Button>

          <Button
            href="/discord"
            target="_blank"
            rel="noopener noreferrer"
            fullWidth
            variant="text"
            size="large"
          >
            Join the HOI4 Modding Den Discord
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
}