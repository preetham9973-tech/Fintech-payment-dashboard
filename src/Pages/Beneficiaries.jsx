import { useState, useEffect, useMemo } from "react";
import {
  LayoutDashboard,
  Users,
  ShoppingCart,
  Wallet,
  BarChart3,
  Contact,
  Settings,
  LogOut,
  Menu,
  Sun,
  Moon,
  Search,
  Download,
  Plus,
  Star,
  Trash2,
  BadgeCheck,
  Clock,
  X,
  Landmark,
} from "lucide-react";

/* ---------------- Data ----------------
   Replace this list with your API data when you are ready.
   Only the last 4 digits of an account number are stored here. */
const CATEGORIES = ["Family", "Friend", "Vendor", "Employee"];

const INITIAL = [
  { id: 1, name: "Olivia Rhye", email: "olivia@gmail.com", bank: "Chase Bank", last4: "4821", category: "Family", verified: true, favorite: true, sent: 12500, last: "10 Dec 2026" },
  { id: 2, name: "Phoenix Baker", email: "phoenix@gmail.com", bank: "Bank of America", last4: "7710", category: "Vendor", verified: true, favorite: false, sent: 4250, last: "09 Dec 2026" },
  { id: 3, name: "Lana Steiner", email: "lana@gmail.com", bank: "Wells Fargo", last4: "3092", category: "Friend", verified: true, favorite: true, sent: 2400, last: "08 Dec 2026" },
  { id: 4, name: "Demi Wilkinson", email: "demi@gmail.com", bank: "Citibank", last4: "6655", category: "Employee", verified: true, favorite: false, sent: 9800, last: "05 Dec 2026" },
  { id: 5, name: "Candice Wu", email: "candice@gmail.com", bank: "HSBC", last4: "1188", category: "Vendor", verified: false, favorite: false, sent: 0, last: "Never" },
  { id: 6, name: "Natali Craig", email: "natali@gmail.com", bank: "Chase Bank", last4: "9034", category: "Family", verified: true, favorite: true, sent: 7300, last: "03 Dec 2026" },
  { id: 7, name: "Drew Cano", email: "drew@gmail.com", bank: "US Bank", last4: "2576", category: "Friend", verified: true, favorite: false, sent: 1600, last: "28 Nov 2026" },
  { id: 8, name: "Orlando Diggs", email: "orlando@gmail.com", bank: "Capital One", last4: "8423", category: "Employee", verified: false, favorite: false, sent: 0, last: "Never" },
  { id: 9, name: "Andi Lane", email: "andi@gmail.com", bank: "PNC Bank", last4: "5307", category: "Vendor", verified: true, favorite: false, sent: 15200, last: "26 Nov 2026" },
  { id: 10, name: "Kate Morrison", email: "kate@gmail.com", bank: "TD Bank", last4: "4469", category: "Family", verified: true, favorite: false, sent: 5400, last: "20 Nov 2026" },
  { id: 11, name: "Sarah Wilson", email: "sarah@gmail.com", bank: "Wells Fargo", last4: "7781", category: "Friend", verified: true, favorite: false, sent: 950, last: "14 Nov 2026" },
  { id: 12, name: "James Brown", email: "james@gmail.com", bank: "Citibank", last4: "3315", category: "Employee", verified: true, favorite: true, sent: 21800, last: "01 Dec 2026" },
];

const PAGE_SIZE = 9;
const FILTERS = ["All", "Favorites", "Verified", "Pending"];
const EMPTY_FORM = { name: "", email: "", bank: "", account: "", category: "Friend" };

