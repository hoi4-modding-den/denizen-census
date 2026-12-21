"use server"

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
    ADMIN_COOKIE,
    signAdminSession,
    verifyPassword,
} from "./access";

export async function loginAdmin(formData: FormData) {
    const password = String(formData.get("password") ?? "");

    if (!verifyPassword(password)) {
        redirect("/admin?error=invalid");
    }

    (await cookies()).set(ADMIN_COOKIE, signAdminSession(), {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge:
            Number(process.env.ADMIN_SESSION_HOURS ?? 8) * 60 * 60,
    });

    redirect("/admin");
}

export async function logoutAdmin() {
    (await cookies()).delete(ADMIN_COOKIE);
    redirect("/admin");
}