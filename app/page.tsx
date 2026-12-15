import { signIn } from "@/auth";
import {
  Box,
  Button,
  Stack,
  Typography,
} from "@mui/material";

export default function HomePage() {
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
          <Button
            href="/sign-in"
            fullWidth
            variant="contained"
            size="large"
          >
            Sign in
          </Button>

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