const money = (n) => `$${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
const initials = (name) =>
  name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();

const AVATAR_COLORS = [
  "bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400",
  "bg-purple-100 text-purple-600 dark:bg-purple-500/20 dark:text-purple-400",
  "bg-orange-100 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400",
  "bg-green-100 text-green-600 dark:bg-green-500/20 dark:text-green-400",
];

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
  const headers = ["Name", "Email", "Bank", "Account", "Category", "Verified", "Total sent", "Last transfer"];
  const lines = rows.map((b) =>
    [b.name, b.email, b.bank, `****${b.last4}`, b.category, b.verified ? "Yes" : "No", b.sent, b.last]
      .map(csvCell)
      .join(",")
  );
  const blob = new Blob([[headers.join(","), ...lines].join("\n")], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "beneficiaries.csv";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* Shared pop-up window. Escape or a click outside closes it. */
function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xl p-6"
      >
        <div className="flex justify-between items-center mb-5">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">{title}</h3>
          <button onClick={onClose} aria-label="Close" className="text-slate-400 hover:text-slate-700 dark:hover:text-white">
            <X size={22} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ---------------- Page ---------------- */
function Beneficiaries() {
  const [dark, setDark] = useState(getInitialTheme);
  const [items, setItems] = useState(INITIAL);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [category, setCategory] = useState("All categories");
  const [page, setPage] = useState(1);

  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [toRemove, setToRemove] = useState(null);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {
      /* theme still applies for this session */
    }
  }, [dark]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((b) => {
      if (filter === "Favorites" && !b.favorite) return false;
      if (filter === "Verified" && !b.verified) return false;
      if (filter === "Pending" && b.verified) return false;
      if (category !== "All categories" && b.category !== category) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.email.toLowerCase().includes(q) ||
        b.bank.toLowerCase().includes(q) ||
        b.last4.includes(q)
      );
    });
  }, [items, query, filter, category]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const visible = filtered.slice(start, start + PAGE_SIZE);

  const cards = [
    { title: "Total beneficiaries", value: items.length, icon: Contact, color: "bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400" },
    { title: "Favorites", value: items.filter((b) => b.favorite).length, icon: Star, color: "bg-orange-100 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400" },
    { title: "Verified", value: items.filter((b) => b.verified).length, icon: BadgeCheck, color: "bg-green-100 text-green-600 dark:bg-green-500/20 dark:text-green-400" },
    { title: "Waiting for verification", value: items.filter((b) => !b.verified).length, icon: Clock, color: "bg-yellow-100 text-yellow-600 dark:bg-yellow-500/20 dark:text-yellow-400" },
  ];

  /* Actions */
  const toggleFavorite = (id) =>
    setItems((list) => list.map((b) => (b.id === id ? { ...b, favorite: !b.favorite } : b)));
  const verify = (id) =>
    setItems((list) => list.map((b) => (b.id === id ? { ...b, verified: true } : b)));
  const confirmRemove = () => {
    setItems((list) => list.filter((b) => b.id !== toRemove.id));
    setToRemove(null);
  };

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setErrors({});
    setShowAdd(true);
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Enter the beneficiary's full name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = "Enter a valid email address.";
    if (!form.bank.trim()) e.bank = "Enter the bank name.";
    if (!/^\d{8,18}$/.test(form.account)) e.account = "Account number must be 8 to 18 digits.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const addBeneficiary = (e) => {
    e.preventDefault();
    if (!validate()) return;
    setItems((list) => [
      {
        id: Date.now(),
        name: form.name.trim(),
        email: form.email.trim(),
        bank: form.bank.trim(),
        last4: form.account.slice(-4),
        category: form.category,
        verified: false,
        favorite: false,
        sent: 0,
        last: "Never",
      },
      ...list,
    ]);
    setShowAdd(false);
    setFilter("All");
    setCategory("All categories");
    setQuery("");
    setPage(1);
  };

  const setField = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const navItem = "flex items-center gap-3 p-3 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white";
  const card = "bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm";
  const inputClass =
    "w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500";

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
          <a href="#" className="flex items-center gap-3 p-3 rounded-xl bg-blue-600 text-white">
            <Contact size={20} />Beneficiaries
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
              <h2 className="text-xl md:text-3xl font-bold text-slate-900 dark:text-white">Beneficiaries</h2>
              <p className="text-slate-500 mt-1 md:mt-2 text-sm">Manage the people and businesses you send money to</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-3 rounded-xl">
              <Search size={18} className="text-slate-400" />
              <input
                type="text"
                placeholder="Search beneficiaries..."
                value={query}
                onChange={(e) => { setQuery(e.target.value); setPage(1); }}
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
              onClick={() => exportCsv(filtered)}
              className="flex items-center gap-2 border border-slate-200 dark:border-slate-700 px-4 py-3 rounded-xl text-sm text-slate-700 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <Download size={17} />
              Export
            </button>

            <button
              onClick={openAdd}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl transition"
            >
              <Plus size={18} />
              Add beneficiary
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

          {/* Filters */}
          <div className="flex flex-col lg:flex-row justify-between gap-4 mb-6">
            <div className="flex flex-wrap gap-2">
              {FILTERS.map((f) => (
                <button
                  key={f}
                  onClick={() => { setFilter(f); setPage(1); }}
                  className={`px-4 py-2.5 rounded-xl text-sm ${
                    filter === f
                      ? "bg-blue-600 text-white"
                      : "border border-slate-200 dark:border-slate-700 dark:text-white"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            <select
              value={category}
              onChange={(e) => { setCategory(e.target.value); setPage(1); }}
              aria-label="Filter by category"
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-white rounded-xl px-3 py-2.5 text-sm outline-none"
            >
              <option>All categories</option>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>

          {/* Beneficiary cards */}
          {visible.length === 0 ? (
            <div className={`${card} p-10 text-center`}>
              <p className="font-semibold text-slate-800 dark:text-white">No beneficiaries found</p>
              <p className="text-sm text-slate-500 mt-1">
                Clear the search or filters, or add a new beneficiary.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {visible.map((b) => (
                <div key={b.id} className={`${card} p-5 hover:shadow-md transition flex flex-col`}>

                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-12 h-12 shrink-0 rounded-full flex items-center justify-center font-bold ${AVATAR_COLORS[b.id % AVATAR_COLORS.length]}`}>
                        {initials(b.name)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-semibold text-slate-900 dark:text-white truncate">{b.name}</h3>
                        <p className="text-xs text-slate-400 truncate">{b.email}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => toggleFavorite(b.id)}
                      aria-label={b.favorite ? `Remove ${b.name} from favorites` : `Add ${b.name} to favorites`}
                      aria-pressed={b.favorite}
                      className={b.favorite ? "text-yellow-500" : "text-slate-300 dark:text-slate-600 hover:text-yellow-500"}
                    >
                      <Star size={20} fill={b.favorite ? "currentColor" : "none"} />
                    </button>
                  </div>

                  <div className="flex items-center gap-2 mt-5 text-sm text-slate-600 dark:text-slate-300">
                    <Landmark size={16} className="text-slate-400 shrink-0" />
                    <span className="truncate">{b.bank}</span>
                    <span className="text-slate-400">••••{b.last4}</span>
                  </div>

                  <div className="flex items-center gap-2 mt-4">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {b.category}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      b.verified
                        ? "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400"
                        : "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-400"
                    }`}>
                      {b.verified ? "Verified" : "Pending"}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mt-5 pt-5 border-t border-slate-100 dark:border-slate-800">
                    <div>
                      <p className="text-xs text-slate-500">Total sent</p>
                      <p className="font-bold text-slate-900 dark:text-white mt-1">{money(b.sent)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Last transfer</p>
                      <p className="font-semibold text-sm text-slate-700 dark:text-slate-300 mt-1">{b.last}</p>
                    </div>
                  </div>

                  <div className="flex gap-2 mt-5">
                    {!b.verified && (
                      <button
                        onClick={() => verify(b.id)}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl text-sm font-semibold transition"
                      >
                        Verify
                      </button>
                    )}
                    <button
                      onClick={() => setToRemove(b)}
                      className="flex-1 flex items-center justify-center gap-2 border border-slate-200 dark:border-slate-700 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 py-2.5 rounded-xl text-sm font-semibold transition"
                    >
                      <Trash2 size={16} />
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-between items-center">
            <p className="text-sm text-slate-500">
              {filtered.length === 0
                ? "Showing 0 beneficiaries"
                : `Showing ${start + 1}–${Math.min(start + PAGE_SIZE, filtered.length)} of ${filtered.length} beneficiaries`}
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

          <footer className="text-center text-sm text-slate-400 dark:text-slate-500 mt-8">
            © 2026 NexaPanel. All rights reserved.
          </footer>
        </div>
      </main>

      {/* Add beneficiary */}
      {showAdd && (
        <Modal title="Add beneficiary" onClose={() => setShowAdd(false)}>
          <form onSubmit={addBeneficiary} noValidate className="space-y-4">
            {[
              ["name", "Full name", "text", "Jane Cooper"],
              ["email", "Email address", "email", "jane@example.com"],
              ["bank", "Bank name", "text", "Chase Bank"],
              ["account", "Account number", "text", "8 to 18 digits"],
            ].map(([key, label, type, placeholder]) => (
              <div key={key}>
                <label htmlFor={`f-${key}`} className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {label}
                </label>
                <input
                  id={`f-${key}`}
                  type={type}
                  inputMode={key === "account" ? "numeric" : undefined}
                  placeholder={placeholder}
                  value={form[key]}
                  onChange={setField(key)}
                  className={inputClass}
                />
                {errors[key] && <p className="text-xs text-red-500 mt-1.5">{errors[key]}</p>}
              </div>
            ))}

            <div>
              <label htmlFor="f-category" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Category
              </label>
              <select id="f-category" value={form.category} onChange={setField("category")} className={inputClass}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="flex-1 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-white py-3 rounded-xl font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold transition"
              >
                Save beneficiary
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Remove confirmation */}
      {toRemove && (
        <Modal title="Remove beneficiary" onClose={() => setToRemove(null)}>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Remove <span className="font-semibold">{toRemove.name}</span> from your beneficiaries? You can add them again later.
          </p>
          <div className="flex gap-3 mt-6">
            <button
              onClick={() => setToRemove(null)}
              className="flex-1 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-white py-3 rounded-xl font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              Keep
            </button>
            <button
              onClick={confirmRemove}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-semibold transition"
            >
              Remove
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

export default Beneficiaries;