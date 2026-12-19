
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
    <div className="grid w-full grid-cols-2 gap-4">
      <button
        type="button"
        onClick={onGoogleClick}
        disabled={disabled}
        className="flex min-h-[60px] w-full items-center justify-center gap-3 border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        style={{ borderColor: "#D7E9F2", borderRadius: 16 }}
      >
        <FaGoogle size={17} aria-hidden="true" />
        <span>Google</span>
      </button>

      <button
        type="button"
        onClick={onAppleClick}
        disabled={disabled}
        className="flex min-h-[60px] w-full items-center justify-center gap-3 border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        style={{ borderColor: "#D7E9F2", borderRadius: 16 }}
      >
        <FaApple size={19} aria-hidden="true" />
        <span>Apple</span>
      </button>
    </div>
  );
}
