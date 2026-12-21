import { pool } from "@/app/db";

export type AdminQuestion = {
    id: string;
    type: "inputField" | "multipleChoice" | "radio" | "linearScale" | "dropdown" | "captcha";
    label: string;
    isPast?: boolean;
    mode?: "single" | "multiple";
    min?: number;
    max?: number;
    options?: Array<{ label: string; value: string }>;
};

export type AdminSection = {
    sectionId: string;
    sectionTitle: string;
    questions: AdminQuestion[];
};

export type AdminFilters = {
    year?: number;
    status?: "submitted" | "draft";
    search?: string;
    sort?: "submitted_at" | "updated_at" | "census_year";
    order?: "asc" | "desc";
    page: number;
    pageSize: number;
}

export async function getAdminYears() {
    const result = await pool.query(
        `SELECT DISTINCT census_year
         FROM census_submissions
         ORDER BY census_year DESC`,
    );
    return result.rows.map((row) => Number(row.census_year));
}

export async function getAdminSnapshot(year: number): Promise<AdminSection[]> {
    const result = await pool.query(
        `SELECT questions
         FROM census_forms
         WHERE census_year = $1`,
        [year],
    );

    if (!result.rows[0]?.questions) return [];

    const snapshot = result.rows[0].questions;
    if (
        Array.isArray(snapshot) &&
        snapshot.every((item) => item && typeof item === "object" && Array.isArray(item.questions))
    ) {
        return snapshot as AdminSection[];
    }

    if (Array.isArray(snapshot)) {
        return [{
            sectionId: "census",
            sectionTitle: `${year} Census`,
            questions: snapshot as AdminQuestion[],
        }];
    }

    return [];
}

export async function getAdminSnapshots(years: number[]) {
    if (years.length === 0) return new Map<number, AdminSection[]>();

    const result = await pool.query(
        `SELECT census_year, questions
         FROM census_forms
         WHERE census_year = ANY($1::integer[])`,
        [years],
    );

    const snapshots = new Map<number, AdminSection[]>();
    for (const row of result.rows) {
        const year = Number(row.census_year);
        const snapshot = row.questions;

        if (
            Array.isArray(snapshot) &&
            snapshot.every((item) => item && typeof item === "object" && Array.isArray(item.questions))
        ) {
            snapshots.set(year, snapshot as AdminSection[]);
        } else if (Array.isArray(snapshot)) {
            snapshots.set(year, [{
                sectionId: "census",
                sectionTitle: `${year} Census`,
                questions: snapshot as AdminQuestion[],
            }]);
        } else {
            snapshots.set(year, []);
        }
    }

    return snapshots;
}

export async function getAdminSubmittedAnswers(year: number) {
    const result = await pool.query(
        `SELECT census_identity, answers, submitted_at
         FROM census_submissions
         WHERE census_year = $1
           AND status = 'submitted'
         ORDER BY submitted_at DESC NULLS LAST`,
        [year],
    );

    return result.rows as Array<{
        census_identity: string;
        answers: Record<string, unknown>;
        submitted_at: string | null;
    }>;
}

export async function getAdminResponses(filters: AdminFilters) {
    const conditions: string[] = [];
    const values: unknown[] = [];

    if (filters.year) {
        values.push(filters.year);
        conditions.push(`census_year = $${values.length}`);
    }

    if (filters.status) {
        values.push(filters.status);
        conditions.push(`status = $${values.length}`);
    }

    if (filters.search?.trim()) {
        values.push(`%${filters.search.trim()}%`);
        conditions.push(
            `(answers::text ILIKE $${values.length} OR
            census_identity ILIKE $${values.length})`,
        );
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const sortable = new Set(["submitted_at", "updated_at", "census_year"]);
    const sort = sortable.has(filters.sort ?? "") ? filters.sort : "submitted_at";
    const order = filters.order === "asc" ? "ASC" : "DESC";
    const denominatorValues: unknown[] = [];
    let denominatorWhere = "";

    if (filters.year) {
        denominatorValues.push(filters.year);
        denominatorWhere = `WHERE census_year = $1`;
    }

    const [countResult, denominatorResult] = await Promise.all([
        pool.query(
            `SELECT count(*)::integer AS count
            FROM census_submissions
            ${where}`,
            values,
        ),
        pool.query(
            `SELECT count(*)::integer AS count
            FROM census_submissions
            ${denominatorWhere}`,
            denominatorValues,
        ),
    ]);
    
    values.push(filters.pageSize);
    const pageSizeIndex = values.length;

    values.push((filters.page - 1) * filters.pageSize);
    const offsetIndex = values.length;

    const result = await pool.query(
        `SELECT
            census_identity,
            census_year,
            answers,
            status,
            submitted_at,
            updated_at
        FROM census_submissions
        ${where}
        ORDER BY ${sort} ${order} NULLS LAST
        LIMIT $${pageSizeIndex} OFFSET $${offsetIndex}`,
        values,
    );

    return {
        rows: result.rows as Array<{
            census_identity: string;
            census_year: number;
            answers: Record<string, unknown>;
            status: "submitted" | "draft";
            submitted_at: string | null;
            updated_at: string;
        }>,
        total: countResult.rows[0].count as number,
        denominatorTotal: filters.year || filters.search?.trim()
            ? denominatorResult.rows[0].count as number
            : undefined,
    };
}