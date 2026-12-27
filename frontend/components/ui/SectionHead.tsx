type SectionHeadProps = {
  label: string;
  title: string;
  text?: string;
  variant?: "default" | "landing" | "landing-heading-only";
};

export default function SectionHead({
  label,
  title,
  text,
  variant = "default",
}: SectionHeadProps) {
  const isLanding = variant !== "default";
  const containerClass =
    variant === "default"
      ? "mb-8 max-w-3xl"
      : variant === "landing-heading-only"
        ? "mb-10 max-w-none"
        : "mb-8 max-w-none";

  return (
    <div className={containerClass}>
      <p className="text-xs font-semibold text-primary">{label}</p>
      <h2 className={`${isLanding ? "mt-7" : "mt-2"} text-3xl font-bold tracking-tight md:text-4xl`}>
        {title}
      </h2>
      {text && (
        <p className={`${isLanding ? "mt-8" : "mt-3"} text-sm text-muted md:text-base`}>
          {text}
        </p>
      )}
    </div>
  );
}
