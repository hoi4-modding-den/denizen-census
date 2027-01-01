'use client';

import { Button, Collapse, Stack, Typography } from "@mui/material";
import { useEffect } from "react";

export default function ErrorPage({ error, retry }: { error: Error; retry: () => void }) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <Stack component="main" spacing={3} sx={{ py: 5, alignItems: "center" }}>
            <Typography component="h1" variant="h3">
                Something went wrong. Try again, or contact the site administrator if the problem persists.
            </Typography>
            <Button onClick={retry} variant="contained">
                Try again
            </Button>
        </Stack>
    )
}