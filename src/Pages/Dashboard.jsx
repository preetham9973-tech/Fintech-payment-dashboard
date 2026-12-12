import { useState, useEffect, useMemo } from "react";
import {
  LayoutDashboard,
  Users,
  ShoppingCart,
  Wallet,
  Settings,
  LogOut,
  TrendingUp,
  TrendingDown,
  Menu,
  ArrowUpRight,
  MoreHorizontal,
  Sun,
  Moon,
  Search,
  Download,
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const data = [
  { month: "Jan", revenue: 12000 },
  { month: "Feb", revenue: 18000 },
  { month: "Mar", revenue: 15000 },
  { month: "Apr", revenue: 25000 },
  { month: "May", revenue: 22000 },
  { month: "Jun", revenue: 32000 },
  { month: "Jul", revenue: 28000 },
  { month: "Aug", revenue: 42000 },
  { month: "Sep", revenue: 38000 },
  { month: "Oct", revenue: 50000 },
  { month: "Nov", revenue: 46000 },
  { month: "Dec", revenue: 62000 },
];

const transactions = [
  { id: "#TRX001", name: "Olivia Rhye", email: "olivia@gmail.com", type: "Payment Received", date: "10 Dec 2026", amount: "+$2,500", status: "Completed" },
  { id: "#TRX002", name: "Phoenix Baker", email: "phoenix@gmail.com", type: "Online Purchase", date: "09 Dec 2026", amount: "-$850", status: "Pending" },
  { id: "#TRX003", name: "Lana Steiner", email: "lana@gmail.com", type: "Payment Received", date: "08 Dec 2026", amount: "+$1,200", status: "Completed" },
  { id: "#TRX004", name: "Demi Wilkinson", email: "demi@gmail.com", type: "Refund", date: "07 Dec 2026", amount: "+$450", status: "Completed" },
  { id: "#TRX005", name: "Candice Wu", email: "candice@gmail.com", type: "Subscription", date: "06 Dec 2026", amount: "-$300", status: "Failed" },
  { id: "#TRX006", name: "Natali Craig", email: "natali@gmail.com", type: "Online Purchase", date: "05 Dec 2026", amount: "-$650", status: "Completed" },
  { id: "#TRX007", name: "Drew Cano", email: "drew@gmail.com", type: "Payment Received", date: "04 Dec 2026", amount: "+$3,200", status: "Completed" },
  { id: "#TRX008", name: "Orlando Diggs", email: "orlando@gmail.com", type: "Subscription", date: "03 Dec 2026", amount: "-$150", status: "Pending" },
  { id: "#TRX009", name: "Andi Lane", email: "andi@gmail.com", type: "Online Purchase", date: "02 Dec 2026", amount: "-$920", status: "Completed" },
  { id: "#TRX010", name: "Kate Morrison", email: "kate@gmail.com", type: "Payment Received", date: "01 Dec 2026", amount: "+$1,800", status: "Completed" },

  { id: "#TRX011", name: "John Smith", email: "john@gmail.com", type: "Online Purchase", date: "30 Nov 2026", amount: "-$450", status: "Failed" },
  { id: "#TRX012", name: "Sarah Wilson", email: "sarah@gmail.com", type: "Payment Received", date: "29 Nov 2026", amount: "+$2,100", status: "Completed" },
  { id: "#TRX013", name: "Michael Scott", email: "michael@gmail.com", type: "Refund", date: "28 Nov 2026", amount: "+$350", status: "Pending" },
  { id: "#TRX014", name: "Emma Watson", email: "emma@gmail.com", type: "Subscription", date: "27 Nov 2026", amount: "-$200", status: "Completed" },
  { id: "#TRX015", name: "James Brown", email: "james@gmail.com", type: "Payment Received", date: "26 Nov 2026", amount: "+$4,500", status: "Completed" },
  { id: "#TRX016", name: "Sophia Taylor", email: "sophia@gmail.com", type: "Online Purchase", date: "25 Nov 2026", amount: "-$780", status: "Pending" },
  { id: "#TRX017", name: "William Davis", email: "william@gmail.com", type: "Payment Received", date: "24 Nov 2026", amount: "+$1,650", status: "Completed" },
  { id: "#TRX018", name: "Isabella Moore", email: "isabella@gmail.com", type: "Online Purchase", date: "23 Nov 2026", amount: "-$560", status: "Failed" },
  { id: "#TRX019", name: "Benjamin Clark", email: "benjamin@gmail.com", type: "Refund", date: "22 Nov 2026", amount: "+$250", status: "Completed" },
  { id: "#TRX020", name: "Mia Anderson", email: "mia@gmail.com", type: "Subscription", date: "21 Nov 2026", amount: "-$120", status: "Completed" },

  { id: "#TRX021", name: "Alexander Lee", email: "alexander@gmail.com", type: "Payment Received", date: "20 Nov 2026", amount: "+$5,200", status: "Completed" },
  { id: "#TRX022", name: "Charlotte Hall", email: "charlotte@gmail.com", type: "Online Purchase", date: "19 Nov 2026", amount: "-$1,100", status: "Pending" },
  { id: "#TRX023", name: "Daniel Young", email: "daniel@gmail.com", type: "Payment Received", date: "18 Nov 2026", amount: "+$2,800", status: "Completed" },
  { id: "#TRX024", name: "Amelia King", email: "amelia@gmail.com", type: "Refund", date: "17 Nov 2026", amount: "+$600", status: "Completed" },
  { id: "#TRX025", name: "Henry Wright", email: "henry@gmail.com", type: "Subscription", date: "16 Nov 2026", amount: "-$250", status: "Failed" },
  { id: "#TRX026", name: "Harper Scott", email: "harper@gmail.com", type: "Online Purchase", date: "15 Nov 2026", amount: "-$890", status: "Completed" },
  { id: "#TRX027", name: "Lucas Green", email: "lucas@gmail.com", type: "Payment Received", date: "14 Nov 2026", amount: "+$3,750", status: "Pending" },
  { id: "#TRX028", name: "Evelyn Adams", email: "evelyn@gmail.com", type: "Online Purchase", date: "13 Nov 2026", amount: "-$430", status: "Completed" },
  { id: "#TRX029", name: "Mason Baker", email: "mason@gmail.com", type: "Refund", date: "12 Nov 2026", amount: "+$320", status: "Completed" },
  { id: "#TRX030", name: "Abigail Nelson", email: "abigail@gmail.com", type: "Payment Received", date: "11 Nov 2026", amount: "+$1,950", status: "Completed" },

  { id: "#TRX031", name: "Ethan Carter", email: "ethan@gmail.com", type: "Subscription", date: "10 Nov 2026", amount: "-$180", status: "Pending" },
  { id: "#TRX032", name: "Emily Mitchell", email: "emily@gmail.com", type: "Online Purchase", date: "09 Nov 2026", amount: "-$720", status: "Completed" },
  { id: "#TRX033", name: "Logan Perez", email: "logan@gmail.com", type: "Payment Received", date: "08 Nov 2026", amount: "+$4,100", status: "Completed" },
  { id: "#TRX034", name: "Ella Roberts", email: "ella@gmail.com", type: "Refund", date: "07 Nov 2026", amount: "+$480", status: "Failed" },
  { id: "#TRX035", name: "Jack Turner", email: "jack@gmail.com", type: "Online Purchase", date: "06 Nov 2026", amount: "-$950", status: "Completed" },
  { id: "#TRX036", name: "Grace Phillips", email: "grace@gmail.com", type: "Payment Received", date: "05 Nov 2026", amount: "+$2,350", status: "Pending" },
  { id: "#TRX037", name: "Sebastian Campbell", email: "sebastian@gmail.com", type: "Subscription", date: "04 Nov 2026", amount: "-$400", status: "Completed" },
  { id: "#TRX038", name: "Chloe Parker", email: "chloe@gmail.com", type: "Online Purchase", date: "03 Nov 2026", amount: "-$1,250", status: "Completed" },
  { id: "#TRX039", name: "Aiden Evans", email: "aiden@gmail.com", type: "Payment Received", date: "02 Nov 2026", amount: "+$3,600", status: "Failed" },
  { id: "#TRX040", name: "Victoria Edwards", email: "victoria@gmail.com", type: "Refund", date: "01 Nov 2026", amount: "+$550", status: "Completed" },

  { id: "#TRX041", name: "Samuel Collins", email: "samuel@gmail.com", type: "Online Purchase", date: "31 Oct 2026", amount: "-$680", status: "Pending" },
  { id: "#TRX042", name: "Scarlett Stewart", email: "scarlett@gmail.com", type: "Payment Received", date: "30 Oct 2026", amount: "+$2,900", status: "Completed" },
  { id: "#TRX043", name: "David Sanchez", email: "david@gmail.com", type: "Subscription", date: "29 Oct 2026", amount: "-$220", status: "Completed" },
  { id: "#TRX044", name: "Penelope Morris", email: "penelope@gmail.com", type: "Online Purchase", date: "28 Oct 2026", amount: "-$1,450", status: "Failed" },
  { id: "#TRX045", name: "Matthew Rogers", email: "matthew@gmail.com", type: "Payment Received", date: "27 Oct 2026", amount: "+$5,600", status: "Completed" },
  { id: "#TRX046", name: "Olivia Rhye", email: "olivia@gmail.com", type: "Payment Received", date: "26 Oct 2026", amount: "+$2,500", status: "Completed" },
  { id: "#TRX047", name: "Phoenix Baker", email: "phoenix@gmail.com", type: "Online Purchase", date: "25 Oct 2026", amount: "-$850", status: "Pending" },
  { id: "#TRX048", name: "Lana Steiner", email: "lana@gmail.com", type: "Payment Received", date: "24 Oct 2026", amount: "+$1,200", status: "Completed" },
  { id: "#TRX049", name: "Demi Wilkinson", email: "demi@gmail.com", type: "Refund", date: "23 Oct 2026", amount: "+$450", status: "Completed" },
  { id: "#TRX050", name: "Candice Wu", email: "candice@gmail.com", type: "Subscription", date: "22 Oct 2026", amount: "-$300", status: "Failed" },
  { id: "#TRX051", name: "Natali Craig", email: "natali@gmail.com", type: "Online Purchase", date: "21 Oct 2026", amount: "-$650", status: "Completed" },
];

const stats = [
  {
    title: "Total Revenue",
    value: "$48,294",
    change: "+12.5%",
    icon: Wallet,
    positive: true,
    iconBg: "bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400",
  },
  {
    title: "Total Users",
    value: "12,840",
    change: "+8.2%",
    icon: Users,
    positive: true,
    iconBg: "bg-purple-100 text-purple-600 dark:bg-purple-500/20 dark:text-purple-400",
  },
  {
    title: "Total Orders",
    value: "3,642",
    change: "+15.3%",
    icon: ShoppingCart,
    positive: true,
    iconBg: "bg-orange-100 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400",
  },
  {
    title: "Growth Rate",
    value: "24.8%",
    change: "-2.4%",
    icon: TrendingUp,
    positive: false,
    iconBg: "bg-green-100 text-green-600 dark:bg-green-500/20 dark:text-green-400",
  },
];

const PAGE_SIZE = 10;
const statusOptions = ["All", "Completed", "Pending", "Failed"];

/* Reads the saved theme, or falls back to the device's setting */
function getInitialTheme() {
  try {
    const saved = localStorage.getItem("theme");
    if (saved) return saved === "dark";
  } catch {
    /* storage unavailable, use the device setting below */
  }
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
}

function csvCell(value) {
  const s = String(value ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/* Downloads the given transactions as a CSV file */
function exportCsv(rows) {
  const headers = ["ID", "Customer", "Email", "Type", "Date", "Amount", "Status"];
  const lines = rows.map((t) =>
    [t.id, t.name, t.email, t.type, t.date, t.amount, t.status]
      .map(csvCell)
      .join(",")
  );
  const blob = new Blob([[headers.join(","), ...lines].join("\n")], {
    type: "text/csv",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "transactions.csv";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function Dashboard() {
  const [dark, setDark] = useState(getInitialTheme);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage] = useState(1);

  /* Apply the theme to the whole page and remember it */
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {
      /* storage unavailable, theme still applies for this session */
    }
  }, [dark]);

  /* Search and status filter for the transactions table */
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return transactions.filter((t) => {
      const matchesStatus = statusFilter === "All" || t.status === statusFilter;
      const matchesQuery =
        !q ||
        t.id.toLowerCase().includes(q) ||
        t.name.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q) ||
        t.type.toLowerCase().includes(q) ||
        t.status.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [query, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const visible = filtered.slice(start, start + PAGE_SIZE);

  /* Chart colours that change with the theme */
  const gridColor = dark ? "#334155" : "#E2E8F0";
  const tooltipStyle = {
    backgroundColor: dark ? "#0f172a" : "#ffffff",
    border: `1px solid ${dark ? "#334155" : "#e2e8f0"}`,
    borderRadius: "12px",
    fontSize: "13px",
    color: dark ? "#e2e8f0" : "#0f172a",
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex">

      {/* Sidebar */}
      <aside className="hidden lg:flex w-60 shrink-0 sticky top-0 h-screen overflow-y-auto bg-slate-950 dark:bg-slate-900 dark:border-r dark:border-slate-800 text-white flex-col p-6">

        <h1 className="text-2xl font-bold mb-10">
          <span className="text-blue-500">N</span>exaPanel
        </h1>

        <p className="text-xs text-slate-500 uppercase mb-4">
          Main Menu
        </p>

        <nav className="space-y-2">

          <a href="#" className="flex items-center gap-3 p-3 rounded-xl bg-blue-600 text-white">
            <LayoutDashboard size={20} />
            Dashboard
          </a>

          <a href="#" className="flex items-center gap-3 p-3 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white">
            <Users size={20} />
            Customers
          </a>

          <a href="#" className="flex items-center gap-3 p-3 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white">
            <ShoppingCart size={20} />
            Orders
          </a>

          <a href="#" className="flex items-center gap-3 p-3 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white">
            <Wallet size={20} />
            Transactions
          </a>

        </nav>

        <div className="mt-10">
          <p className="text-xs text-slate-500 uppercase mb-4">
            Preferences
          </p>

          <a href="#" className="flex items-center gap-3 p-3 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white">
            <Settings size={20} />
            Settings
          </a>
        </div>

        <div className="mt-auto border-t border-slate-800 pt-5">
          <div className="flex items-center gap-3 mb-5">
            <img
              src="https://i.pravatar.cc/100?img=12"
              alt="Admin"
              className="w-10 h-10 rounded-full"
            />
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

      {/* Main Content */}
      <main className="flex-1 min-w-0">

        {/* Navbar (same style as the Transactions page) */}
        <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-5 md:px-8 py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">

          <div className="flex items-center gap-4">
            <button className="lg:hidden text-slate-600 dark:text-slate-300">
              <Menu size={24} />
            </button>

            <div>
              <h2 className="text-xl md:text-3xl font-bold text-slate-900 dark:text-white">
                Welcome back, Preetham Gowda!
              </h2>
              <p className="text-slate-500 mt-1 md:mt-2 text-sm">
                What's happening today?
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-3 rounded-xl">
              <Search size={18} className="text-slate-400" />
              <input
                type="text"
                placeholder="Search transactions..."
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                className="bg-transparent outline-none py-3 w-44 text-sm dark:text-white"
              />
            </div>

            <button
              onClick={() => setDark(!dark)}
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              title={dark ? "Switch to light mode" : "Switch to dark mode"}
              className="flex items-center gap-2 border border-slate-200 dark:border-slate-700 px-4 py-3 rounded-xl text-sm text-slate-700 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              {dark ? <Sun size={17} /> : <Moon size={17} />}
              {dark ? "Light" : "Dark"}
            </button>

            <button
              onClick={() => exportCsv(filtered)}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl transition"
            >
              <Download size={18} />
              Export
            </button>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="p-5 md:p-8">

          {/* Heading */}
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">

            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Overview
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Here is what's happening with your business today.
              </p>
            </div>

          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">

            {stats.map((item, index) => {
              const Icon = item.icon;

              return (
                <div
                  key={index}
                  className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-md transition"
                >

                  <div className="flex justify-between items-center">

                    <div className={`p-3 rounded-xl ${item.iconBg}`}>
                      <Icon size={23} />
                    </div>

                    <button className="text-slate-400">
                      <MoreHorizontal size={22} />
                    </button>

                  </div>

                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-5">
                    {item.title}
                  </p>

                  <div className="flex items-center justify-between mt-2">

                    <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                      {item.value}
                    </h3>

                    <span className={`flex items-center gap-1 text-xs font-semibold ${
                      item.positive ? "text-green-600 dark:text-green-400" : "text-red-500 dark:text-red-400"
                    }`}>
                      {item.positive ? (
                        <TrendingUp size={15} />
                      ) : (
                        <TrendingDown size={15} />
                      )}
                      {item.change}
                    </span>

                  </div>

                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">
                    Compared to last month
                  </p>

                </div>
              );
            })}

          </div>

          {/* Chart and Side Card */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">

            {/* Revenue Chart */}
            <div className="xl:col-span-2 min-w-0 bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm">

              <div className="flex justify-between items-center mb-6">

                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Revenue Analytics
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Monthly revenue performance
                  </p>
                </div>

                <button className="text-slate-500 dark:text-slate-400 hover:text-blue-600">
                  <MoreHorizontal />
                </button>

              </div>

              <div className="h-72 w-full min-w-0">

                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data}>

                    <defs>
                      <linearGradient id="revenueColor" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                      </linearGradient>
                    </defs>

                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />

                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#94A3B8", fontSize: 12 }}
                    />

                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#94A3B8", fontSize: 12 }}
                    />

                    <Tooltip
                      contentStyle={tooltipStyle}
                      labelStyle={{ color: dark ? "#e2e8f0" : "#0f172a" }}
                      cursor={{ stroke: gridColor }}
                    />

                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#3B82F6"
                      strokeWidth={3}
                      fill="url(#revenueColor)"
                    />

                  </AreaChart>
                </ResponsiveContainer>

              </div>

            </div>

            {/* Growth Card */}
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 dark:from-blue-700 dark:to-indigo-900 rounded-2xl p-6 text-white shadow-lg">

              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-lg">
                  Business Growth
                </h3>
                <ArrowUpRight size={22} />
              </div>

              <p className="text-blue-100 text-sm mt-2">
                Your business is performing well this year.
              </p>

              <h2 className="text-5xl font-bold mt-10">
                24.8%
              </h2>

              <p className="text-blue-100 text-sm mt-2">
                Overall growth rate
              </p>

              <div className="mt-10 bg-white/20 rounded-full h-2">
                <div className="bg-white h-2 rounded-full w-3/4"></div>
              </div>

              <div className="flex justify-between text-xs text-blue-100 mt-3">
                <span>Monthly Target</span>
                <span>75%</span>
              </div>

              <button className="mt-8 w-full bg-white text-blue-700 py-3 rounded-xl font-semibold hover:bg-blue-50 transition">
                View Analytics
              </button>

            </div>

          </div>

          {/* Transactions table (same style as the Transactions page) */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">

            <div className="p-6 flex flex-col lg:flex-row justify-between gap-4">

              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  Recent Transactions
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  View all your recent payment activities.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {statusOptions.map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      setStatusFilter(s);
                      setPage(1);
                    }}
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
                    <th className="px-6 py-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">

                  {visible.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-6 py-10 text-center text-sm text-slate-500"
                      >
                        No transactions match your search.
                      </td>
                    </tr>
                  )}

                  {visible.map((item) => (

                    <tr
                      key={item.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition"
                    >

                      <td className="px-6 py-5 text-sm font-semibold text-blue-600">
                        {item.id}
                      </td>

                      <td className="px-6 py-5">
                        <p className="font-semibold text-sm text-slate-800 dark:text-white">
                          {item.name}
                        </p>
                        <p className="text-xs text-slate-400 mt-1">
                          {item.email}
                        </p>
                      </td>

                      <td className="px-6 py-5 text-sm text-slate-600 dark:text-slate-300">
                        {item.type}
                      </td>

                      <td className="px-6 py-5 text-sm text-slate-500">
                        {item.date}
                      </td>

                      <td className={`px-6 py-5 text-sm font-bold ${
                        item.amount.startsWith("+")
                          ? "text-green-600"
                          : "text-red-500"
                      }`}>
                        {item.amount}
                      </td>

                      <td className="px-6 py-5">
                        <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                          item.status === "Completed"
                            ? "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400"
                            : item.status === "Pending"
                            ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-400"
                            : "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400"
                        }`}>
                          {item.status}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <button className="text-slate-400 hover:text-blue-600">
                          <MoreHorizontal size={20} />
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
                  : `Showing ${start + 1}–${Math.min(
                      start + PAGE_SIZE,
                      filtered.length
                    )} of ${filtered.length} transactions`}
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

          {/* Footer */}
          <footer className="text-center text-sm text-slate-400 dark:text-slate-500 mt-8">
            © 2026 .All rights reserved.
          </footer>

        </div>

      </main>

    </div>
  );
}

export default Dashboard;