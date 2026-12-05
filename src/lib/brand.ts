export const BRAND = process.env.NEXT_PUBLIC_BRAND_NAME || "Veilleuse";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
export const SLOGAN = "Dans les moments difficiles, la solidarité fait toute la différence.";
export const SITE_HOST = SITE_URL.replace(/^https?:\/\//, "");
