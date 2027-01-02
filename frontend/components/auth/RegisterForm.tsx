"use client";

import { useRouter } from "next/navigation";
import api, { extractApiError } from "@/lib/api";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { FiArrowRight } from "react-icons/fi";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import PasswordInput from "@/components/auth/PasswordInput";
import SocialLoginButtons from "@/components/auth/SocialLoginButtons";

export default function RegisterForm() {
  const t = useTranslations("auth.register");
  const common = useTranslations("auth.common");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (fullName.trim().length < 3) {
      setError(t("fullNameShort"));
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError(t("invalidEmail"));
      return;
    }

    if (!phone.trim()) {
      setError(t("phoneRequired"));
      return;
    }

    if (password.length < 8) {
      setError(t("passwordShort"));
      return;
    }

    if (password !== confirmPassword) {
      setError(t("passwordMismatch"));
      return;
    }

    try {
      setIsLoading(true);
      await api.post("/auth/register", {
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      });

      router.push("/login?registered=1");
    } catch (err: unknown) {
      setError(extractApiError(err, t("failed")));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-4">
      <Input
        name="full_name"
        type="text"
        autoComplete="name"
        placeholder={t("fullName")}
        aria-label={t("fullName")}
        value={fullName}
        onChange={(event) => setFullName(event.target.value)}
        required
      />

      <Input
        name="email"
        inputMode="email"
        type="email"
        autoComplete="email"
        placeholder={t("email")}
        aria-label={t("email")}
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        required
      />

      <Input
        name="phone"
        inputMode="tel"
        type="tel"
        autoComplete="tel"
        placeholder={t("phone")}
        aria-label={t("phone")}
        value={phone}
        onChange={(event) => setPhone(event.target.value)}
        required
      />

      <PasswordInput
        name="password"
        placeholder={t("password")}
        autoComplete="new-password"
        showLeftIcon={false}
        value={password}
        onChange={setPassword}
        required
      />

      <PasswordInput
        name="confirmPassword"
        placeholder={t("confirmPassword")}
        autoComplete="new-password"
        showLeftIcon={false}
        value={confirmPassword}
        onChange={setConfirmPassword}
        required
      />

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
        <span>
          {isLoading ? t("creating") : t("createAccount")}
        </span>
        <FiArrowRight size={17} aria-hidden="true" />
      </Button>

      <div className="pt-2 text-center">
        <span className="text-[11px] font-medium tracking-wider text-slate-400">
          {common("orContinue")}
        </span>
      </div>

      <SocialLoginButtons
        onGoogleClick={() => setError(t("googleUnavailable"))}
        onAppleClick={() => setError(t("appleUnavailable"))}
      />
    </form>
  );
}
