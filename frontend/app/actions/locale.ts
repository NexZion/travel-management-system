"use server";

import { cookies } from "next/headers";
import { isAppLocale, LOCALE_COOKIE } from "@/i18n/locales";

export async function setLocalePreference(locale: string) {
  if (!isAppLocale(locale)) {
    throw new Error("Unsupported locale");
  }

  const cookieStore = await cookies();
  cookieStore.set(LOCALE_COOKIE, locale, {
    httpOnly: true,
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
}
