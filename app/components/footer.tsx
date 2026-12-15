"use client";

import {
  Box,
  Container,
  Stack,
  Typography,
} from "@mui/material";
import {
    useEffect,
    useState
} from "react";

export default function Footer() {
    const [year, setYear] = useState<number>();

    useEffect(() => {
        const currentYear = new Date().getFullYear();
        setYear(currentYear);
    }, []);

  return (
    <Box
      component="footer"
      sx={{
        mt: "auto",
        bgcolor: "background.paper",
        color: "text.secondary",
        borderTop: "1px solid",
        borderColor: "divider",
      }}
    >
      <Container maxWidth="lg">
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1}
          sx={{ py: 3, justifyContent: "space-between", alignItems: { xs: "flex-start", sm: "center" } }}
        >
          <Typography variant="body2">
            © {year ? `${year}` : ""} HOI4 Modding Den
          </Typography>
        </Stack>
      </Container>
    </Box>
  );
}