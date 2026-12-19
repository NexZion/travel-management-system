"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import AuthFeedback from "@/components/auth/AuthFeedback";
import PasswordInput from "@/components/auth/PasswordInput";
import AuthOptionsRow from "@/components/auth/AuthOptionsRow";
import SocialLoginButtons from "@/components/auth/SocialLoginButtons";
import { getEmailError } from "@/components/auth/validation";

type LoginErrors = {
  email?: string;
  password?: string;
};

export default function LoginForm() {
  const [rememberMe, setRememberMe] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<LoginErrors>({});
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: LoginErrors = {};
    const emailError = getEmailError(email);

    if (emailError) nextErrors.email = emailError;
    if (!password) nextErrors.password = "Enter your password.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setFeedback({
        type: "error",
        message: "Please correct the highlighted fields.",
      });
      return;
    }

    setFeedback({
      type: "success",
      message:
        "Demo validation passed. No account was signed in because authentication is not connected.",
    });
  }

  function clearFieldError(field: keyof LoginErrors) {
    setErrors((current) => {
      const next = { ...current };
      delete next[field];
      return next;
    });
    setFeedback(null);
  }

  function showProviderNotice(provider: "Google" | "Apple") {
    setFeedback({
      type: "error",
      message: `${provider} sign-in is unavailable in this frontend demo.`,
    });
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="w-full">
      <div className="space-y-6">
        <Input
          label=""
          name="email"
          aria-label="Email Address"
          inputMode="email"
          type="email"
          autoComplete="email"
          placeholder="Email Address"
          containerStyle={{
            minHeight: 62,
            borderRadius: 16,
            borderColor: "#D7E9F2",
            paddingInline: 24,
          }}
          value={email}
          error={errors.email}
          onChange={(event) => {
            setEmail(event.target.value);
            clearFieldError("email");
          }}
          required
        />

        <PasswordInput
          name="password"
          label=""
          ariaLabel="Password"
          showLabel={false}
          showLockIcon={false}
          visibilityIconWhenHidden="eye-off"
          visibilityIconSize={16}
          controlStyle={{
            minHeight: 62,
            borderRadius: 16,
            borderColor: "#D7E9F2",
            paddingInline: 24,
          }}
          placeholder="Password"
          autoComplete="current-password"
          value={password}
          error={errors.password}
          onChange={(value) => {
            setPassword(value);
            clearFieldError("password");
          }}
          required
        />
      </div>

      <div className="mt-6">
        <AuthOptionsRow
          rememberMe={rememberMe}
          onRememberMeChange={setRememberMe}
        />
      </div>

      {feedback && (
        <div className="mt-5">
          <AuthFeedback {...feedback} />
        </div>
      )}

      <Button
        type="submit"
        fullWidth
        size="lg"
        className="mt-8"
        style={{ minHeight: 64, borderRadius: 16 }}
      >
        Continue to Xplore
        <ArrowRight size={16} aria-hidden="true" />
      </Button>

      <div className="mt-10 flex items-center gap-3">
        <div className="h-px flex-1 bg-slate-200" />
        <span className="text-xs text-slate-400">OR CONTINUE WITH</span>
        <div className="h-px flex-1 bg-slate-200" />
      </div>

      <div className="mt-8">
        <SocialLoginButtons
          onGoogleClick={() => showProviderNotice("Google")}
          onAppleClick={() => showProviderNotice("Apple")}
        />
      </div>
    </form>
  );
}
