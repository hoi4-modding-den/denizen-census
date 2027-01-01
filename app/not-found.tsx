import { Button, Stack, Typography } from "@mui/material";

export default function NotFound() {
    return (
        <Stack component="main" spacing={3} sx={{ py: 5, alignItems: "center" }}>
            <Typography component="h1" variant="h3">
                404 - Page Not Found
            </Typography>
            <Typography color="text.secondary">
                The page you are looking for does not exist.
            </Typography>
            <Button href="/" variant="contained">
                Go back home
            </Button>
        </Stack>
    )
}