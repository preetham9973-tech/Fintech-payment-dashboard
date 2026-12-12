import { useState, useEffect, useMemo } from "react";
import {
  LayoutDashboard,
  Users,
  ShoppingCart,
  Wallet,
  Contact,
  Activity,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  Sun,
  Moon,
  Download,
  TrendingUp,
  TrendingDown,
  Receipt,
  CheckCircle2,
  ArrowUpRight,
} from "lucide-react";

import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

/* ---------------- Sample data ----------------
   720 days of activity ending on 10 Dec 2026, built from a fixed seed so the
   numbers stay the same on every reload. Replace buildDays() with your API data:
   each day needs { date, revenue, expenses, txns, ok }.            */
const LATEST = new Date(2026, 11, 10);
const TOTAL_DAYS = 720;

function seeded(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildDays() {
  const rand = seeded(2026);
  const weekdayFactor = [0.7, 1.05, 1.1, 1.1, 1.05, 1.0, 0.8]; // Sunday first
  return Array.from({ length: TOTAL_DAYS }, (_, i) => {
    const date = new Date(LATEST);
    date.setDate(LATEST.getDate() - (TOTAL_DAYS - 1 - i));
    const trend = 1 + (i / TOTAL_DAYS) * 0.35;
    const season = 1 + 0.12 * Math.sin((i / 90) * Math.PI * 2);
    const revenue = Math.round(2200 * trend * season * weekdayFactor[date.getDay()] * (0.88 + rand() * 0.24));
    const expenses = Math.round(revenue * (0.5 + rand() * 0.14));
    const txns = Math.max(1, Math.round(revenue / (150 + rand() * 40)));
    const ok = Math.round(txns * (0.93 + rand() * 0.06));
    return { date, revenue, expenses, txns, ok };
  });
}

const DAYS = buildDays();

/* ---------------- Constants and helpers ---------------- */
const PERIODS = [
  { key: "7D", label: "7 days", days: 7, size: 1, compare: "previous 7 days" },
  { key: "30D", label: "30 days", days: 30, size: 1, compare: "previous 30 days" },
  { key: "90D", label: "90 days", days: 91, size: 7, compare: "previous 13 weeks" },
  { key: "12M", label: "12 months", days: 360, size: 30, compare: "previous 12 months" },
];

const WEEKDAYS = [
  { name: "Mon", dow: 1 },
  { name: "Tue", dow: 2 },
  { name: "Wed", dow: 3 },
  { name: "Thu", dow: 4 },
  { name: "Fri", dow: 5 },
  { name: "Sat", dow: 6 },
  { name: "Sun", dow: 0 },
];

const METHODS = [
  { name: "Card", weight: 0.42, color: "#3B82F6" },
  { name: "Bank transfer", weight: 0.28, color: "#8B5CF6" },
  { name: "Wallet", weight: 0.2, color: "#F97316" },
  { name: "Cash", weight: 0.1, color: "#22C55E" },
];

const TOP_CUSTOMERS = [
  { name: "James Brown", weight: 0.2 },
  { name: "Alexander Lee", weight: 0.17 },
  { name: "Matthew Rogers", weight: 0.14 },
  { name: "Olivia Rhye", weight: 0.11 },
  { name: "Drew Cano", weight: 0.09 },
];

const PAGE_SIZE = 10;

const money = (n) =>
  `${n < 0 ? "-" : ""}$${Math.abs(Math.round(n)).toLocaleString("en-US")}`;
const compact = (n) => (Math.abs(n) >= 1000 ? `$${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k` : `$${n}`);
const shortDate = (d) => d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
const monthLabel = (d) => d.toLocaleDateString("en-GB", { month: "short", year: "2-digit" });

const sum = (days) =>
  days.reduce(
    (t, d) => ({
      revenue: t.revenue + d.revenue,
      expenses: t.expenses + d.expenses,
      txns: t.txns + d.txns,
      ok: t.ok + d.ok,
    }),
    { revenue: 0, expenses: 0, txns: 0, ok: 0 }
  );

const pctChange = (now, before) => (before === 0 ? 0 : ((now - before) / before) * 100);

function groupDays(days, size) {
  const rows = [];
  for (let i = 0; i < days.length; i += size) {
    const chunk = days.slice(i, i + size);
    const end = chunk[chunk.length - 1].date;
    const t = sum(chunk);
    rows.push({
      label: size === 1 ? shortDate(end) : size === 7 ? `Week to ${shortDate(end)}` : monthLabel(end),
      axis: size === 1 ? shortDate(end) : size === 7 ? shortDate(end) : end.toLocaleDateString("en-GB", { month: "short" }),
      revenue: t.revenue,
      expenses: t.expenses,
      net: t.revenue - t.expenses,
      txns: t.txns,
      rate: t.txns ? (t.ok / t.txns) * 100 : 0,
    });
  }
  return rows;
}

function getInitialTheme() {
  try {
    const saved = localStorage.getItem("theme");
    if (saved) return saved === "dark";
  } catch {
    /* storage unavailable, use the device setting below */
  }
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
}

const csvCell = (v) => {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

function exportCsv(rows) {
  const headers = ["Period", "Revenue", "Expenses", "Net", "Transactions", "Success rate (%)"];
  const lines = rows.map((r) =>
    [r.label, r.revenue, r.expenses, r.net, r.txns, r.rate.toFixed(1)].map(csvCell).join(",")
  );
  const blob = new Blob([[headers.join(","), ...lines].join("\n")], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "analytics.csv";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* ---------------- Page ---------------- */
function Analytics() {
  const [dark, setDark] = useState(getInitialTheme);
  const [period, setPeriod] = useState(PERIODS[1]);
  const [page, setPage] = useState(1);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {
      /* theme still applies for this session */
    }
  }, [dark]);

  const data = useMemo(() => {
    const current = DAYS.slice(-period.days);
    const previous = DAYS.slice(-period.days * 2, -period.days);
    const now = sum(current);
    const before = sum(previous);

    const rows = groupDays(current, period.size);

    /* Weekday totals */
    const byWeekday = WEEKDAYS.map((w) => {
      const match = current.filter((d) => d.date.getDay() === w.dow);
      const t = sum(match);
      return { name: w.name, Transactions: t.txns, revenue: t.revenue };
    });

    /* Payment methods and top customers vary a little with the period */
    const rand = seeded(period.days);
    const mw = METHODS.map((m) => m.weight * (0.9 + rand() * 0.2));
    const mTotal = mw.reduce((a, b) => a + b, 0);
    const methods = METHODS.map((m, i) => ({
      name: m.name,
      value: Math.round((now.txns * mw[i]) / mTotal),
      color: m.color,
    }));

    const customers = TOP_CUSTOMERS.map((c) => ({
      name: c.name,
      total: Math.round(now.revenue * c.weight * (0.92 + rand() * 0.16)),
    })).sort((a, b) => b.total - a.total);

    const bestDay = [...byWeekday].sort((a, b) => b.revenue - a.revenue)[0];
    const bestRow = [...rows].sort((a, b) => b.revenue - a.revenue)[0];

    return {
      now,
      before,
      rows,
      byWeekday,
      methods,
      customers,
      bestDay,
      bestRow,
      avgDaily: now.revenue / current.length,
      rate: now.txns ? (now.ok / now.txns) * 100 : 0,
      prevRate: before.txns ? (before.ok / before.txns) * 100 : 0,
    };
  }, [period]);

  const kpis = [
    {
      title: "Revenue",
      value: money(data.now.revenue),
      change: pctChange(data.now.revenue, data.before.revenue),
      goodWhenUp: true,
      icon: Wallet,
      color: "bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400",
    },
    {
      title: "Expenses",
      value: money(data.now.expenses),
      change: pctChange(data.now.expenses, data.before.expenses),
      goodWhenUp: false,
      icon: Receipt,
      color: "bg-orange-100 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400",
    },
    {
      title: "Transactions",
      value: data.now.txns.toLocaleString("en-US"),
      change: pctChange(data.now.txns, data.before.txns),
      goodWhenUp: true,
      icon: Activity,
      color: "bg-purple-100 text-purple-600 dark:bg-purple-500/20 dark:text-purple-400",
    },
    {
      title: "Success rate",
      value: `${data.rate.toFixed(1)}%`,
      change: data.rate - data.prevRate,
      unit: " pts",
      goodWhenUp: true,
      icon: CheckCircle2,
      color: "bg-green-100 text-green-600 dark:bg-green-500/20 dark:text-green-400",
    },
  ];

  /* Table paging */
  const tableRows = [...data.rows].reverse(); // newest first
  const totalPages = Math.max(1, Math.ceil(tableRows.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const visible = tableRows.slice(start, start + PAGE_SIZE);

  /* Chart colours that follow the theme */
  const gridColor = dark ? "#334155" : "#E2E8F0";
  const tooltipStyle = {
    backgroundColor: dark ? "#0f172a" : "#ffffff",
    border: `1px solid ${dark ? "#334155" : "#e2e8f0"}`,
    borderRadius: "12px",
    fontSize: "13px",
    color: dark ? "#e2e8f0" : "#0f172a",
  };
  const labelStyle = { color: dark ? "#e2e8f0" : "#0f172a" };
  const tickStyle = { fill: "#94A3B8", fontSize: 12 };
  const legendStyle = { fontSize: 13, color: "#94A3B8" };

  const navItem = "flex items-center gap-3 p-3 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white";
  const card = "bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm";

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex">

      {/* Sidebar */}
      <aside className="hidden lg:flex w-60 shrink-0 sticky top-0 h-screen overflow-y-auto bg-slate-950 dark:bg-slate-900 dark:border-r dark:border-slate-800 text-white flex-col p-6">

        <h1 className="text-2xl font-bold mb-10">
          <span className="text-blue-500">N</span>exaPanel
        </h1>

        <p className="text-xs text-slate-500 uppercase mb-4">Main Menu</p>

        <nav className="space-y-2">
          <a href="#" className={navItem}><LayoutDashboard size={20} />Dashboard</a>
          <a href="#" className={navItem}><Users size={20} />Customers</a>
          <a href="#" className={navItem}><ShoppingCart size={20} />Orders</a>
          <a href="#" className={navItem}><Wallet size={20} />Transactions</a>
          <a href="#" className={navItem}><Contact size={20} />Beneficiaries</a>
          <a href="#" className="flex items-center gap-3 p-3 rounded-xl bg-blue-600 text-white">
            <Activity size={20} />Analytics
          </a>
          <a href="#" className={navItem}><BarChart3 size={20} />Reports</a>
        </nav>

        <div className="mt-10">
          <p className="text-xs text-slate-500 uppercase mb-4">Preferences</p>
          <a href="#" className={navItem}><Settings size={20} />Settings</a>
        </div>

        <div className="mt-auto border-t border-slate-800 pt-5">
          <div className="flex items-center gap-3 mb-5">
            <img src="https://i.pravatar.cc/100?img=12" alt="Admin" className="w-10 h-10 rounded-full" />
            <div>
              <h3 className="text-sm font-semibold">Preetham Gowda</h3>
              <p className="text-xs text-slate-400">Admin</p>
            </div>
          </div>
          <button className="flex items-center gap-3 text-slate-400 hover:text-red-400">
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 min-w-0">

        {/* Navbar */}
        <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-5 md:px-8 py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">

          <div className="flex items-center gap-4">
            <button className="lg:hidden text-slate-600 dark:text-slate-300" aria-label="Open menu">
              <Menu size={24} />
            </button>
            <div>
              <h2 className="text-xl md:text-3xl font-bold text-slate-900 dark:text-white">Analytics</h2>
              <p className="text-slate-500 mt-1 md:mt-2 text-sm">
                See how your payments are performing
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setDark(!dark)}
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              className="flex items-center gap-2 border border-slate-200 dark:border-slate-700 px-4 py-3 rounded-xl text-sm text-slate-700 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              {dark ? <Sun size={17} /> : <Moon size={17} />}
              {dark ? "Light" : "Dark"}
            </button>

            <button
              onClick={() => exportCsv(data.rows)}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl transition"
            >
              <Download size={18} />
              Export
            </button>
          </div>
        </header>

        <div className="p-5 md:p-8">

          {/* Period filter */}
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Performance</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Ending {shortDate(LATEST)} {LATEST.getFullYear()}. Changes compare with the {period.compare}.
              </p>
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label="Choose a period">
              {PERIODS.map((p) => (
                <button
                  key={p.key}
                  onClick={() => { setPeriod(p); setPage(1); }}
                  aria-pressed={period.key === p.key}
                  className={`px-4 py-2.5 rounded-xl text-sm ${
                    period.key === p.key
                      ? "bg-blue-600 text-white"
                      : "border border-slate-200 dark:border-slate-700 dark:text-white"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* KPI cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
            {kpis.map((k) => {
              const Icon = k.icon;
              const up = k.change >= 0;
              const good = up === k.goodWhenUp;
              return (
                <div key={k.title} className={`${card} p-5`}>
                  <div className={`p-3 rounded-xl w-fit ${k.color}`}>
                    <Icon size={23} />
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-5">{k.title}</p>
                  <div className="flex items-center justify-between mt-2">
                    <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{k.value}</h3>
                    <span className={`flex items-center gap-1 text-xs font-semibold ${
                      good ? "text-green-600 dark:text-green-400" : "text-red-500 dark:text-red-400"
                    }`}>
                      {up ? <TrendingUp size={15} /> : <TrendingDown size={15} />}
                      {up ? "+" : ""}{k.change.toFixed(1)}{k.unit || "%"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">vs {period.compare}</p>
                </div>
              );
            })}
          </div>

          {/* Revenue vs expenses + insights */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">

            <div className={`${card} xl:col-span-2 min-w-0 p-6`}>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Revenue and expenses</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
                {period.size === 1 ? "Daily" : period.size === 7 ? "Weekly" : "Monthly"} totals
              </p>

              <div className="h-72 w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.rows}>
                    <defs>
                      <linearGradient id="revColor" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="expColor" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#F97316" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#F97316" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                    <XAxis dataKey="axis" axisLine={false} tickLine={false} tick={tickStyle} minTickGap={24} />
                    <YAxis axisLine={false} tickLine={false} tick={tickStyle} tickFormatter={compact} />
                    <Tooltip
                      contentStyle={tooltipStyle}
                      labelStyle={labelStyle}
                      labelFormatter={(_, p) => p?.[0]?.payload?.label}
                      formatter={(v) => money(v)}
                    />
                    <Legend wrapperStyle={legendStyle} />
                    <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#3B82F6" strokeWidth={3} fill="url(#revColor)" />
                    <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#F97316" strokeWidth={2} fill="url(#expColor)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 dark:from-blue-700 dark:to-indigo-900 rounded-2xl p-6 text-white shadow-lg flex flex-col">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-lg">Highlights</h3>
                <ArrowUpRight size={22} />
              </div>
              <p className="text-blue-100 text-sm mt-2">What stood out in the last {period.label}.</p>

              <p className="text-blue-100 text-sm mt-8">Net profit</p>
              <h2 className="text-4xl font-bold mt-1">{money(data.now.revenue - data.now.expenses)}</h2>

              <dl className="mt-8 space-y-4 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-blue-100">Average per day</dt>
                  <dd className="font-semibold">{money(data.avgDaily)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-blue-100">Strongest weekday</dt>
                  <dd className="font-semibold">{data.bestDay.name}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-blue-100">Best {period.size === 1 ? "day" : period.size === 7 ? "week" : "month"}</dt>
                  <dd className="font-semibold text-right">{data.bestRow.label}</dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Weekday bars + payment methods */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">

            <div className={`${card} xl:col-span-2 min-w-0 p-6`}>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Transactions by weekday</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
                Which days are busiest
              </p>

              <div className="h-72 w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.byWeekday}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={tickStyle} />
                    <YAxis axisLine={false} tickLine={false} tick={tickStyle} />
                    <Tooltip
                      contentStyle={tooltipStyle}
                      labelStyle={labelStyle}
                      cursor={{ fill: dark ? "#1e293b" : "#f1f5f9" }}
                    />
                    <Bar dataKey="Transactions" fill="#3B82F6" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className={`${card} min-w-0 p-6`}>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Payment methods</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Share of transactions</p>

              <div className="h-72 w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={data.methods} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3} stroke="none">
                      {data.methods.map((m) => (
                        <Cell key={m.name} fill={m.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: dark ? "#e2e8f0" : "#0f172a" }} />
                    <Legend wrapperStyle={legendStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Top customers */}
          <div className={`${card} p-6 mb-8`}>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Top customers</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">By revenue in this period</p>

            <ul className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-x-10 gap-y-5">
              {data.customers.map((c) => (
                <li key={c.name}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="font-semibold text-slate-800 dark:text-white">{c.name}</span>
                    <span className="font-bold text-green-600 dark:text-green-400">{money(c.total)}</span>
                  </div>
                  <div className="bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${(c.total / data.customers[0].total) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Breakdown table */}
          <div className={`${card} overflow-hidden`}>

            <div className="p-6">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Breakdown</h3>
              <p className="text-sm text-slate-500 mt-1">
                Every {period.size === 1 ? "day" : period.size === 7 ? "week" : "month"} in the selected period, newest first.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 text-xs uppercase">
                  <tr>
                    <th className="px-6 py-4">Period</th>
                    <th className="px-6 py-4">Revenue</th>
                    <th className="px-6 py-4">Expenses</th>
                    <th className="px-6 py-4">Net</th>
                    <th className="px-6 py-4">Transactions</th>
                    <th className="px-6 py-4">Success rate</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {visible.map((r) => (
                    <tr key={r.label} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                      <td className="px-6 py-5 text-sm font-semibold text-slate-800 dark:text-white whitespace-nowrap">{r.label}</td>
                      <td className="px-6 py-5 text-sm text-slate-600 dark:text-slate-300">{money(r.revenue)}</td>
                      <td className="px-6 py-5 text-sm text-slate-600 dark:text-slate-300">{money(r.expenses)}</td>
                      <td className={`px-6 py-5 text-sm font-bold ${r.net >= 0 ? "text-green-600" : "text-red-500"}`}>
                        {r.net >= 0 ? "+" : ""}{money(r.net)}
                      </td>
                      <td className="px-6 py-5 text-sm text-slate-600 dark:text-slate-300">{r.txns.toLocaleString("en-US")}</td>
                      <td className="px-6 py-5">
                        <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                          r.rate >= 96
                            ? "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400"
                            : r.rate >= 94
                            ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-400"
                            : "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400"
                        }`}>
                          {r.rate.toFixed(1)}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="p-5 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row gap-3 justify-between items-center">
              <p className="text-sm text-slate-500">
                Showing {start + 1}–{Math.min(start + PAGE_SIZE, tableRows.length)} of {tableRows.length} rows
              </p>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm dark:text-white disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Previous
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    onClick={() => setPage(n)}
                    className={`px-4 py-2 rounded-lg text-sm ${
                      n === currentPage
                        ? "bg-blue-600 text-white"
                        : "border border-slate-200 dark:border-slate-700 dark:text-white"
                    }`}
                  >
                    {n}
                  </button>
                ))}

                <button
                  onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm dark:text-white disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          </div>

          <footer className="text-center text-sm text-slate-400 dark:text-slate-500 mt-8">
            © 2026 NexaPanel. All rights reserved.
          </footer>
        </div>
      </main>
    </div>
  );
}

export default Analytics;