import { useState, useEffect, useMemo } from "react";
import {
  LayoutDashboard,
  Users,
  ShoppingCart,
  Wallet,
  BarChart3,
  Settings,
  LogOut,
  TrendingUp,
  TrendingDown,
  Menu,
  Sun,
  Moon,
  Search,
  Download,
  Printer,
  CheckCircle2,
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

/* ---------------- Data ----------------
   Compact form: "Name|Type|Amount|Status"
   Type:   P = Payment Received, O = Online Purchase, R = Refund, S = Subscription
   Status: C = Completed, P = Pending, F = Failed
   Replace this with your API data when you are ready.            */
const TYPES = { P: "Payment Received", O: "Online Purchase", R: "Refund", S: "Subscription" };
const STATUSES = { C: "Completed", P: "Pending", F: "Failed" };

const RAW = [
  "Olivia Rhye|P|2500|C", "Phoenix Baker|O|-850|P", "Lana Steiner|P|1200|C", "Demi Wilkinson|R|450|C", "Candice Wu|S|-300|F",
  "Natali Craig|O|-650|C", "Drew Cano|P|3200|C", "Orlando Diggs|S|-150|P", "Andi Lane|O|-920|C", "Kate Morrison|P|1800|C",
  "John Smith|O|-450|F", "Sarah Wilson|P|2100|C", "Michael Scott|R|350|P", "Emma Watson|S|-200|C", "James Brown|P|4500|C",
  "Sophia Taylor|O|-780|P", "William Davis|P|1650|C", "Isabella Moore|O|-560|F", "Benjamin Clark|R|250|C", "Mia Anderson|S|-120|C",
  "Alexander Lee|P|5200|C", "Charlotte Hall|O|-1100|P", "Daniel Young|P|2800|C", "Amelia King|R|600|C", "Henry Wright|S|-250|F",
  "Harper Scott|O|-890|C", "Lucas Green|P|3750|P", "Evelyn Adams|O|-430|C", "Mason Baker|R|320|C", "Abigail Nelson|P|1950|C",
  "Ethan Carter|S|-180|P", "Emily Mitchell|O|-720|C", "Logan Perez|P|4100|C", "Ella Roberts|R|480|F", "Jack Turner|O|-950|C",
  "Grace Phillips|P|2350|P", "Sebastian Campbell|S|-400|C", "Chloe Parker|O|-1250|C", "Aiden Evans|P|3600|F", "Victoria Edwards|R|550|C",
  "Samuel Collins|O|-680|P", "Scarlett Stewart|P|2900|C", "David Sanchez|S|-220|C", "Penelope Morris|O|-1450|F", "Matthew Rogers|P|5600|C",
  "Olivia Rhye|P|2500|C", "Phoenix Baker|O|-850|P", "Lana Steiner|P|1200|C", "Demi Wilkinson|R|450|C", "Candice Wu|S|-300|F",
  "Natali Craig|O|-650|C",
];

const LATEST = new Date(2026, 11, 10); // 10 Dec 2026 (most recent transaction)

const transactions = RAW.map((row, i) => {
  const [name, type, amount, status] = row.split("|");
  const d = new Date(LATEST);
  d.setDate(LATEST.getDate() - i); // one transaction per day, newest first
  return {
    id: `#TRX${String(i + 1).padStart(3, "0")}`,
    name,
    email: `${name.split(" ")[0].toLowerCase()}@gmail.com`,
    type: TYPES[type],
    amount: Number(amount),
    status: STATUSES[status],
    date: d,
  };
});

/* ---------------- Helpers ---------------- */
const PAGE_SIZE = 8;
const PERIODS = [
  { label: "Last 7 days", days: 7 },
  { label: "Last 30 days", days: 30 },
  { label: "All time", days: null },
];
const STATUS_OPTIONS = ["All", "Completed", "Pending", "Failed"];
const STATUS_COLORS = { Completed: "#22C55E", Pending: "#EAB308", Failed: "#EF4444" };

const money = (n) =>
  `${n < 0 ? "-" : ""}$${Math.abs(n).toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
const signed = (n) => `${n > 0 ? "+" : ""}${money(n)}`;
const fullDate = (d) =>
  d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
const shortDate = (d) => d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });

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
  const headers = ["ID", "Customer", "Email", "Type", "Date", "Amount", "Status"];
  const lines = rows.map((t) =>
    [t.id, t.name, t.email, t.type, fullDate(t.date), t.amount, t.status].map(csvCell).join(",")
  );
  const blob = new Blob([[headers.join(","), ...lines].join("\n")], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "report.csv";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* ---------------- Page ---------------- */
function Report() {
  const [dark, setDark] = useState(getInitialTheme);
  const [period, setPeriod] = useState(PERIODS[1]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {
      /* theme still applies for this session */
    }
  }, [dark]);

  /* Rows that match the period, status and search */
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    let cutoff = null;
    if (period.days) {
      cutoff = new Date(LATEST);
      cutoff.setDate(LATEST.getDate() - (period.days - 1));
    }
    return transactions.filter((t) => {
      if (cutoff && t.date < cutoff) return false;
      if (statusFilter !== "All" && t.status !== statusFilter) return false;
      if (!q) return true;
      return (
        t.id.toLowerCase().includes(q) ||
        t.name.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q) ||
        t.type.toLowerCase().includes(q)
      );
    });
  }, [period, statusFilter, query]);

  /* Summary numbers. Failed transactions are not counted as money moved. */
  const summary = useMemo(() => {
    const valid = rows.filter((t) => t.status !== "Failed");
    const income = valid.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
    const expenses = valid.filter((t) => t.amount < 0).reduce((s, t) => s - t.amount, 0);
    const completed = rows.filter((t) => t.status === "Completed").length;
    return {
      income,
      expenses,
      net: income - expenses,
      rate: rows.length ? Math.round((completed / rows.length) * 100) : 0,
    };
  }, [rows]);

  /* Net amount per day for the area chart */
  const dailyData = useMemo(() => {
    const map = new Map();
    rows
      .filter((t) => t.status !== "Failed")
      .forEach((t) => {
        const key = t.date.getTime();
        map.set(key, (map.get(key) || 0) + t.amount);
      });
    return [...map.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([k, net]) => ({ day: shortDate(new Date(k)), net }));
  }, [rows]);

  /* Income and expenses per transaction type */
  const typeData = useMemo(
    () =>
      Object.values(TYPES).map((type) => {
        const valid = rows.filter((t) => t.type === type && t.status !== "Failed");
        return {
          type,
          Income: valid.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0),
          Expenses: valid.filter((t) => t.amount < 0).reduce((s, t) => s - t.amount, 0),
          count: rows.filter((t) => t.type === type).length,
        };
      }),
    [rows]
  );

  const statusData = useMemo(
    () =>
      Object.keys(STATUS_COLORS)
        .map((name) => ({ name, value: rows.filter((t) => t.status === name).length }))
        .filter((s) => s.value > 0),
    [rows]
  );

  /* Top customers by completed income */
  const topCustomers = useMemo(() => {
    const map = new Map();
    rows
      .filter((t) => t.status === "Completed" && t.amount > 0)
      .forEach((t) => map.set(t.name, (map.get(t.name) || 0) + t.amount));
    return [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, total]) => ({ name, total }));
  }, [rows]);

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const visible = rows.slice(start, start + PAGE_SIZE);

  /* Chart colours that follow the theme */
  const gridColor = dark ? "#334155" : "#E2E8F0";
  const tooltipStyle = {
    backgroundColor: dark ? "#0f172a" : "#ffffff",
    border: `1px solid ${dark ? "#334155" : "#e2e8f0"}`,
    borderRadius: "12px",
    fontSize: "13px",
    color: dark ? "#e2e8f0" : "#0f172a",
  };
  const tickStyle = { fill: "#94A3B8", fontSize: 12 };

  const cards = [
    { title: "Total income", value: money(summary.income), icon: TrendingUp, color: "bg-green-100 text-green-600 dark:bg-green-500/20 dark:text-green-400" },
    { title: "Total expenses", value: money(summary.expenses), icon: TrendingDown, color: "bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400" },
    { title: "Net balance", value: signed(summary.net), icon: Wallet, color: "bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400" },
    { title: "Success rate", value: `${summary.rate}%`, icon: CheckCircle2, color: "bg-purple-100 text-purple-600 dark:bg-purple-500/20 dark:text-purple-400" },
  ];

  const navItem = "flex items-center gap-3 p-3 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white";
  const card = "bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm";

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex">

      {/* Sidebar */}
      <aside className="hidden lg:flex print:hidden w-60 shrink-0 sticky top-0 h-screen overflow-y-auto bg-slate-950 dark:bg-slate-900 dark:border-r dark:border-slate-800 text-white flex-col p-6">

        <h1 className="text-2xl font-bold mb-10">
          <span className="text-blue-500">N</span>exaPanel
        </h1>

        <p className="text-xs text-slate-500 uppercase mb-4">Main Menu</p>

        <nav className="space-y-2">
          <a href="#" className={navItem}><LayoutDashboard size={20} />Dashboard</a>
          <a href="#" className={navItem}><Users size={20} />Customers</a>
          <a href="#" className={navItem}><ShoppingCart size={20} />Orders</a>
          <a href="#" className={navItem}><Wallet size={20} />Transactions</a>
          <a href="#" className="flex items-center gap-3 p-3 rounded-xl bg-blue-600 text-white">
            <BarChart3 size={20} />Reports
          </a>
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
            <button className="lg:hidden print:hidden text-slate-600 dark:text-slate-300">
              <Menu size={24} />
            </button>
            <div>
              <h2 className="text-xl md:text-3xl font-bold text-slate-900 dark:text-white">Reports</h2>
              <p className="text-slate-500 mt-1 md:mt-2 text-sm">
                Income, expenses and transaction performance
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 print:hidden">
            <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-3 rounded-xl">
              <Search size={18} className="text-slate-400" />
              <input
                type="text"
                placeholder="Search report..."
                value={query}
                onChange={(e) => { setQuery(e.target.value); setPage(1); }}
                className="bg-transparent outline-none py-3 w-44 text-sm dark:text-white"
              />
            </div>

            <button
              onClick={() => setDark(!dark)}
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              className="flex items-center gap-2 border border-slate-200 dark:border-slate-700 px-4 py-3 rounded-xl text-sm text-slate-700 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              {dark ? <Sun size={17} /> : <Moon size={17} />}
              {dark ? "Light" : "Dark"}
            </button>

            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 border border-slate-200 dark:border-slate-700 px-4 py-3 rounded-xl text-sm text-slate-700 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <Printer size={17} />
              Print
            </button>

            <button
              onClick={() => exportCsv(rows)}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl transition"
            >
              <Download size={18} />
              Export
            </button>
          </div>
        </header>

        <div className="p-5 md:p-8">

          {/* Filters */}
          <div className="flex flex-col lg:flex-row justify-between gap-4 mb-8 print:hidden">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Summary</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Showing {rows.length} transactions. Failed payments are not counted in income or expenses.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {PERIODS.map((p) => (
                <button
                  key={p.label}
                  onClick={() => { setPeriod(p); setPage(1); }}
                  className={`px-4 py-2.5 rounded-xl text-sm ${
                    period.label === p.label
                      ? "bg-blue-600 text-white"
                      : "border border-slate-200 dark:border-slate-700 dark:text-white"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Stat cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
            {cards.map((c) => {
              const Icon = c.icon;
              return (
                <div key={c.title} className={`${card} p-5`}>
                  <div className={`p-3 rounded-xl w-fit ${c.color}`}>
                    <Icon size={23} />
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-5">{c.title}</p>
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-2">{c.value}</h3>
                </div>
              );
            })}
          </div>

          {/* Net trend + status pie */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">

            <div className={`${card} xl:col-span-2 min-w-0 p-6`}>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Net balance by day</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
                Income minus expenses for each day
              </p>

              <div className="h-72 w-full min-w-0">
                {dailyData.length === 0 ? (
                  <p className="text-sm text-slate-500 pt-10 text-center">No data for these filters.</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={dailyData}>
                      <defs>
                        <linearGradient id="netColor" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                      <XAxis dataKey="day" axisLine={false} tickLine={false} tick={tickStyle} />
                      <YAxis axisLine={false} tickLine={false} tick={tickStyle} />
                      <Tooltip
                        contentStyle={tooltipStyle}
                        labelStyle={{ color: dark ? "#e2e8f0" : "#0f172a" }}
                        formatter={(v) => [signed(v), "Net"]}
                      />
                      <Area type="monotone" dataKey="net" stroke="#3B82F6" strokeWidth={3} fill="url(#netColor)" />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            <div className={`${card} min-w-0 p-6`}>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Status breakdown</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Transactions by status</p>

              <div className="h-72 w-full min-w-0">
                {statusData.length === 0 ? (
                  <p className="text-sm text-slate-500 pt-10 text-center">No data for these filters.</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3} stroke="none">
                        {statusData.map((s) => (
                          <Cell key={s.name} fill={STATUS_COLORS[s.name]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: dark ? "#e2e8f0" : "#0f172a" }} />
                      <Legend wrapperStyle={{ fontSize: 13, color: "#94A3B8" }} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>

          {/* By type + top customers */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">

            <div className={`${card} xl:col-span-2 min-w-0 p-6`}>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Income and expenses by type</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Compare each transaction type</p>

              <div className="h-72 w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={typeData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                    <XAxis dataKey="type" axisLine={false} tickLine={false} tick={tickStyle} />
                    <YAxis axisLine={false} tickLine={false} tick={tickStyle} />
                    <Tooltip
                      contentStyle={tooltipStyle}
                      labelStyle={{ color: dark ? "#e2e8f0" : "#0f172a" }}
                      cursor={{ fill: dark ? "#1e293b" : "#f1f5f9" }}
                      formatter={(v) => money(v)}
                    />
                    <Legend wrapperStyle={{ fontSize: 13, color: "#94A3B8" }} />
                    <Bar dataKey="Income" fill="#22C55E" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="Expenses" fill="#EF4444" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className={`${card} p-6`}>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Top customers</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">By completed income</p>

              {topCustomers.length === 0 ? (
                <p className="text-sm text-slate-500">No completed income for these filters.</p>
              ) : (
                <ul className="space-y-4">
                  {topCustomers.map((c) => (
                    <li key={c.name}>
                      <div className="flex justify-between text-sm mb-1.5">
                        <span className="font-semibold text-slate-800 dark:text-white">{c.name}</span>
                        <span className="font-bold text-green-600 dark:text-green-400">{money(c.total)}</span>
                      </div>
                      <div className="bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${(c.total / topCustomers[0].total) * 100}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Detailed table */}
          <div className={`${card} overflow-hidden`}>

            <div className="p-6 flex flex-col lg:flex-row justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Detailed report</h3>
                <p className="text-sm text-slate-500 mt-1">Every transaction in the selected period.</p>
              </div>

              <div className="flex flex-wrap gap-2 print:hidden">
                {STATUS_OPTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => { setStatusFilter(s); setPage(1); }}
                    className={`px-4 py-2.5 rounded-xl text-sm ${
                      statusFilter === s
                        ? "bg-blue-600 text-white"
                        : "border border-slate-200 dark:border-slate-700 dark:text-white"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 text-xs uppercase">
                  <tr>
                    <th className="px-6 py-4">Transaction ID</th>
                    <th className="px-6 py-4">Customer</th>
                    <th className="px-6 py-4">Type</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {visible.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-6 py-10 text-center text-sm text-slate-500">
                        No transactions match these filters. Clear the search or choose another period.
                      </td>
                    </tr>
                  )}

                  {visible.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                      <td className="px-6 py-5 text-sm font-semibold text-blue-600">{t.id}</td>
                      <td className="px-6 py-5">
                        <p className="font-semibold text-sm text-slate-800 dark:text-white">{t.name}</p>
                        <p className="text-xs text-slate-400 mt-1">{t.email}</p>
                      </td>
                      <td className="px-6 py-5 text-sm text-slate-600 dark:text-slate-300">{t.type}</td>
                      <td className="px-6 py-5 text-sm text-slate-500">{fullDate(t.date)}</td>
                      <td className={`px-6 py-5 text-sm font-bold ${t.amount > 0 ? "text-green-600" : "text-red-500"}`}>
                        {signed(t.amount)}
                      </td>
                      <td className="px-6 py-5">
                        <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                          t.status === "Completed"
                            ? "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400"
                            : t.status === "Pending"
                            ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-400"
                            : "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400"
                        }`}>
                          {t.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="p-5 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row gap-3 justify-between items-center print:hidden">
              <p className="text-sm text-slate-500">
                {rows.length === 0
                  ? "Showing 0 transactions"
                  : `Showing ${start + 1}–${Math.min(start + PAGE_SIZE, rows.length)} of ${rows.length} transactions`}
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

export default Report;