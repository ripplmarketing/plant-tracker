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

/* ── SVG Icons ── */
function DropletIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0L12 2.69z" />
    </svg>
  );
}
function SunIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <circle cx="12" cy="12" r="5" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" /><line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" /><line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" /><line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </svg>
  );
}
function WindIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <path d="M17.7 7.7A2.5 2.5 0 0 1 15 10.5H2" /><path d="M9.6 4.6A2 2 0 0 1 8 8H2" /><path d="M12.6 19.4A2 2 0 1 0 14 16H2" />
    </svg>
  );
}
function BulbIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18h6" /><path d="M10 22h4" /><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14" />
    </svg>
  );
}
function ShieldIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}
function ChevronIcon({ className = "w-4 h-4", up = false }: { className?: string; up?: boolean }) {
  return (
    <svg className={`${className} transition-transform duration-200 ${up ? "rotate-180" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}
function RefreshIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
    </svg>
  );
}

/* ── Helpers ── */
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
function computeStatus(plant: Plant, lastWatered: string | null): Omit<PlantWithStatus, keyof Plant> {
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
function statusOrder(s: Status) {
  return s === "overdue" ? 0 : s === "never" ? 1 : s === "soon" ? 2 : 3;
}

/* ── Status Config ── */
const STATUS_CONFIG = {
  overdue: { label: "Needs Water", bg: "bg-red", border: "border-l-red", text: "text-white", barColor: "bg-red" },
  never:   { label: "Not Watered", bg: "bg-red", border: "border-l-red", text: "text-white", barColor: "bg-red" },
  soon:    { label: "Due Soon", bg: "bg-orange", border: "border-l-orange", text: "text-white", barColor: "bg-orange" },
  good:    { label: "Thriving", bg: "bg-green", border: "border-l-green", text: "text-white", barColor: "bg-green" },
};

/* ── Components ── */
function StatusBadge({ status }: { status: Status }) {
  const c = STATUS_CONFIG[status];
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider ${c.bg} ${c.text}`}>
      {c.label}
    </span>
  );
}

function ProgressBar({ progress, status }: { progress: number; status: Status }) {
  const c = STATUS_CONFIG[status];
  return (
    <div className="w-full h-2 rounded-full bg-white/[0.06] overflow-hidden">
      <div
        className={`h-full rounded-full transition-all duration-700 ease-out ${c.barColor}`}
        style={{ width: `${Math.max(4, progress * 100)}%` }}
      />
    </div>
  );
}

