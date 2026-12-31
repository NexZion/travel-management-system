import { Compass } from "lucide-react";

type PublicBrowseStateProps = {
  title: string;
  description: string;
};

export default function PublicBrowseState({
  title,
  description,
}: PublicBrowseStateProps) {
  return (
    <section
      aria-live="polite"
      className="mx-auto flex min-h-80 max-w-2xl flex-col items-center justify-center rounded-2xl border border-sky-100 bg-white px-6 py-12 text-center shadow-sm"
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-sky-50 text-sky-600">
        <Compass aria-hidden="true" className="h-6 w-6" />
      </div>
      <h2 className="text-lg font-bold text-slate-900">{title}</h2>
      <p className="mt-2 max-w-lg text-sm leading-6 text-slate-600">
        {description}
      </p>
    </section>
  );
}
