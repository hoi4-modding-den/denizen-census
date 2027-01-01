import { notFound } from "next/navigation";
import { Suspense } from "react";
import { pool } from "../../../db";
import { summarise, type QuestionSummary } from "./summarise";
import ResultsExperience from "./resultsExperience";
import NoDataPage from "@/app/NoData";

type ArchivedQuestion = {
  id: string;
  type:
    | "inputField"
    | "multipleChoice"
    | "linearScale"
    | "dropdown"
    | "captcha";
  label: string;
  min?: number;
  max?: number;
  options?: Array<{ label: string; value: string }>;
};

type ArchivedSection = {
  sectionId: string;
  sectionTitle: string;
  questions: ArchivedQuestion[];
};

export default function ResultsPage({
  params,
}: {
  params: Promise<{ year: string }>;
}) {
  return (
    <Suspense fallback={<div>Loading census results...</div>}>
      <ResultsData params={params} />
    </Suspense>
  );
}

async function ResultsData({
  params,
}: {
  params: Promise<{ year: string }>;
}) {
  const { year } = await params;
  const censusYear = Number(year);

  if (!Number.isInteger(censusYear)) {
    notFound();
  }

  const { rows: forms } = await pool.query(
    `SELECT closes_at <= now() AS closed, questions
     FROM census_forms
     WHERE census_year = $1`,
    [censusYear],
  );

  const form = forms[0];

  if (!form?.closed) {
    return <NoDataPage year={censusYear} backHref="/census/results" backLabel="Go Back" />;
  }

  const { rows } = await pool.query(
    `SELECT answers
     FROM census_submissions
     WHERE census_year = $1
       AND status = 'submitted'`,
    [censusYear],
  );

  if (rows.length === 0) {
    return <NoDataPage year={censusYear} backHref="/census/results" backLabel="Go Back" />;
  }

  const snapshot = form.questions as
    | ArchivedSection[]
    | ArchivedQuestion[];

  const sections: ArchivedSection[] =
    Array.isArray(snapshot) &&
    snapshot.every(
      (item) =>
        typeof item === "object" &&
        item !== null &&
        "questions" in item,
    )
      ? snapshot as ArchivedSection[]
      : [{
          sectionId: "census",
          sectionTitle: `${censusYear} Census`,
          questions: snapshot as ArchivedQuestion[],
        }];

  const summaries: QuestionSummary[] = sections.flatMap(
    (section) =>
      section.questions
        .filter((question) =>
          question.type !== "inputField" &&
          question.type !== "captcha" &&
          question.id !== "country",
        )
        .map((question) => {
          const summary = summarise(
            question,
            rows,
            section.sectionId,
            section.sectionTitle,
        );

          return summary
            ? {
                ...summary,
                sectionId: section.sectionId,
                sectionTitle: section.sectionTitle,
              }
            : null;
        })
        .filter(
          (summary): summary is QuestionSummary =>
            summary !== null,
        ),
  );

  if (summaries.length === 0) {
    return <NoDataPage year={censusYear} backHref="/census/results" backLabel="Go Back"  description="No summary charts are available. There may not have been enough responses, or the dataset may only have data too small to publish."/>;
  }

  return (
    <ResultsExperience
      censusYear={censusYear}
      respondentCount={rows.length}
      summaries={summaries}
      countryCounts={summariseCountryAnswers(rows)}
    />
  );
}

function summariseCountryAnswers(
  rows: Array<{ answers: Record<string, unknown> }>,
) {
  const counts = new Map<string, number>();

  for (const row of rows) {
    const code = row.answers.country;

    if (typeof code === "string" && /^[A-Z]{2}$/.test(code)) {
      counts.set(code, (counts.get(code) ?? 0) + 1);
    }
  }

  return [...counts].map(([code, count]) => ({ code, count }));
}