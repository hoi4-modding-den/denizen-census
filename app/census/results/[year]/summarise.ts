import { countNoResponses } from "@/app/census/answerCounts";

export type QuestionSummary = {
  id: string;
  sectionId: string;
  sectionTitle: string;
  label: string;
  chart: "pie" | "bar";
  points: Array<{ label: string; value: number }>;
};

export type SummaryQuestion = {
  id: string;
  label: string;
  type:
    | "inputField"
    | "multipleChoice"
    | "linearScale"
    | "dropdown"
    | "captcha";
  min?: number;
  max?: number;
  options?: Array<{ label: string; value: string }>;
};

type SubmissionRow = {
  answers: Record<string, unknown>;
};

const MIN_RESPONDENTS = 10;
const MIN_CATEGORY_COUNT = 5;

export function summarise(
  question: SummaryQuestion,
  rows: SubmissionRow[],
  sectionId: string,
  sectionTitle: string,
): QuestionSummary | null {
  if (rows.length < MIN_RESPONDENTS) {
    return null;
  }

  const counts = new Map<string, number>();

  if (
    question.type === "linearScale" &&
    question.min !== undefined &&
    question.max !== undefined
  ) {
    for (let value = question.min; value <= question.max; value++) {
      counts.set(String(value), 0);
    }
  } else if (
    question.type === "multipleChoice" ||
    question.type === "dropdown"
  ) {
    if (!question.options) {
      return null;
    }

    for (const option of question.options) {
      counts.set(option.value, 0);
    }
  } else {
    return null;
  }

  for (const row of rows) {
    const answer = row.answers[question.id];
    const values = Array.isArray(answer) ? answer : [answer];

    for (const value of values) {
      if (typeof value !== "string" && typeof value !== "number") {
        continue;
      }

      const normalized = String(value);

      if (counts.has(normalized)) {
        counts.set(normalized, counts.get(normalized)! + 1);
      }
    }
  }

  const optionLabel = (value: string) =>
    question.options?.find((option) => option.value === value)?.label ??
    value;

  // Hide undersized categories instead of hiding the entire question.
  const points = [...counts]
    .filter(([, count]) => count >= MIN_CATEGORY_COUNT)
    .map(([value, count]) => ({
      label: optionLabel(value),
      value: count,
    }));

  const noResponseCount = countNoResponses(rows, question.id);
  if (noResponseCount >= MIN_CATEGORY_COUNT) {
    points.push({ label: "No response", value: noResponseCount });
  }

  if (points.length === 0) {
    return null;
  }

  const isLinearScale = question.type === "linearScale";

  return {
    id: question.id,
    sectionId,
    sectionTitle,
    label: question.label,
    chart: isLinearScale
    ? "bar"
    : points.length <= 6
      ? "pie"
      : "bar",
    points,
  };
}