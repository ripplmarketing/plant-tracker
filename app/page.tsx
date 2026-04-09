"use client";

import { useState, useEffect, useCallback } from "react";
import { PLANTS, type Plant, type WateringRecord } from "./plants";

const APPS_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbzhM_YgnXx7zs1JE0Yu-PtJLLcAWtQ6EblSH4ZlhEcVqGkX3zkeIwovK-AaPcotlmAV/exec";

type Status = "overdue" | "never" | "soon" | "good";

interface PlantWithStatus extends Plant {
  lastWatered: string | null;
  nextWater: string | null;
  status: Status;
  daysUntil: number;
  progress: number;
}

function daysBetween(a: Date, b: Date) {
  return Math.floor((b.getTime() - a.getTime()) / 86400000);
}

function formatDate(iso: string) {
  const d = new Date(iso + "T12:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function computeStatus(
  plant: Plant,
  lastWatered: string | null
): Omit<PlantWithStatus, keyof Plant> {
  if (!lastWatered) {
    return { lastWatered: null, nextWater: null, status: "never", daysUntil: -999, progress: 1 };
  }
  const last = new Date(lastWatered + "T12:00:00");
  const today = new Date(todayISO() + "T12:00:00");
  const daysSince = daysBetween(last, today);
  const daysUntil = plant.interval - daysSince;
  const nextDate = new Date(last);
  nextDate.setDate(nextDate.getDate() + plant.interval);
  const nextWater = nextDate.toISOString().slice(0, 10);
  const progress = Math.min(1, Math.max(0, daysSince / plant.interval));

  let status: Status;
  if (daysUntil <= 0) status = "overdue";
  else if (daysUntil <= 2) status = "soon";
  else status = "good";

  return { lastWatered, nextWater, status, daysUntil, progress };
}

function statusOrder(s: Status): number {
  switch (s) {
    case "overdue": return 0;
    case "never": return 1;
    case "soon": return 2;
    case "good": return 3;
  }
}

function StatusBadge({ status }: { status: Status }) {
  const map = {
    overdue: { label: "Needs water", cls: "bg-red-50 text-red-600 border-red-100" },
    never: { label: "Not yet watered", cls: "bg-red-50 text-red-600 border-red-100" },
    soon: { label: "Soon", cls: "bg-amber-50 text-amber-600 border-amber-100" },
    good: { label: "Good", cls: "bg-emerald-50 text-emerald-600 border-emerald-100" },
  };
  const s = map[status];
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${s.cls}`}>
      {s.label}
    </span>
  );
}

function ProgressBar({ progress, status }: { progress: number; status: Status }) {
  const colorMap = {
    overdue: "bg-red-400",
    never: "bg-red-400",
    soon: "bg-amber-400",
    good: "bg-emerald-400",
  };
  return (
    <div className="w-full h-1 rounded-full bg-black/[0.04] overflow-hidden">
      <div
        className={`h-full rounded-full transition-all duration-500 ${colorMap[status]}`}
        style={{ width: `${progress * 100}%` }}
      />
    </div>
  );
}

function CarePanel({ plant }: { plant: Plant }) {
  const sections = [
    { label: "Water", icon: "💧", text: plant.care.water },
    { label: "Light", icon: "☀️", text: plant.care.light },
    { label: "Humidity", icon: "💨", text: plant.care.humidity },
    { label: "Tips", icon: "💡", text: plant.care.tips },
  ];
  return (
    <div className="mt-4 space-y-3 text-sm border-t border-card-border pt-4">
      {sections.map((s) => (
        <div key={s.label}>
          <div className="flex items-center gap-1.5 mb-1">
            <span className="text-xs">{s.icon}</span>
            <span className="font-medium text-foreground/80 text-xs uppercase tracking-wide">
              {s.label}
            </span>
          </div>
          <p className="text-foreground/60 leading-relaxed">{s.text}</p>
        </div>
      ))}
      <div
        className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium ${
          plant.care.toxic
            ? "bg-red-50 text-red-700 border border-red-100"
            : "bg-emerald-50 text-emerald-700 border border-emerald-100"
        }`}
      >
        <span>{plant.care.toxic ? "⚠️" : "✅"}</span>
        <span>{plant.care.toxicNote}</span>
      </div>
    </div>
  );
}

