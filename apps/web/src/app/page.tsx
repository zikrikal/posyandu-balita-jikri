import Link from "next/link";
import {
  Activity,
  Baby,
  CalendarClock,
  ClipboardCheck,
  LogIn,
  ShieldCheck,
} from "lucide-react";
import { ApiStatusCard } from "@/components/ApiStatusCard";

const summaryCards = [
  {
    label: "Total Balita",
    value: "—",
    hint: "Tersedia pada Fase 4",
    icon: Baby,
  },
  {
    label: "Pengukuran Bulan Ini",
    value: "—",
    hint: "Tersedia pada Fase 5",
    icon: Activity,
  },
  {
    label: "Jadwal Posyandu",
    value: "—",
    hint: "Tersedia pada Fase 4",
    icon: CalendarClock,
  },
  {
    label: "Status Imunisasi",
    value: "—",
    hint: "Tersedia pada Fase 5",
    icon: ClipboardCheck,
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-border-default bg-maroon-800 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/15">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight">
                Sistem Posyandu Balita
              </h1>
              <p className="text-xs text-maroon-100">
                Web Dashboard · Fase 1 Setup
              </p>
            </div>
          </div>

          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-[13px] font-semibold text-maroon-800 transition hover:bg-maroon-50"
          >
            <LogIn className="h-4 w-4" />
            Halaman Login
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-6 py-8">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-text-primary">
            Ringkasan Sistem
          </h2>
          <p className="text-sm text-text-secondary">
            Antarmuka awal Next.js dengan tema Merah Marun (#80162B) yang
            terhubung langsung ke Flask REST API.
          </p>
        </div>

        <ApiStatusCard />

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {summaryCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="rounded-xl border border-border-default bg-surface-card p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-medium text-text-secondary">
                    {card.label}
                  </span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-maroon-50 text-maroon-800">
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <p className="mt-3 font-mono text-[30px] font-bold leading-none text-text-primary tabular-nums">
                  {card.value}
                </p>
                <p className="mt-2 text-xs text-text-muted">{card.hint}</p>
              </div>
            );
          })}
        </section>
      </main>
    </div>
  );
}
