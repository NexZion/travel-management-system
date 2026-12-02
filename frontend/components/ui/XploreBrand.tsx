type XploreBrandProps = {
  inverse?: boolean;
  className?: string;
};

export default function XploreBrand({
  inverse = false,
  className = "",
}: XploreBrandProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span
        aria-hidden="true"
        className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary text-sm font-bold leading-none text-white"
      >
        X
      </span>
      <span
        className={`text-lg font-bold tracking-tight ${
          inverse ? "text-white" : "text-ink"
        }`}
      >
        Xplore
      </span>
    </span>
  );
}
