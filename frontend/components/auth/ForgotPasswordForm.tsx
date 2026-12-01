"use client";

import { useState, type FormEvent } from "react";
import { FiMail } from "react-icons/fi";
import AuthFeedback from "@/components/auth/AuthFeedback";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { getEmailError } from "@/components/auth/validation";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string>();
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const emailError = getEmailError(email);
    setError(emailError);

    if (emailError) {
      setFeedback({
        type: "error",
        message: "Please enter a valid email address.",
      });
      return;
    }

    setFeedback({
      type: "success",
      message:
        "Demo validation passed. No reset email was sent because password recovery is not connected.",
    });
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="w-full space-y-5">
      <Input
        label="Email address"
        name="email"
        inputMode="email"
        type="email"
        autoComplete="email"
        placeholder="Enter your email address"
        leftIcon={<FiMail size={18} aria-hidden="true" />}
        value={email}
        error={error}
        onChange={(event) => {
          setEmail(event.target.value);
          setError(undefined);
          setFeedback(null);
        }}
        required
      />

      {feedback && <AuthFeedback {...feedback} />}

      <Button type="submit" fullWidth size="lg">
        Continue
      </Button>
    </form>
  );
}
