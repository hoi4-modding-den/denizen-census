import { Container, Paper, Stack, Typography } from "@mui/material";
import { Suspense } from "react";
import ClosedResults from "./ClosedResults";

export default function CensusResultsIndex() {
  return (
    <Container maxWidth="md" sx={{ py: 5 }}>
      <Stack spacing={2}>
        <Typography variant="h3">Census Results</Typography>
        <Suspense fallback={<Typography>Loading results...</Typography>}>
          <ClosedResults />
        </Suspense>
      </Stack>
    </Container>
  );
}