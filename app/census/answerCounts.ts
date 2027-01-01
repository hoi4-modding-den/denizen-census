type AnswerRow = {
  answers: Record<string, unknown>;
};

export function countNoResponses(rows: AnswerRow[], questionId: string) {
  return rows.filter(({ answers }) => {
    const answer = answers[questionId];
    const values = Array.isArray(answer) ? answer : [answer];

    return !values.some(
      (value) =>
        (typeof value === "string" && value.trim() !== "") ||
        (typeof value === "number" && Number.isFinite(value)),
    );
  }).length;
}