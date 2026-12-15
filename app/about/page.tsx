"use client";

import Link from "next/link";
import {
    Button,
  Container,
  Divider,
  Link as MuiLink,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

export default function AboutPage() {
  return (
    <Container maxWidth="md" sx={{ py: 5 }}>
      <Stack spacing={4}>
        <Stack spacing={1}>
          <Typography component="h1" variant="h3">
            About the Census
          </Typography>

          <Typography color="text.secondary">
            An annual survey of the HOI4 Modding Den community.
          </Typography>
        </Stack>

        <Paper variant="outlined" sx={{ p: { xs: 3, md: 4 } }}>
          <Stack spacing={3}>
            <Typography>
              The HOI4 Modding Den Census is an annual survey conducted by the moderators of the HOI4 Modding Den. We run this survey to understand who makes up our community, ways we can improve, as well as just for fun.
            </Typography>

            <Typography>
              Responses may be used to produce anonymous community summaries.
              Full submissions are only available to the account that submitted them.
            </Typography>

            <Divider />

            <Typography component="h2" variant="h5">
              Privacy
            </Typography>

            <Typography>
              Discord and Google sign-in are used to prevent duplicate or
              abusive submissions. Your provider account ID is converted into
              a pseudonymous census identity before it is stored.
            </Typography>

            <Typography>
              Text responses and individually identifiable submissions are not
              displayed publicly. Published results only include sufficiently
              large aggregate categories.
            </Typography>

            <Divider />

            <Typography component="h2" variant="h5">
              Results
            </Typography>

            <Typography>
              Census results are published after the submission period closes.
              Historical results remain available for comparison across years.
            </Typography>

            <MuiLink component={Link} href="/census/results">
              View published results
            </MuiLink>

            <Divider />

            <Button
                type="link"
                variant="contained"
                href="/privacy"
            >
                Privacy Policy
            </Button>
          </Stack>
        </Paper>
      </Stack>
    </Container>
  );
}