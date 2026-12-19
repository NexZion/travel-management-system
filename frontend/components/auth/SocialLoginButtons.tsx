
"use client";

import { FaApple, FaGoogle } from "react-icons/fa";

type SocialLoginButtonsProps = {
  onGoogleClick?: () => void;
  onAppleClick?: () => void;
  disabled?: boolean;
};

export default function SocialLoginButtons({
  onGoogleClick,
  onAppleClick,
  disabled = false,
}: SocialLoginButtonsProps) {
  return (
    <div className="grid w-full grid-cols-2 gap-3">
      <button
        type="button"
        onClick={onGoogleClick}
        disabled={disabled}
        className="flex min-h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-slate-100 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <FaGoogle size={16} aria-hidden="true" />
        <span>Google</span>
      </button>

      <button
        type="button"
        onClick={onAppleClick}
        disabled={disabled}
        className="flex min-h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-slate-100 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <FaApple size={18} aria-hidden="true" />
        <span>Apple</span>
      </button>
    </div>
  );
}
