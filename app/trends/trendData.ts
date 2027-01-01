type Question = {
    id: string;
    label: string;
    type: string;
    min?: number;
    max?: number;
    options?: Array<{ id?: string; label: string; value: string }>;
};

type Submission = {
    answers: Record<string, unknown>;
    submitted_at: string | Date | null;
}

const MIN_VISIBLE_COUNT = 5;

export function buildCensusTrendData(
    questions: Question[],
    submissions: Submission[],
    minVisCount = MIN_VISIBLE_COUNT,
) {
    const trendQuestions = questions.flatMap((q) => {
        if (q.type === "linearScale" && typeof q.min === "number" && typeof q.max === "number") {
            return [{
                id: q.id,
                label: q.label,
                categories: Array.from({ length: q.max - q.min + 1 }, (_, i) => {
                    const value = String(q.min! + i);
                    return { id: value, label: value };
                }),
            }];
        }

        if (
            !["radio", "multipleChoice", "dropdown"].includes(q.type) ||
            !q.options?.length
        ) {
            return [];
        }

        return [{
            id: q.id,
            label: q.label,
            categories: q.options.map((option) => ({
                id: option.value,
                label: option.label,
            })),
        }];
    });

    const countryCounts = new Map<string, number>();

    for (const s of submissions) {
        const answer = s.answers.country;
        if (typeof answer !== "string" || !answer.trim()) continue;

        countryCounts.set(answer, (countryCounts.get(answer) ?? 0) + 1);
    }

    const visibleQuestions = trendQuestions
        .map((q) => {
            if (q.id !== "country") return q;

            return {
                ...q,
                categories: q.categories.filter((c) => 
                    (countryCounts.get(c.id) ?? 0) >= minVisCount),
            };
        })
        .filter((q) => q.categories.length > 0);

    const buckets = new Map<string, { submissions: number, counts: Record<string, number> }>();

    for (const s of submissions) {
        if (!s.submitted_at) continue;

        const date = new Date(s.submitted_at);
        if (Number.isNaN(date.getTime())) continue;

        const week = new Date(Date.UTC(
            date.getUTCFullYear(),
            date.getUTCMonth(),
            date.getUTCDate(),
        ));

        week.setUTCDate(week.getUTCDate() - ((week.getUTCDay() + 6) % 7));
        const bucket = week.toISOString().slice(0, 10);

        const point = buckets.get(bucket) ?? { submissions: 0, counts: {} };
        point.submissions ++;

        for (const q of visibleQuestions) {
            const answer = s.answers[q.id];
            const val = new Set(
                (Array.isArray(answer) ? answer : [answer])
                    .filter((x): x is string | number => typeof x === "string" || typeof x === "number")
                    .map(String),
            );

            for (const c of q.categories) {
                if (!val.has(c.id)) continue;
                const key = `${q.id}::${c.id}`;
                point.counts[key] = (point.counts[key] ?? 0) + 1;
            }
        }

        buckets.set(bucket, point);
    }

    const trends = [...buckets.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([bucket, point]) => {
            const counts: Record<string, number | null> = {};

            for (const q of visibleQuestions) {
                for (const c of q.categories) {
                    const key = `${q.id}::${c.id}`;
                    const count = point.counts[key] ?? 0;
                    counts[key] = count === 0 ? 0 : count >= minVisCount ? count : null;
                }
            }

            return {
                bucket,
                submissions:
                    point.submissions < minVisCount ? null : point.submissions,
                ...counts,
            };
        });

    return { questions: visibleQuestions, trends };
}