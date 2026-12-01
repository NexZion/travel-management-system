type AuthFeedbackProps = {
  type: "error" | "success";
  message: string;
};

export default function AuthFeedback({ type, message }: AuthFeedbackProps) {
  return (
    <p
      role={type === "error" ? "alert" : "status"}
      aria-live={type === "error" ? "assertive" : "polite"}
      className={`rounded-lg px-3 py-2 text-sm ${
        type === "error"
          ? "bg-red-50 text-red-700"
          : "bg-emerald-50 text-emerald-700"
      }`}
    >
      {message}
    </p>
  );
}
