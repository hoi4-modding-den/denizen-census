import { Box, CircularProgress } from "@mui/material";

export default function Loading() {
    return (
        <Box component="main" sx={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
            <CircularProgress aria-label="Loading..." />
        </Box>
    )
}