function PlantCard({
  plant,
  onWater,
  logging,
}: {
  plant: PlantWithStatus;
  onWater: (name: string) => void;
  logging: boolean;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className="bg-card-bg border border-card-border rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow duration-200"
    >
      <div
        className="flex items-center gap-3 cursor-pointer select-none"
        onClick={() => setExpanded(!expanded)}
      >
        {/* Thumbnail */}
        <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 bg-emerald-50 relative">
          <div className="absolute inset-0 flex items-center justify-center text-xl">🌱</div>
          <img
            src={plant.photo}
            alt=""
            className="w-full h-full object-cover relative z-10"
            loading="lazy"
          />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="font-semibold text-foreground text-[15px] truncate">{plant.name}</h2>
            <StatusBadge status={plant.status} />
          </div>
          <div className="flex items-center gap-3 mt-1 text-[11px] text-muted font-mono">
            <span>
              {plant.lastWatered
                ? `Last: ${formatDate(plant.lastWatered)}`
                : "Never watered"}
            </span>
            {plant.nextWater && <span>Next: {formatDate(plant.nextWater)}</span>}
          </div>
          <div className="mt-2">
            <ProgressBar progress={plant.progress} status={plant.status} />
          </div>
        </div>

        {/* Water button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onWater(plant.name);
          }}
          disabled={logging}
          className="flex-shrink-0 w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 hover:bg-emerald-100 active:scale-95 transition-all duration-150 flex items-center justify-center text-lg disabled:opacity-40 border border-emerald-100"
          aria-label={`Water ${plant.name}`}
        >
          💧
        </button>
      </div>

      {/* Expandable care panel */}
      {expanded && <CarePanel plant={plant} />}

      {/* Expand indicator */}
      <div className="flex justify-center mt-2">
        <svg
          className={`w-4 h-4 text-muted/40 transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>
  );
}

export default function Home() {
  const [records, setRecords] = useState<WateringRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loggingPlant, setLoggingPlant] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchRecords = useCallback(async () => {
    try {
      const res = await fetch(APPS_SCRIPT_URL);
      const data = await res.json();
      if (data.records) {
        setRecords(data.records);
      }
    } catch (err) {
      setError("Could not load watering data. Pull to refresh.");
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecords();
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(console.error);
    }
  }, [fetchRecords]);

  const logWatering = async (plantName: string) => {
    setLoggingPlant(plantName);
    const date = todayISO();
    try {
      await fetch(APPS_SCRIPT_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify({ plant: plantName, date }),
      });
      setRecords((prev) => [...prev, { plant: plantName, date }]);
    } catch (err) {
      setError("Could not save watering. Try again.");
      console.error("Post error:", err);
    } finally {
      setLoggingPlant(null);
    }
  };

  const plants: PlantWithStatus[] = PLANTS.map((plant) => {
    const plantRecords = records
      .filter((r) => r.plant === plant.name)
      .sort((a, b) => b.date.localeCompare(a.date));
    const lastWatered = plantRecords[0]?.date || null;
    return { ...plant, ...computeStatus(plant, lastWatered) };
  }).sort((a, b) => {
    const orderDiff = statusOrder(a.status) - statusOrder(b.status);
    if (orderDiff !== 0) return orderDiff;
    return a.daysUntil - b.daysUntil;
  });

  const overdueCount = plants.filter(
    (p) => p.status === "overdue" || p.status === "never"
  ).length;

  return (
    <div className="max-w-lg mx-auto px-4 pb-8">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background/90 backdrop-blur-xl pt-6 pb-4 -mx-4 px-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground tracking-tight">
              My Plants
            </h1>
            <p className="text-xs text-muted font-mono mt-1">
              {plants.length} plants
              {overdueCount > 0 && (
                <span className="text-red-500 ml-2">
                  · {overdueCount} need water
                </span>
              )}
            </p>
          </div>
          <button
            onClick={() => { setLoading(true); fetchRecords(); }}
            className="w-9 h-9 rounded-xl bg-card-bg border border-card-border flex items-center justify-center text-muted hover:text-foreground transition-colors shadow-sm"
            aria-label="Refresh"
          >
            <svg
              className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
          </button>
        </div>
      </header>

      {/* Error banner */}
      {error && (
        <div className="mt-2 p-3 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600 text-xs font-medium">
            Dismiss
          </button>
        </div>
      )}

      {/* Loading skeleton */}
      {loading && records.length === 0 && (
        <div className="mt-4 space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="bg-card-bg border border-card-border rounded-2xl p-4 animate-pulse"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-black/[0.03]" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-black/[0.03] rounded-lg w-32" />
                  <div className="h-3 bg-black/[0.03] rounded-lg w-48" />
                  <div className="h-1 bg-black/[0.03] rounded-full w-full" />
                </div>
                <div className="w-10 h-10 rounded-xl bg-black/[0.03]" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Plant cards */}
      {(!loading || records.length > 0) && (
        <div className="mt-4 space-y-3">
          {plants.map((plant) => (
            <PlantCard
              key={plant.name}
              plant={plant}
              onWater={logWatering}
              logging={loggingPlant === plant.name}
            />
          ))}
        </div>
      )}
    </div>
  );
}
