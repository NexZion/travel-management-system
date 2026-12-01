const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function getEmailError(email: string) {
  const trimmedEmail = email.trim();

  if (!trimmedEmail) return "Enter your email address.";
  if (!EMAIL_PATTERN.test(trimmedEmail)) return "Enter a valid email address.";

  return undefined;
}
