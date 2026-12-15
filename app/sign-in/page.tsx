"use client";

import ProviderSignInButtons from "../components/signInButtons";
import { Box, Stack, Typography } from "@mui/material";

export default function SignInPage() {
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
                spacing={4}
            >
                <Typography variant="h3" component="h1" gutterBottom>
                    Sign in to submit your responses and view your submission history.
                </Typography>
                <Stack
                    spacing={1.5}
                    aria-label="Sign in options"
                    sx={{
                        width: "min(420px, 100%)",
                    }}
                >
                    <ProviderSignInButtons spacing={3} />
                </Stack>
            </Stack>
        </Box>
    )
}