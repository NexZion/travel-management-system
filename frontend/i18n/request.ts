import { cookies } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import {
  DEFAULT_LOCALE,
  isAppLocale,
  LOCALE_COOKIE,
  type AppLocale,
} from "./locales";

type MessageTree = {
  [key: string]: string | MessageTree;
};

function isMessageTree(value: unknown): value is MessageTree {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every(
      (entry) => typeof entry === "string" || isMessageTree(entry),
    )
  );
}

function mergeMessages(
  base: MessageTree,
  translated: MessageTree,
): MessageTree {
  const merged: MessageTree = { ...base };

  for (const [key, value] of Object.entries(translated)) {
    const baseValue = merged[key];
    merged[key] =
      isMessageTree(baseValue) && isMessageTree(value)
        ? mergeMessages(baseValue, value)
        : value;
  }

  return merged;
}

const messageLoaders: Record<AppLocale, () => Promise<MessageTree>> = {
  en: async () => (await import("../messages/en.json")).default,
  si: async () => (await import("../messages/si.json")).default,
  ta: async () => (await import("../messages/ta.json")).default,
};

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get(LOCALE_COOKIE)?.value;
  const locale = isAppLocale(cookieLocale) ? cookieLocale : DEFAULT_LOCALE;
  const [englishMessages, localeMessages] = await Promise.all([
    messageLoaders.en(),
    messageLoaders[locale](),
  ]);

  return {
    locale,
    messages: mergeMessages(englishMessages, localeMessages),
  };
});
