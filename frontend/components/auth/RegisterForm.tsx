"use client";

import { useState, type FormEvent } from "react";
import { FiMail, FiUser } from "react-icons/fi";
import AuthFeedback from "@/components/auth/AuthFeedback";
import PasswordInput from "@/components/auth/PasswordInput";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { getEmailError } from "@/components/auth/validation";

type RegisterField = "fullName" | "email" | "password" | "confirmPassword";
type RegisterErrors = Partial<Record<RegisterField, string>>;

export default function RegisterForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);

  function clearFieldErrors(...fields: RegisterField[]) {
    setErrors((current) => {
      const next = { ...current };
      fields.forEach((field) => delete next[field]);
      return next;
    });
    setFeedback(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: RegisterErrors = {};
    const emailError = getEmailError(email);

    if (!fullName.trim()) nextErrors.fullName = "Enter your full name.";
    if (emailError) nextErrors.email = emailError;
    if (password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters.";
    }
    if (!confirmPassword) {
      nextErrors.confirmPassword = "Confirm your password.";
    } else if (password !== confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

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
        "Demo validation passed. No account was created because registration is not connected.",
    });
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="w-full space-y-5">
      <Input
        label="Full name"
        name="fullName"
        type="text"
        autoComplete="name"
        maxLength={100}
        placeholder="Enter your full name"
        leftIcon={<FiUser size={18} aria-hidden="true" />}
        value={fullName}
        error={errors.fullName}
        onChange={(event) => {
          setFullName(event.target.value);
          clearFieldErrors("fullName");
        }}
        required
      />

      <Input
        label="Email address"
        name="email"
        inputMode="email"
        type="email"
        autoComplete="email"
        placeholder="Enter your email address"
        leftIcon={<FiMail size={18} aria-hidden="true" />}
        value={email}
        error={errors.email}
        onChange={(event) => {
          setEmail(event.target.value);
          clearFieldErrors("email");
        }}
        required
      />

      <PasswordInput
        name="password"
        placeholder="Create a password"
        autoComplete="new-password"
        value={password}
        error={errors.password}
        onChange={(value) => {
          setPassword(value);
          clearFieldErrors("password", "confirmPassword");
        }}
        required
      />

      <PasswordInput
        name="confirmPassword"
        label="Confirm password"
        placeholder="Re-enter your password"
        autoComplete="new-password"
        value={confirmPassword}
        error={errors.confirmPassword}
        onChange={(value) => {
          setConfirmPassword(value);
          clearFieldErrors("confirmPassword");
        }}
        required
      />

      {feedback && <AuthFeedback {...feedback} />}

      <Button type="submit" fullWidth size="lg">
        Create account
      </Button>
    </form>
  );
}
