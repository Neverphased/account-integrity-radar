import { CalendarDays, Download, RefreshCw } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";

export function AppShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  const dataMode = process.env.NEXT_PUBLIC_DATA_MODE || "MOCK_MODE";

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_right,rgba(32,211,220,0.10),transparent_32%),#07111f]">
      <Sidebar />
      <main className="lg:pl-64">
        <div className="mx-auto max-w-[1560px] px-4 py-5 sm:px-6">
          <header className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-normal text-white md:text-3xl">{title}</h1>
              <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
              <div className="mt-2 flex flex-wrap gap-2 text-[11px] font-semibold uppercase tracking-normal">
                <span className="rounded border border-cyan/30 bg-cyan/10 px-2 py-1 text-cyan">Demo Mode: {dataMode}</span>
                <span className="rounded border border-line bg-panel2/80 px-2 py-1 text-slate-300">Mock telemetry is labelled separately</span>
                <span className="rounded border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-amber-200">Public registry evidence is neutral</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button className="panel flex items-center gap-2 px-3 py-2 text-sm text-slate-200"><CalendarDays className="h-4 w-4" /> May 12 - May 18, 2025</button>
              <button className="panel flex items-center gap-2 px-3 py-2 text-sm text-slate-200"><Download className="h-4 w-4" /> Export</button>
              <button className="panel px-3 py-2 text-slate-200"><RefreshCw className="h-4 w-4" /></button>
            </div>
          </header>
          {children}
        </div>
      </main>
    </div>
  );
}
