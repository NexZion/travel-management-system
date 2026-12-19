"use client";

import { useRouter } from "next/navigation";
import api, { extractApiError } from "@/lib/api";

import { useState, type FormEvent } from "react";
import { FiArrowRight } from "react-icons/fi";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import PasswordInput from "@/components/auth/PasswordInput";
import SocialLoginButtons from "@/components/auth/SocialLoginButtons";

export default function RegisterForm() {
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
      setError("Full name must be at least 3 characters.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!phone.trim()) {
      setError("Please enter your phone number.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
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
      setError(extractApiError(err, "Registration failed. Please try again."));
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
        placeholder="Full Name"
        value={fullName}
        onChange={(event) => setFullName(event.target.value)}
        required
      />

      <Input
        name="email"
        inputMode="email"
        type="email"
        autoComplete="email"
        placeholder="Email Address"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        required
      />

      <Input
        name="phone"
        inputMode="tel"
        type="tel"
        autoComplete="tel"
        placeholder="Phone Number"
        value={phone}
        onChange={(event) => setPhone(event.target.value)}
        required
      />

      <PasswordInput
        name="password"
        placeholder="Password (min 8 characters)"
        autoComplete="new-password"
        showLeftIcon={false}
        value={password}
        onChange={setPassword}
        required
      />

      <PasswordInput
        name="confirmPassword"
        placeholder="Confirm Password"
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
          {isLoading ? "Creating Account..." : "Create Xplore Account"}
        </span>
        <FiArrowRight size={17} aria-hidden="true" />
      </Button>

      <div className="pt-2 text-center">
        <span className="text-[11px] font-medium tracking-wider text-slate-400">
          OR CONTINUE WITH
        </span>
      </div>

      <SocialLoginButtons
        onGoogleClick={() => setError("Google sign-up is not connected yet.")}
        onAppleClick={() => setError("Apple sign-up is not connected yet.")}
      />
    </form>
  );
}
