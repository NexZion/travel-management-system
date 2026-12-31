"use client";

import { Route, Users, Send, Inbox } from "lucide-react";
import PlanTripButton from "@/components/ui/PlanTripButton";
import type { TripsDashboardSummary } from "@/lib/trips-api";

interface WelcomeStatsProps {
  firstName?: string;
  summary?: TripsDashboardSummary;
  loading?: boolean;
}

export default function WelcomeStats({
  firstName = "Traveler",
  summary,
  loading = false,
}: WelcomeStatsProps) {
  const pad = (n: number) => String(n).padStart(2, "0");

  const stats = [
    {
      title: "My active trips",
      value: loading ? "–" : pad(summary?.activeCount ?? 0),
      subtext: loading
        ? "Loading..."
        : `${summary?.pastCount ?? 0} completed · ${summary?.publishedCount ?? 0} published`,
      icon: Route,
    },
    {
      title: "Joined trips",
      value: loading ? "–" : pad(summary?.joinedCount ?? 0),
      subtext: "Group adventures",
      icon: Users,
    },
    {
      title: "My pending requests",
      value: loading ? "–" : pad(summary?.pendingJoinRequestsCount ?? 0),
      subtext: "Waiting for host approval",
      icon: Send,
    },
    {
      title: "Incoming requests",
      value: loading ? "–" : pad(summary?.incomingJoinRequestsCount ?? 0),
      subtext: "On your published trips",
      icon: Inbox,
    },
  ];

  return (
    <section className="space-y-6">
      {/* 1. Header Area */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold tracking-wider text-sky-500 uppercase">
            YOUR TRAVEL SPACE
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mt-0.5 tracking-tight">
            Ayubowan, {firstName}. Where to next?
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
            A little inspiration, a smarter plan, and a whole island waiting for
            you.
          </p>
        </div>

        {/* Plan new trip button -> /app/trips/new */}
        <div>
          <PlanTripButton />
        </div>
      </div>

      {/* 2. Quick Stats Grid (Exact 4-Card Design) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((item, index) => {
          const Icon = item.icon;
          return (
            <div
              key={index}
              className="bg-white rounded-[22px] p-5 border border-sky-100 shadow-2xs hover:shadow-xs transition"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11.5px] font-semibold text-slate-700">
                  {item.title}
                </span>
                <Icon className="w-4 h-4 text-sky-500 stroke-[2]" />
              </div>

              <div className="mt-3.5 flex items-baseline gap-2.5">
                <span className="text-3xl font-bold text-slate-900 tracking-tight">
                  {item.value}
                </span>
                <span className="text-[11px] font-medium text-slate-400">
                  {item.subtext}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
