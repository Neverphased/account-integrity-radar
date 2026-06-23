import { Radar } from "lucide-react";

export function Logo() {
  return (
    <div className="flex items-center gap-3">
      <div className="relative grid h-12 w-12 place-items-center rounded-lg border border-cyan/40 bg-cyan/10 shadow-glow">
        <Radar className="h-7 w-7 text-cyan" />
        <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-flame" />
      </div>
      <div className="text-lg font-bold leading-tight text-white">
        Account
        <br />
        Integrity Radar
      </div>
    </div>
  );
}
