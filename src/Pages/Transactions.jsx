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
  Clock,
  Eye,
  X,
  ArrowUpDown,
} from "lucide-react";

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

const LATEST = new Date(2026, 11, 10); // 10 Dec 2026

const INITIAL = RAW.map((row, i) => {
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
const PAGE_SIZE = 10;
const STATUS_OPTIONS = ["All", "Completed", "Pending", "Failed"];
const TYPE_OPTIONS = ["All types", ...Object.values(TYPES)];
const SORT_OPTIONS = [
  { value: "date-desc", label: "Newest first" },
  { value: "date-asc", label: "Oldest first" },
  { value: "amount-desc", label: "Amount: high to low" },
  { value: "amount-asc", label: "Amount: low to high" },
];

const money = (n) =>
  `${n < 0 ? "-" : ""}$${Math.abs(n).toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
const signed = (n) => `${n > 0 ? "+" : ""}${money(n)}`;
const fullDate = (d) =>
  d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

const statusClass = (s) =>
  s === "Completed"
    ? "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400"
    : s === "Pending"
    ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-400"
    : "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400";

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
  a.download = "transactions.csv";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* ---------------- Page ---------------- */
function Transactions() {
  const [dark, setDark] = useState(getInitialTheme);
  const [items, setItems] = useState(INITIAL);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All types");
  const [sort, setSort] = useState("date-desc");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState([]);
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {
      /* theme still applies for this session */
    }
  }, [dark]);

  /* Close the detail window with the Escape key */
  useEffect(() => {
    if (!detail) return;
    const onKey = (e) => e.key === "Escape" && setDetail(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detail]);

  const resetPage = () => setPage(1);

  /* Search, filters and sorting */
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = items.filter((t) => {
      if (statusFilter !== "All" && t.status !== statusFilter) return false;
      if (typeFilter !== "All types" && t.type !== typeFilter) return false;
      if (!q) return true;
      return (
        t.id.toLowerCase().includes(q) ||
        t.name.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q) ||
        t.type.toLowerCase().includes(q)
      );
    });
    const [key, dir] = sort.split("-");
    return list.sort((a, b) => {
      const diff = key === "date" ? a.date - b.date : a.amount - b.amount;
      return dir === "asc" ? diff : -diff;
    });
  }, [items, query, statusFilter, typeFilter, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const visible = filtered.slice(start, start + PAGE_SIZE);

  /* Summary cards (always for the full list, not the filtered one) */
  const stats = useMemo(() => {
    const done = items.filter((t) => t.status === "Completed");
    return {
      total: items.length,
      received: done.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0),
      spent: done.filter((t) => t.amount < 0).reduce((s, t) => s - t.amount, 0),
      pending: items.filter((t) => t.status === "Pending").length,
    };
  }, [items]);

  const cards = [
    { title: "All transactions", value: stats.total, icon: Wallet, color: "bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400" },
    { title: "Money received", value: money(stats.received), icon: TrendingUp, color: "bg-green-100 text-green-600 dark:bg-green-500/20 dark:text-green-400" },
    { title: "Money spent", value: money(stats.spent), icon: TrendingDown, color: "bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400" },
    { title: "Waiting for approval", value: stats.pending, icon: Clock, color: "bg-yellow-100 text-yellow-600 dark:bg-yellow-500/20 dark:text-yellow-400" },
  ];

  /* Selection */
  const visibleIds = visible.map((t) => t.id);
  const allVisibleSelected = visibleIds.length > 0 && visibleIds.every((id) => selected.includes(id));
  const toggleOne = (id) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const toggleAllVisible = () =>
    setSelected((s) =>
      allVisibleSelected ? s.filter((id) => !visibleIds.includes(id)) : [...new Set([...s, ...visibleIds])]
    );

  /* Change a transaction's status from the detail window */
  const updateStatus = (id, status) => {
    setItems((list) => list.map((t) => (t.id === id ? { ...t, status } : t)));
    setDetail((d) => (d && d.id === id ? { ...d, status } : d));
  };

  const navItem = "flex items-center gap-3 p-3 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white";
  const card = "bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm";
  const select =
    "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-white rounded-xl px-3 py-2.5 text-sm outline-none";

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
          <a href="#" className="flex items-center gap-3 p-3 rounded-xl bg-blue-600 text-white">
            <Wallet size={20} />Transactions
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
              <h2 className="text-xl md:text-3xl font-bold text-slate-900 dark:text-white">Transactions</h2>
              <p className="text-slate-500 mt-1 md:mt-2 text-sm">View and manage all payment activity</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-3 rounded-xl">
              <Search size={18} className="text-slate-400" />
              <input
                type="text"
                placeholder="Search transactions..."
                value={query}
                onChange={(e) => { setQuery(e.target.value); resetPage(); }}
                className="bg-transparent outline-none py-3 w-48 text-sm dark:text-white"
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
              onClick={() =>
                exportCsv(selected.length ? items.filter((t) => selected.includes(t.id)) : filtered)
              }
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl transition"
            >
              <Download size={18} />
              {selected.length ? `Export ${selected.length} selected` : "Export"}
            </button>
          </div>
        </header>

        <div className="p-5 md:p-8">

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

          {/* Table card */}
          <div className={`{card} overflow-hidden`}>

            <div className="p-6 flex flex-col gap-4">

              <div className="flex flex-col lg:flex-row justify-between gap-4">
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">All transactions</h3>
                  <p className="text-sm text-slate-500 mt-1">
                    {filtered.length} of {items.length} transactions
                    {selected.length > 0 && ` · ${selected.length} selected`}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {STATUS_OPTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => { setStatusFilter(s); resetPage(); }}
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

              <div className="flex flex-wrap gap-3 items-center">
                <select
                  value={typeFilter}
                  onChange={(e) => { setTypeFilter(e.target.value); resetPage(); }}
                  className={select}
                  aria-label="Filter by type"
                >
                  {TYPE_OPTIONS.map((t) => <option key={t}>{t}</option>)}
                </select>

                <div className="flex items-center gap-2">
                  <ArrowUpDown size={16} className="text-slate-400" />
                  <select
                    value={sort}
                    onChange={(e) => { setSort(e.target.value); resetPage(); }}
                    className={select}
                    aria-label="Sort transactions"
                  >
                    {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>

                {selected.length > 0 && (
                  <button
                    onClick={() => setSelected([])}
                    className="text-sm text-blue-600 hover:underline"
                  >
                    Clear selection
                  </button>
                )}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 text-xs uppercase">
                  <tr>
                    <th className="px-6 py-4 w-10">
                      <input
                        type="checkbox"
                        checked={allVisibleSelected}
                        onChange={toggleAllVisible}
                        aria-label="Select all transactions on this page"
                        className="accent-blue-600"
                      />
                    </th>
                    <th className="px-6 py-4">Transaction ID</th>
                    <th className="px-6 py-4">Customer</th>
                    <th className="px-6 py-4">Type</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {visible.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-6 py-10 text-center text-sm text-slate-500">
                        No transactions match these filters. Clear the search or choose another status.
                      </td>
                    </tr>
                  )}

                  {visible.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                      <td className="px-6 py-5">
                        <input
                          type="checkbox"
                          checked={selected.includes(t.id)}
                          onChange={() => toggleOne(t.id)}
                          aria-label={`Select ${t.id}`}
                          className="accent-blue-600"
                        />
                      </td>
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
                        <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${statusClass(t.status)}`}>
                          {t.status}
                        </span>
                      </td>
                      <td className="px-6 py-5">
                        <button
                          onClick={() => setDetail(t)}
                          aria-label={`View ${t.id}`}
                          className="text-slate-400 hover:text-blue-600"
                        >
                          <Eye size={20} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="p-5 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row gap-3 justify-between items-center">
              <p className="text-sm text-slate-500">
                {filtered.length === 0
                  ? "Showing 0 transactions"
                  : `Showing ${start + 1}–${Math.min(start + PAGE_SIZE, filtered.length)} of ${filtered.length} transactions`}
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

      {/* Transaction detail window */}
      {detail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60"
          onClick={() => setDetail(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Transaction ${detail.id}`}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xl p-6"
          >
            <div className="flex justify-between items-start mb-6">
              <div>
                <p className="text-sm font-semibold text-blue-600">{detail.id}</p>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1">{detail.name}</h3>
                <p className="text-sm text-slate-500">{detail.email}</p>
              </div>
              <button
                onClick={() => setDetail(null)}
                aria-label="Close"
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X size={22} />
              </button>
            </div>

            <p className={`text-3xl font-bold mb-6 ${detail.amount > 0 ? "text-green-600" : "text-red-500"}`}>
              {signed(detail.amount)}
            </p>

            <dl className="space-y-3 text-sm mb-6">
              <div className="flex justify-between">
                <dt className="text-slate-500">Type</dt>
                <dd className="font-semibold text-slate-800 dark:text-white">{detail.type}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Date</dt>
                <dd className="font-semibold text-slate-800 dark:text-white">{fullDate(detail.date)}</dd>
              </div>
              <div className="flex justify-between items-center">
                <dt className="text-slate-500">Status</dt>
                <dd>
                  <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${statusClass(detail.status)}`}>
                    {detail.status}
                  </span>
                </dd>
              </div>
            </dl>

            <div className="flex gap-3">
              {detail.status === "Pending" && (
                <button
                  onClick={() => updateStatus(detail.id, "Completed")}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold transition"
                >
                  Mark as completed
                </button>
              )}
              {detail.status === "Failed" && (
                <button
                  onClick={() => updateStatus(detail.id, "Pending")}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold transition"
                >
                  Retry payment
                </button>
              )}
              <button
                onClick={() => setDetail(null)}
                className="flex-1 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-white py-3 rounded-xl font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Transactions;
