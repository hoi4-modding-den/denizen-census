import { 
    Box, 
    Container, 
    Stack, 
    Typography 
} from "@mui/material";
import { notFound, redirect } from "next/navigation";
import { isSectionId, loadSection, sectionIds } from "../sections";
import { connection } from "next/server";
import CensusSectionForm from "@/app/census/CensusSectionForm";
import CensusNotice from "@/app/census/CensusNotice";
import { isLocalDevRequest } from "@/app/devMode";

export default async function CensusSectionPage({
  params,
  searchParams,
}: {
  params: Promise<{ sectionId: string }>;
  searchParams: Promise<{ notice?: string }>;
}) {
    await connection();
    const [{ sectionId }, { notice } ] = await Promise.all([params, searchParams]);
    if (!isSectionId(sectionId)) notFound();

    const localMode = await isLocalDevRequest();
    const section = await loadSection(sectionId);
    const index = sectionIds.indexOf(sectionId);
    const previous = sectionIds[index - 1];
    const next = sectionIds[index + 1];

    let initialAnswers: Record<string, string | string[]> = {};
    if (!localMode) {
        const { auth, getCensusIdentity } = await import("@/auth");
        const session = await auth();
        if (!session?.user) redirect("/");
        const identity = getCensusIdentity(session);
        if (!identity) redirect("/");

        const year = Number(process.env.CENSUS_YEAR);
        if (!Number.isInteger(year)) throw new Error("CENSUS_YEAR is not set or invalid");

        const { pool } = await import("@/app/db");
        const result = await pool.query(
            `SELECT answers, status FROM census_submissions
            WHERE census_identity = $1 AND census_year = $2`,
            [identity, year],
        );
        const draft = result.rows[0];

        if (draft?.status === "submitted") {
            redirect("/census/history");
        }
        initialAnswers = draft?.answers ?? {};
    }

    const allSections = await Promise.all(sectionIds.map(loadSection));
    const steps = allSections.map((item) => ({
        id: item.sectionId,
        label: item.sectionTitle,
        requiredQuestionIds: item.questions
            .filter((question) => question.required)
            .map((question) => question.id),
    }));

    return (
        <Container component="main" maxWidth="md" sx={{ py: 5 }}>
            <CensusNotice notice={notice} />
            <Stack spacing={3}>
                <CensusSectionForm
                    key={section.sectionId}
                    sectionId={sectionId}
                    questions={section.questions}
                    initialAnswers={initialAnswers}
                    previous={previous}
                    next={next}
                    localMode={localMode}
                    steps={steps}
                    activeStep={index}
                    sectionTitle={section.sectionTitle}
                    sectionDescription={section.sectionDescription}
                />
            </Stack>
        </Container>
    );
}