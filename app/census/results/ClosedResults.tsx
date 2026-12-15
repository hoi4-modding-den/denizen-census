import Link from "next/link";
import { redirect } from "next/navigation";
import { Paper, Stack, Typography } from "@mui/material";
import { connection } from "next/server";
import { auth, getCensusIdentity } from "../../../auth";
import { pool } from "../../db";

export default async function ClosedResults() {
    await connection();

    const session = await auth();

    if (!getCensusIdentity(session)) {
        redirect("/");
    }

    const { rows } = await pool.query(
        `SELECT census_year, closes_at
        FROM census_forms
        WHERE closes_at <= now()
        ORDER BY census_year DESC`,
    );

    if (rows.length === 0) {
        return (
            <Typography color="text.secondary">
                No closed censuses are available.
            </Typography>
        );
    }

    return (
        <Stack spacing={2}>
            {rows.map((row) => (
                <Link
                    key={row.census_year}
                    href={`/census/results/${row.census_year}`}
                    style={{ color: "inherit", textDecoration: "none" }}
                >
                    <Paper variant="outlined" sx={{ p: 3 }}>
                        <Typography variant="h5">
                            {row.census_year} Census
                        </Typography>
                    </Paper>
                </Link>
            ))}
        </Stack>
    );
}