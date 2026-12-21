import { pool } from "../app/db";
import { loadSection, sectionIds } from "../app/census/sections";

async function main() {
  const year = Number(process.env.CENSUS_YEAR);
  if (!Number.isInteger(year)) {
    throw new Error("CENSUS_YEAR is required");
  }

  const sections = await Promise.all(
    sectionIds.map((sectionId) => loadSection(sectionId)),
  );

  const snapshot = sections.map((section) => ({
    sectionId: section.sectionId,
    sectionTitle: section.sectionTitle,
    ...(section.sectionDescription
      ? { sectionDescription: section.sectionDescription }
      : {}),
    questions: section.questions.map((question) => {
      if (question.type === "multipleChoice") {
        return {
          id: question.id,
          type: "multipleChoice",
          label: question.label,
          required: question.required,
          ...(question.isPast !== undefined ? { isPast: question.isPast } : {}),
          mode: question.mode,
          options: question.options,
        };
      }

      if (question.type === "linearScale") {
        return {
          id: question.id,
          type: "linearScale",
          label: question.label,
          required: question.required,
          ...(question.isPast !== undefined ? { isPast: question.isPast } : {}),
          min: question.min,
          max: question.max,
        };
      }

      if (question.type === "dropdown") {
        return {
          id: question.id,
          type: "dropdown",
          label: question.label,
          required: question.required,
          ...(question.isPast !== undefined ? { isPast: question.isPast } : {}),
          options: question.options,
        };
      }

      if (question.type === "captcha") {
        return {
          id: question.id,
          type: "captcha",
          label: question.label,
          ...(question.isPast !== undefined ? { isPast: question.isPast } : {}),
          placeholder: question.placeholder,
        };
      }

      return {
        id: question.id,
        type: "inputField",
        label: question.label,
        required: question.required,
        ...(question.isPast !== undefined ? { isPast: question.isPast } : {}),
        inputType: question.inputType,
        placeholder: question.placeholder,
      };
    }),
  }));

  const closesAt =
    process.env.CENSUS_CLOSES_AT ?? `${year}-02-28T23:59:59Z`;

  await pool.query(
    `INSERT INTO census_forms (
       census_year,
       closes_at,
       questions
     )
     VALUES ($1, $2, $3::jsonb)
     ON CONFLICT (census_year) DO UPDATE
     SET
       closes_at = EXCLUDED.closes_at,
       questions = EXCLUDED.questions`,
    [year, closesAt, JSON.stringify(snapshot)],
  );

  await pool.end();
  console.log(`Saved ${snapshot.length} sections for ${year}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});