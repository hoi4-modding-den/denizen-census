import type { MetadataRoute } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://den.greenbueller.com";

export default function robots(): MetadataRoute.Robots {
    return {
        rules: {
            userAgent: "*",
            allow: "/",
            disallow: [
                "/api",
                "/admin",
                "/sign-in",
                "/settings",
                "/census/history",
            ],
        },
        sitemap: `${siteUrl}/sitemap.xml`,
    };
}