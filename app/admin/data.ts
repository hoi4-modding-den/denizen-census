import { pool } from "@/app/db";

export type AdminFilters = {
    year?: number;
    status?: "submitted" | "draft";
    search?: string;
    sort?: "submitted_at" | "updated_at" | "census_year";
    order?: "asc" | "desc";
    page: number;
    pageSize: number;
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
    const countResult = await pool.query(
        `SELECT count(*)::integer AS count
        FROM census_submissions
        ${where}`,
        values,
    );
    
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
    };
}