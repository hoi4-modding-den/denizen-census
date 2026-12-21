import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "denizen_admin_session";

export function verifyPassword(val: string) {
    const password = process.env.ADMIN_PASSWORD;
    if (!password) return false;

    const actual = createHmac("sha256", "admin-password").update(val).digest();

    const expected = createHmac("sha256", "admin-password").update(password).digest();

    return timingSafeEqual(actual, expected);
}

export function signAdminSession() {
    const secret = process.env.AUTH_SECRET;
    if (!secret) throw new Error("AUTH_SECRET is required");

    const payload = Buffer.from(JSON.stringify({ expiresAt: Date.now() + Number(process.env.ADMIN_SESSION_HOURS ?? 8) *60 * 60 * 1000 })).toString("base64url");

    const signature = createHmac("sha256", secret).update(payload).digest("base64url");

    return `${payload}.${signature}`;
}

export async function isAdmin() {
    const jar = await cookies();
    const val = jar.get(ADMIN_COOKIE)?.value;
    if (!val) return false;

    const secret = process.env.AUTH_SECRET;
    if (!secret) return false;

    const [payload, signature] = val.split(".");
    if (!payload || !signature) return false;

    const expected = createHmac("sha256", secret).update(payload).digest("base64url");
    
    const signatureBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expected);

    if (
        signatureBuffer.length !== expectedBuffer.length ||
        !timingSafeEqual(signatureBuffer, expectedBuffer)
    ) return false;

    try {
        const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf-8"));

        return (
            typeof session.expiresAt === "number" &&
            session.expiresAt > Date.now()
        );
    } catch {
        return false;
    }
}