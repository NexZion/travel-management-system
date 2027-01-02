"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import SectionHead from "@/components/ui/SectionHead";

type PlanFieldProps = {
  label: string;
  id: string;
  value: string;
  onChange: (value: string) => void;
  options?: { value: string; label: string }[];
  type?: "date";
};

function PlanField({ label, id, value, onChange, options, type }: PlanFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold text-slate-700">{label}</label>
      {options ? (
        <select id={id} value={value} onChange={(event) => onChange(event.target.value)} className="field mt-1.5">
          {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      ) : (
        <input id={id} type={type} value={value} onChange={(event) => onChange(event.target.value)} className="field mt-1.5" />
      )}
    </div>
  );
}

export default function TripPlanner() {
  const t = useTranslations("landing.planner");
  const [vibe, setVibe] = useState<string | null>(null);
  const [form, setForm] = useState({
    tripType: "funTrip",
    startingLocation: "colombo",
    fromDate: "2026-10-12",
    toDate: "2026-10-19",
    personCount: "twoAdults",
    budget: "moderate",
  });
  const [status, setStatus] = useState("");
  const vibes = [
    { value: "dayOuts", label: t("dayOuts") },
    { value: "cityVisit", label: t("cityVisit") },
    { value: "camping", label: t("camping") },
    { value: "adventure", label: t("adventure") },
  ];

  const update = (field: keyof typeof form) => (value: string) => setForm((current) => ({ ...current, [field]: value }));

  function processSuggestions() {
    // Placeholder for the trip recommendation service.
    console.info("Trip planning request", { ...form, vibe });
    setStatus(t("status"));
  }

  return (
    <section className="container-x section" id="planner">
      <SectionHead label={t("label")} title={t("title")} text={t("description")} />
      <form onSubmit={(event) => { event.preventDefault(); processSuggestions(); }} className="card space-y-5 p-5 shadow-sm sm:p-6">
        <div className="grid gap-4 md:grid-cols-4">
          <PlanField label={t("tripType")} id="trip-type" value={form.tripType} onChange={update("tripType")} options={[
            { value: "funTrip", label: t("funTrip") },
            { value: "family", label: t("family") },
            { value: "honeymoon", label: t("honeymoon") },
            { value: "solo", label: t("solo") },
          ]} />
          <PlanField label={t("location")} id="starting-location" value={form.startingLocation} onChange={update("startingLocation")} options={[
            { value: "colombo", label: t("colombo") },
            { value: "kandy", label: t("kandy") },
            { value: "galle", label: t("galle") },
          ]} />
          <PlanField label={t("fromDate")} id="from-date" value={form.fromDate} onChange={update("fromDate")} type="date" />
          <PlanField label={t("toDate")} id="to-date" value={form.toDate} onChange={update("toDate")} type="date" />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <PlanField label={t("people")} id="person-count" value={form.personCount} onChange={update("personCount")} options={[
            { value: "twoAdults", label: t("twoAdults") },
            { value: "oneAdult", label: t("oneAdult") },
            { value: "threeAdults", label: t("threeAdults") },
            { value: "fourAdults", label: t("fourAdults") },
          ]} />
          <PlanField label={t("budget")} id="budget-range" value={form.budget} onChange={update("budget")} options={[
            { value: "moderate", label: t("moderate") },
            { value: "budget", label: t("budgetOption") },
            { value: "luxury", label: t("luxury") },
          ]} />
        </div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2" aria-label={t("travelStyle")}>
            {vibes.map((item) => (
              <button key={item.value} type="button" aria-pressed={vibe === item.value} onClick={() => setVibe(vibe === item.value ? null : item.value)} className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 ${vibe === item.value ? "bg-primary text-white" : "bg-primary/10 text-primary hover:bg-primary/20"}`}>{item.label}</button>
            ))}
          </div>
          <button type="submit" className="h-10 rounded-lg bg-primary px-6 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2">{t("process")}</button>
        </div>
        {status && <p role="status" className="text-xs font-medium text-primary">{status}</p>}
      </form>
    </section>
  );
}