function CarePanel({ plant }: { plant: Plant }) {
  const sections = [
    { label: "Watering", icon: <DropletIcon className="w-4 h-4" />, text: plant.care.water, color: "text-blue-400" },
    { label: "Light", icon: <SunIcon />, text: plant.care.light, color: "text-yellow-400" },
    { label: "Humidity", icon: <WindIcon />, text: plant.care.humidity, color: "text-cyan-400" },
    { label: "Tips", icon: <BulbIcon />, text: plant.care.tips, color: "text-purple-400" },
  ];
  return (
    <div className="mt-4 pt-4 border-t border-white/[0.06] space-y-4">
      <div className="grid grid-cols-1 gap-3">
        {sections.map((s) => (
          <div key={s.label} className="bg-white/[0.03] rounded-xl p-3">
            <div className="flex items-center gap-2 mb-1.5">
              <span className={s.color}>{s.icon}</span>
              <span className="font-bold text-xs uppercase tracking-wider text-foreground/90">{s.label}</span>
            </div>
            <p className="text-sm text-foreground/60 leading-relaxed">{s.text}</p>
          </div>
        ))}
      </div>
      <div
        className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold ${
          plant.care.toxic
            ? "bg-red/15 text-red border border-red/20"
            : "bg-green/15 text-green border border-green/20"
        }`}
      >
        <ShieldIcon className="w-4 h-4 flex-shrink-0" />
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
  const c = STATUS_CONFIG[plant.status];

  return (
    <div className={`bg-card-bg rounded-2xl border-l-4 ${c.border} overflow-hidden transition-all duration-200`}>
      <div className="p-4">
        <div
          className="flex items-center gap-3.5 cursor-pointer select-none"
          onClick={() => setExpanded(!expanded)}
        >
          {/* Thumbnail */}
          <div className="w-14 h-14 rounded-2xl overflow-hidden flex-shrink-0 bg-gradient-to-br from-green/20 to-green-bright/10">
            <img
              src={plant.photo}
              alt=""
              className="w-full h-full object-cover"
              loading="lazy"
            />
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="font-bold text-foreground text-base truncate">{plant.name}</h2>
              <StatusBadge status={plant.status} />
            </div>
            <div className="flex items-center gap-3 mt-1.5 text-[11px] text-muted font-mono tracking-wide">
              {plant.lastWatered
                ? <span>Watered {formatDate(plant.lastWatered)}</span>
                : <span>Never watered</span>}
              {plant.nextWater && (
                <>
                  <span className="text-white/10">|</span>
                  <span>Due {formatDate(plant.nextWater)}</span>
                </>
              )}
            </div>
            <div className="mt-2.5">
              <ProgressBar progress={plant.progress} status={plant.status} />
            </div>
          </div>

          {/* Water button */}
          <button
            onClick={(e) => { e.stopPropagation(); onWater(plant.name); }}
            disabled={logging}
            className="flex-shrink-0 w-12 h-12 rounded-xl bg-green-bright text-background font-bold hover:brightness-110 active:scale-95 transition-all duration-150 flex items-center justify-center disabled:opacity-30"
            aria-label={`Water ${plant.name}`}
          >
            <DropletIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Expandable care */}
        {expanded && <CarePanel plant={plant} />}

        {/* Expand hint */}
        <div className="flex justify-center mt-3 -mb-1">
          <ChevronIcon className="w-5 h-5 text-muted/30" up={expanded} />
        </div>
      </div>
    </div>
  );
}

/* ── Main ── */
export default function Home() {
  const [records, setRecords] = useState<WateringRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loggingPlant, setLoggingPlant] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchRecords = useCallback(async () => {
    try {
      const res = await fetch(APPS_SCRIPT_URL, { redirect: "follow" });
      const data = await res.json();
      if (Array.isArray(data.records)) {
        setRecords(data.records);
      } else if (Array.isArray(data)) {
        setRecords(data);
      }
    } catch (err) {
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
    // Optimistic update immediately
    setRecords((prev) => [...prev, { plant: plantName, date }]);
    try {
      await fetch(APPS_SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify({ plant: plantName, date }),
      });
    } catch (err) {
      console.error("Post error:", err);
    } finally {
      setLoggingPlant(null);
    }
  };

  const plants: PlantWithStatus[] = PLANTS.map((plant) => {
    const plantRecords = records.filter((r) => r.plant === plant.name).sort((a, b) => b.date.localeCompare(a.date));
    const lastWatered = plantRecords[0]?.date || null;
    return { ...plant, ...computeStatus(plant, lastWatered) };
  }).sort((a, b) => {
    const d = statusOrder(a.status) - statusOrder(b.status);
    return d !== 0 ? d : a.daysUntil - b.daysUntil;
  });

  const overdueCount = plants.filter((p) => p.status === "overdue" || p.status === "never").length;

  return (
    <div className="max-w-lg mx-auto px-4 pb-10">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur-xl pt-6 pb-4 -mx-4 px-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black text-foreground tracking-tight">
              My Plants
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-sm text-muted">{plants.length} plants</span>
              {overdueCount > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red/20 text-red text-xs font-bold">
                  {overdueCount} need water
                </span>
              )}
            </div>
          </div>
          <button
            onClick={() => { setLoading(true); fetchRecords(); }}
            className="w-10 h-10 rounded-xl bg-card-bg border border-card-border flex items-center justify-center text-muted hover:text-foreground hover:border-muted transition-all"
            aria-label="Refresh"
          >
            <RefreshIcon className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </header>

      {/* Error */}
      {error && (
        <div className="mt-2 p-3 bg-red/10 border border-red/20 rounded-xl text-red text-sm flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="text-red/50 hover:text-red text-xs font-bold uppercase tracking-wider">
            Dismiss
          </button>
        </div>
      )}

      {/* Skeleton */}
      {loading && records.length === 0 && (
        <div className="mt-5 space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="bg-card-bg rounded-2xl border-l-4 border-l-card-border p-4 animate-pulse">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-2xl bg-white/[0.04]" />
                <div className="flex-1 space-y-2.5">
                  <div className="h-5 bg-white/[0.04] rounded-lg w-36" />
                  <div className="h-3 bg-white/[0.04] rounded-lg w-48" />
                  <div className="h-2 bg-white/[0.04] rounded-full w-full" />
                </div>
                <div className="w-12 h-12 rounded-xl bg-white/[0.04]" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Cards */}
      {(!loading || records.length > 0) && (
        <div className="mt-5 space-y-3">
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
