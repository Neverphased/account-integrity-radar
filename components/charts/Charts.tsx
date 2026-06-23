"use client";

import { Area, AreaChart, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const colors = ["#20d3dc", "#facc15", "#f97316", "#ef4444", "#64748b"];

export function DonutChart({ data, centerLabel }: { data: { name: string; value: number }[]; centerLabel: string }) {
  return (
    <div className="relative h-56">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} innerRadius={58} outerRadius={88} dataKey="value" paddingAngle={2}>
            {data.map((_, index) => <Cell key={index} fill={colors[index % colors.length]} />)}
          </Pie>
          <Tooltip contentStyle={{ background: "#0b1b2d", border: "1px solid #17344d", color: "#fff" }} />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
        <div className="text-xl font-bold text-white">{centerLabel}</div>
      </div>
    </div>
  );
}

export function TrendChart({ data }: { data: Record<string, string | number>[] }) {
  return (
    <div className="h-56">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <XAxis dataKey="week" stroke="#64748b" fontSize={12} />
          <YAxis stroke="#64748b" fontSize={12} />
          <Tooltip contentStyle={{ background: "#0b1b2d", border: "1px solid #17344d", color: "#fff" }} />
          <Line type="monotone" dataKey="Low" stroke="#20d3dc" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="Medium" stroke="#facc15" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="High" stroke="#f97316" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="Critical" stroke="#ef4444" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ApiAreaChart({ data }: { data: { week: string; total: number; anomalous: number }[] }) {
  return (
    <div className="h-52">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <XAxis dataKey="week" stroke="#64748b" fontSize={12} />
          <YAxis stroke="#64748b" fontSize={12} />
          <Tooltip contentStyle={{ background: "#0b1b2d", border: "1px solid #17344d", color: "#fff" }} />
          <Area type="monotone" dataKey="total" stroke="#20d3dc" fill="#20d3dc22" />
          <Area type="monotone" dataKey="anomalous" stroke="#f97316" fill="#f9731622" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function Gauge({ score }: { score: number }) {
  return (
    <div className="mx-auto grid h-44 w-44 place-items-center rounded-full border-[14px] border-cyan/70 border-r-flame border-t-danger bg-[#07111f]">
      <div className="text-center">
        <div className="text-5xl font-bold text-white">{score}</div>
        <div className="text-sm text-amber">High Risk</div>
      </div>
    </div>
  );
}
