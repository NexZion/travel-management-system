
"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import Checkbox from "@/components/ui/Checkbox";

type AuthOptionsRowProps = {
  rememberMe?: boolean;
  onRememberMeChange?: (checked: boolean) => void;
  showRememberMe?: boolean;
};

export default function AuthOptionsRow({
  rememberMe = false,
  onRememberMeChange,
  showRememberMe = true,
}: AuthOptionsRowProps) {
  const t = useTranslations("auth.common");

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      {showRememberMe ? (
        <Checkbox
          name="rememberMe"
          label={t("remember")}
          checked={rememberMe}
          onChange={(event) =>
            onRememberMeChange?.(event.target.checked)
          }
        />
      ) : (
        <span />
      )}

      <Link
        href="/forgot-password"
        className="text-xs font-medium text-sky-500 transition-colors hover:text-sky-600"
      >
        {t("forgot")}
      </Link>
    </div>
  );
}
