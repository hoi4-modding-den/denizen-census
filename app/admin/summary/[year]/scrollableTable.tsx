"use client";

import { alpha, TableContainer } from "@mui/material";
import type { ReactNode } from "react";

export default function ScrollableTable({
    children,
    maxHeight,
}: {
    children: ReactNode;
    maxHeight: number;
}) {
    return (
        <TableContainer
            sx={{
                position: "relative",
                maxHeight,
                overflowY: "auto",

                "&::before": {
                    content: '""',
                    position: "absolute",
                    inset: "0 auto 0 0",
                    width: "24px",
                    zIndex: 3,
                    pointerEvents: "none",
                    backdropFilter: "blur(4px)",
                    WebkitMaskImage:
                        "linear-gradient(to right, transparent 0, black 100%)",
                },
                "&::after": {
                    content: '""',
                    position: "absolute",
                    inset: "0 0 0 auto",
                    width: "24px",
                    zIndex: 3,
                    pointerEvents: "none",
                    backdropFilter: "blur(4px)",
                    WebkitMaskImage:
                        "linear-gradient(to left, transparent 0, black 100%)",
                },
            }}
        >
            {children}
        </TableContainer>
    );
}