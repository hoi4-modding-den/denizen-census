"use client";

import { useState} from "react";
import { usePathname, useRouter } from "next/navigation";
import { Alert, Snackbar } from "@mui/material";

export default function CensusNotice({ notice }: { notice?: string }) {
    const [open, setOpen] = useState(notice === "modified");
    const pathname = usePathname();
    const router = useRouter();

    if (notice !== "modified") return null;

    function close() {
        setOpen(false);
        router.replace(pathname, { scroll: false });
    }

    return (
        <Snackbar
            open={open}
            autoHideDuration={6000}
            onClose={close}
            anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        >
            <Alert onClose={close} severity="success" sx={{ width: "100%" }}>
                You are now modifying your previous submission. It will be resubmitted when you hit Submit at the end.
            </Alert>
        </Snackbar>
    )
}