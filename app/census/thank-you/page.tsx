import {
  Box,
  Button,
  Container,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

export default function CensusThankYouPage() {
  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <Paper variant="outlined" sx={{ p: 4 }}>
        <Stack spacing={3} sx={{ textAlign: "center" }}>
          <Box>
            <Typography component="h1" variant="h3">
              Thank you
            </Typography>

            <Typography
              color="text.secondary"
              sx={{ mt: 1 }}
            >
              Your census submission has been recorded.
            </Typography>
          </Box>

          <Typography>
            Submitted responses can be viewed from My Submissions.
            Before the census closes, you may modify or delete your
            response from that page.
          </Typography>

          <Stack spacing={1.5}>
            <Button
              href="/census/history"
              variant="contained"
              fullWidth
            >
              View my submissions
            </Button>

            <Button
              href="/census/results"
              variant="outlined"
              fullWidth
            >
              View census results
            </Button>

            <Button
              href="/"
              variant="text"
              fullWidth
            >
              Return home
            </Button>
          </Stack>
        </Stack>
      </Paper>
    </Container>
  );
}