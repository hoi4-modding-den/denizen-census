import { auth, getCensusIdentity } from "@/auth";
import { Box, Container, Stack, Typography } from "@mui/material";
import { notFound, redirect } from "next/navigation";
import { isSectionId, loadSection, sectionIds } from "../sections";
import { pool } from "@/app/db";
import { connection } from "next/server";
import CensusSectionForm from "@/app/census/CensusSectionForm";

export default async function CensusSectionPage({
  params,
}: {
  params: Promise<{ sectionId: string }>;
}) {
    await connection();
    const { sectionId } = await params;
    if (!isSectionId(sectionId)) notFound();

    const session = await auth();
    if (!session?.user) redirect("/");
    const identity = getCensusIdentity(session);
    if (!identity) redirect("/");

    const year = Number(process.env.CENSUS_YEAR);
        if (!Number.isInteger(year)) throw new Error("CENSUS_YEAR is not set or invalid");

    const section = await loadSection(sectionId);
    const index = sectionIds.indexOf(sectionId);
    const previous = sectionIds[index - 1];
    const next = sectionIds[index + 1];

    const result = await pool.query(
        `SELECT answers, status FROM census_submissions
        WHERE census_identity = $1 AND census_year = $2`,
        [identity, year],
    );
    const draft = result.rows[0];

    if (draft?.status === "submitted"){
        redirect("/census/history");
    }

    return (
        <Container component="main" maxWidth="md" sx={{ py: 5 }}>
            <Stack spacing={3}>
            <Box component="header" sx={{ mb: 3 }}>
                <Typography variant="overline">
                Step {index + 1} of {sectionIds.length}
                </Typography>

                <Typography component="h1" variant="h4">
                {section.sectionTitle}
                </Typography>

                {section.sectionDescription && (
                <Typography
                    color="text.secondary"
                    sx={{ whiteSpace: "pre-line", mt: 1 }}
                >
                    {section.sectionDescription}
                </Typography>
                )}
            </Box>

            <CensusSectionForm
                sectionId={sectionId}
                questions={section.questions}
                initialAnswers={draft?.answers ?? {}}
                previous={previous}
                next={next}
            />
            </Stack>
        </Container>
    );
}