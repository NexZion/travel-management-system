"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { FiArrowRight } from "react-icons/fi";
import api, { extractApiError } from "@/lib/api";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import PasswordInput from "@/components/auth/PasswordInput";
import AuthOptionsRow from "@/components/auth/AuthOptionsRow";
import SocialLoginButtons from "@/components/auth/SocialLoginButtons";

export default function LoginForm({ registered }: { registered: boolean }) {
  const t = useTranslations("auth.login");
  const fields = useTranslations("auth.register");
  const router = useRouter();
  const [rememberMe, setRememberMe] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(
    registered ? t("registeredNotice") : "",
  );
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!email.trim() || !password) {
      setError(t("required"));
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError(t("invalidEmail"));
      return;
    }

    try {
      setIsLoading(true);
      const response = await api.post("/auth/login", {
        email: email.trim(),
        password,
      });

      localStorage.setItem("access_token", response.data.access_token);
      localStorage.setItem("refresh_token", response.data.refresh_token);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      router.push("/dashboard");
    } catch (err: unknown) {
      const message = extractApiError(err, t("invalidCredentials"));
      setError(message === "Invalid email or password." ? t("invalidCredentials") : message);
      if (message === "Please verify your email first") {
        setNotice(t("verificationNotice"));
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-4">
      <Input
        name="email"
        inputMode="email"
        type="email"
        autoComplete="email"
        placeholder={fields("email")}
        aria-label={fields("email")}
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        required
      />

      <PasswordInput
        name="password"
        autoComplete="current-password"
        showLeftIcon={false}
        value={password}
        onChange={setPassword}
        required
      />

      <AuthOptionsRow
        rememberMe={rememberMe}
        onRememberMeChange={setRememberMe}
      />

      {notice && (
        <p role="status" className="rounded-xl bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700">
          {notice}
        </p>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <Button
        type="submit"
        fullWidth
        size="lg"
        disabled={isLoading}
        className="gap-2"
      >
        <span>{isLoading ? t("signingIn") : t("continue")}</span>
        <FiArrowRight size={17} aria-hidden="true" />
      </Button>

      <div className="pt-2 text-center">
        <span className="text-[11px] font-medium tracking-wider text-slate-400">
          {t("orContinue")}
        </span>
      </div>

      <SocialLoginButtons
        onGoogleClick={() => setError(t("googleUnavailable"))}
        onAppleClick={() => setError(t("appleUnavailable"))}
      />
    </form>
  );
}
