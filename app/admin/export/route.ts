import { NextResponse } from "next/server";
import { pool } from "@/app/db";
import { isAdmin } from "../access";

export async function GET(request: Request) {
    if (!(await isAdmin())) {
        return NextResponse.redirect(new URL("/admin", request.url));
    }

    const url = new URL(request.url);
    const yearValue = url.searchParams.get("year");
    const status = url.searchParams.get("status");
    const search = url.searchParams.get("search")?.trim();

    const conditions: string[] = [];
    const values: unknown[] = [];

    if (yearValue && /^\d+$/.test(yearValue)) {
        values.push(Number(yearValue));
        conditions.push(`census_year = $${values.length}`);
    }

    if (status === "submitted" || status === "draft") {
        values.push(status);
        conditions.push(`status = $${values.length}`);
    }

    if (search) {
        values.push(`%${search}%`);
        conditions.push(
            `(answers::text ILIKE $${values.length} OR
            census_identity ILIKE $${values.length})`,
        );
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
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
        ORDER BY submitted_at DESC`,
        values,
    );

    const escape = (value: unknown) =>
    `"${String(value ?? "").replaceAll('"', '""')}"`;

    const lines = [
        [
            "census_identity",
            "census_year",
            "status",
            "submitted_at",
            "updated_at",
            "answers",
        ].map(escape).join(","),
    ];

    for (const row of result.rows) {
        lines.push([
            row.census_identity,
            row.census_year,
            row.status,
            row.submitted_at,
            row.updated_at,
            JSON.stringify(row.answers),
        ].map(escape).join(","));
    }

    return new NextResponse(lines.join("\n"), {
        headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": `attachment; filename="census_submissions.csv"`,
            "Cache-Control": "no-store",
        },
    });
}