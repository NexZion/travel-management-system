type XploreBrandProps = {
  inverse?: boolean;
  className?: string;
  size?: "default" | "large";
};

export default function XploreBrand({
  inverse = false,
  className = "",
  size = "default",
}: XploreBrandProps) {
  const isLarge = size === "large";

  return (
    <span
      className={`inline-flex items-center ${
        isLarge ? "gap-3" : "gap-2.5"
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className={`grid shrink-0 place-items-center bg-primary font-bold leading-none text-white ${
          isLarge
            ? "h-12 w-12 rounded-xl text-lg"
            : "h-8 w-8 rounded-lg text-sm"
        }`}
      >
        X
      </span>
      <span
        className={`${isLarge ? "text-[27px]" : "text-lg"} font-bold tracking-tight ${
          inverse ? "text-white" : "text-ink"
        }`}
      >
        Xplore
      </span>
    </span>
  );
}
