import { Button, Container,  Stack, Typography } from "@mui/material";

type NoDataProps = {
    year: number;
    backHref?: string;
    backLabel?: string;
    description?: string;
}

export default function NoDataPage({ year, backHref, backLabel, description }: NoDataProps) {
    const currentYear = new Date().getFullYear();
    const yearsUntil = year - currentYear;

    const message = description ??
        (
            year <= 2023 ?
                "Hello time traveler! This is before the census was conducted. No responses were collected for this year." 
            : yearsUntil > 0 ?
                `Hello time traveler! There are ${yearsUntil} year${yearsUntil === 1 ? "" : "s"} until the census is conducted for this year. No responses have been collected yet.`
            : `No results are available for the ${year} census. Either no responses were collected, or the results have not been published yet.`
        )
    
    backHref = backHref ?? "/";

    return (
        <Container component="main" maxWidth="md" sx={{ py: 5 }}>
            <Stack spacing={3} sx={{ alignItems: "center" }}>
                <Typography component="h1" variant="h3">
                    {year} Census
                </Typography>
                <Typography color="text.secondary" sx={{ textAlign: "center" }}>
                    {message}
                </Typography>
                <Button href={backHref} variant="contained">
                    {backLabel ?? "Go back"}
                </Button>
            </Stack>
        </Container>
    );
}