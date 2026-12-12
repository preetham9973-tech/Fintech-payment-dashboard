import { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  ArrowLeftRight,
  FileText,
  Settings,
  CreditCard,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Users,
  Sparkles,
  HelpCircle,
} from "lucide-react";

/*
  Each item has its own accent colour for the icon tile.
  Tailwind needs full class names (no string building), so every
  variant (light + dark) is written out here.
*/
const menuItems = [
  {
    title: "Dashboard",
    path: "/Dashboard",
    icon: LayoutDashboard,
    tile: "bg-indigo-50 text-indigo-600 group-hover:bg-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-400 dark:group-hover:bg-indigo-500/20",
    glow: "shadow-indigo-500/30",
  },
  {
    title: "Transactions",
    path: "/Transactions",
    icon: ArrowLeftRight,
    badge: "10",
    tile: "bg-sky-50 text-sky-600 group-hover:bg-sky-100 dark:bg-sky-500/10 dark:text-sky-400 dark:group-hover:bg-sky-500/20",
    glow: "shadow-sky-500/30",
  },

    {
    title: "Analytics",
    path: "/Analytics",
    icon: FileText,
    tile: "bg-rose-50 text-rose-500 group-hover:bg-rose-100 dark:bg-rose-500/10 dark:text-rose-400 dark:group-hover:bg-rose-500/20",
    glow: "shadow-rose-500/30",
  },
  {
    title: "Beneficiaries",
    path: "/Beneficiaries",
    icon: Users,
    tile: "bg-amber-50 text-amber-600 group-hover:bg-amber-100 dark:bg-amber-500/10 dark:text-amber-400 dark:group-hover:bg-amber-500/20",
    glow: "shadow-amber-500/30",
  },
  {
    title: "Sendmoney",
    path: "/Sendmoney",
    icon: 	CreditCard,
    tile: "bg-amber-50 text-amber-600 group-hover:bg-amber-100 dark:bg-amber-500/10 dark:text-amber-400 dark:group-hover:bg-amber-500/20",
    glow: "shadow-amber-500/30",
  },
  {
    title: "Reports",
    path: "/Reports",
    icon: FileText,
    tile: "bg-rose-50 text-rose-500 group-hover:bg-rose-100 dark:bg-rose-500/10 dark:text-rose-400 dark:group-hover:bg-rose-500/20",
    glow: "shadow-rose-500/30",
  },
  {
    title: "Settings",
    path: "/Settings",
    icon: Settings,
    tile: "bg-slate-100 text-slate-600 group-hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:group-hover:bg-slate-700",
    glow: "shadow-slate-500/30",
  },
];

function Sidebar({
  mobileOpen = false,
  setMobileOpen,
  collapsed: collapsedProp,
  setCollapsed: setCollapsedProp,
  darkMode: darkModeProp,
}) {
  // Controlled by the layout when props are passed, so the navbar and
  // page content can resize with the sidebar. Falls back to its own state.
  const [localCollapsed, setLocalCollapsed] = useState(false);
  const collapsed = collapsedProp ?? localCollapsed;
  const setCollapsed = setCollapsedProp ?? setLocalCollapsed;

  // Dark mode: same controlled / uncontrolled pattern. The initial value is
  // the saved choice, or the OS preference if nothing has been saved yet.
  const [localDark] = useState(() => {
    try {
      const saved = localStorage.getItem("theme");
      if (saved) return saved === "dark";
    } catch {
      /* storage unavailable */
    }
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
  });
  const darkMode = darkModeProp ?? localDark;

  // Apply the `dark` class to <html> so every Tailwind dark: variant
  // in the whole app (navbar, pages, etc.) switches together.
  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    try {
      localStorage.setItem("theme", darkMode ? "dark" : "light");
    } catch {
      /* storage unavailable */
    }
  }, [darkMode]);

  const closeMobile = () => {
    setMobileOpen?.(false);
  };

  return (
    <>
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          onClick={closeMobile}
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar
          FIX: `top-25` is not a default Tailwind v3 class, and `h-screen`
          combined with a top offset pushes the bottom buttons off-screen.
          Using an explicit 100px offset and a matching height instead. */}
      <aside
        className={`
          fixed left-0 top-[100px] z-50 flex h-[calc(100vh-100px)] flex-col
          border-r border-slate-200/80 dark:border-slate-800
          bg-[#FCFCFF] text-slate-800
          dark:bg-slate-950 dark:text-slate-200
          shadow-[8px_0_35px_rgba(15,23,42,0.04)]
          dark:shadow-[8px_0_35px_rgba(0,0,0,0.45)]
          transition-all duration-300 ease-in-out
          ${collapsed ? "w-[88px]" : "w-[280px]"}
          ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        {/* Main Content (scrolls) */}
        <div
          className={`min-h-0 flex-1 px-4 py-7 ${
            collapsed ? "overflow-y-auto lg:overflow-visible" : "overflow-y-auto"
          }`}
        >
          {/* Menu Heading */}
          {!collapsed && (
            <div className="mb-4 flex items-center justify-between px-3">
              <span className="text-[11px] font-extrabold uppercase tracking-[2px] text-slate-400 dark:text-slate-500">
                Workspace
              </span>

              <Sparkles size={15} className="text-indigo-400" />
            </div>
          )}

          {/* Navigation */}
          <nav className="space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  onClick={closeMobile}
                  title={collapsed ? item.title : ""}
                  className={({ isActive }) =>
                    `
                    group relative flex items-center rounded-2xl
                    py-2 text-[13.5px] font-semibold
                    outline-none transition-all duration-300
                    focus-visible:ring-2 focus-visible:ring-indigo-400
                    ${collapsed ? "justify-center px-2" : "gap-3.5 px-2.5"}
                    ${
                      isActive
                        ? "bg-gradient-to-r from-indigo-50 via-violet-50/60 to-white text-indigo-800 shadow-[0_6px_20px_-8px_rgba(79,70,229,0.35)] ring-1 ring-indigo-100 dark:from-indigo-500/15 dark:via-violet-500/10 dark:to-transparent dark:text-indigo-200 dark:shadow-none dark:ring-indigo-500/20"
                        : "text-slate-500 hover:translate-x-1 hover:bg-white hover:text-slate-900 hover:shadow-[0_4px_16px_-6px_rgba(15,23,42,0.12)] hover:ring-1 hover:ring-slate-100 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-100 dark:hover:shadow-none dark:hover:ring-slate-800"
                    }
                    `
                  }
                >
                  {({ isActive }) => (
                    <>
                      {/* Active Indicator */}
                      <span
                        className={`absolute -left-4 top-1/2 w-1.5 -translate-y-1/2 rounded-r-full bg-gradient-to-b from-indigo-500 to-violet-600 transition-all duration-300 ${
                          isActive ? "h-8 opacity-100" : "h-0 opacity-0"
                        }`}
                      />

                      {/* Icon Tile */}
                      <span
                        className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-all duration-300 ${
                          isActive
                            ? `bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-lg ${item.glow}`
                            : `${item.tile} group-hover:-rotate-6 group-hover:scale-110`
                        }`}
                      >
                        <Icon size={19} strokeWidth={isActive ? 2.4 : 2.1} />

                        {/* Collapsed badge dot */}
                        {collapsed && item.badge && (
                          <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-rose-500 dark:border-slate-950" />
                        )}
                      </span>

                      {!collapsed && (
                        <span className="flex-1 tracking-tight">{item.title}</span>
                      )}

                      {/* Badge */}
                      {!collapsed && item.badge && (
                        <span className="flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-[10px] font-bold text-rose-600 ring-1 ring-rose-100 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/20">
                          <span className="relative flex h-1.5 w-1.5">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
                            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-rose-500" />
                          </span>
                          {item.badge}
                        </span>
                      )}

                      {/* Hover arrow (expanded, no badge) */}
                      {!collapsed && !item.badge && (
                        <ChevronRight
                          size={16}
                          className={`transition-all duration-300 ${
                            isActive
                              ? "text-indigo-400 opacity-100"
                              : "-translate-x-2 text-slate-300 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 dark:text-slate-600"
                          }`}
                        />
                      )}

                      {/* Collapsed tooltip */}
                      {collapsed && (
                        <span className="pointer-events-none absolute left-[76px] z-50 whitespace-nowrap rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white opacity-0 shadow-xl transition group-hover:opacity-100 dark:bg-slate-800 dark:ring-1 dark:ring-slate-700">
                          {item.title}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Security Card */}
          {!collapsed && (
            <div className="mt-5 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4 dark:border-emerald-500/20 dark:bg-emerald-500/10">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white shadow-sm dark:bg-slate-900 dark:shadow-none">
                  <ShieldCheck
                    size={20}
                    className="text-emerald-600 dark:text-emerald-400"
                  />
                </div>

                <div>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    Security Status
                  </p>

                  <p className="mt-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                    All Systems Protected
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Support */}
          {!collapsed && (
            <div className="mt-8">
              <p className="mb-3 px-3 text-[11px] font-extrabold uppercase tracking-[2px] text-slate-400 dark:text-slate-500">
                General
              </p>

              <button
                type="button"
                className="group flex w-full items-center gap-3.5 rounded-2xl px-2.5 py-2 text-[13.5px] font-semibold text-slate-500 transition-all duration-300 hover:translate-x-1 hover:bg-white hover:text-slate-900 hover:shadow-[0_4px_16px_-6px_rgba(15,23,42,0.12)] hover:ring-1 hover:ring-slate-100 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-100 dark:hover:shadow-none dark:hover:ring-slate-800"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600 transition-all duration-300 group-hover:-rotate-6 group-hover:scale-110 group-hover:bg-teal-100 dark:bg-teal-500/10 dark:text-teal-400 dark:group-hover:bg-teal-500/20">
                  <HelpCircle size={19} strokeWidth={2.1} />
                </span>
                Help &amp; Support
              </button>
            </div>
          )}
        </div>
        {/* FIX: the scrolling "Main Content" div is closed here. In the
            original, it was closed and then a stray extra </div> appeared
            further down, which broke the JSX. */}

        {/* Footer: theme toggle, sign out, collapse
            FIX: these buttons were floating outside any container and
            there was one extra closing </div>. They now live in their own
            pinned footer block so they never scroll away. */}
        <div className="shrink-0 border-t border-slate-200/80 px-4 pb-4 pt-3 dark:border-slate-800">
                {/* Switch */}
                <span
                  className={`relative h-5 w-9 rounded-full transition-colors duration-300 ${
                    darkMode ? "bg-indigo-500" : "bg-slate-300"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all duration-300 ${
                      darkMode ? "left-[18px]" : "left-0.5"
                    }`}
                  />
                </span>

          {/* Collapse (desktop only) */}
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="mt-3 hidden w-full items-center justify-center gap-3 rounded-xl border border-slate-200 py-3 text-xs font-bold text-slate-500 transition-all hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 dark:border-slate-800 dark:text-slate-400 dark:hover:border-indigo-500/40 dark:hover:bg-indigo-500/10 dark:hover:text-indigo-300 lg:flex"
          >
            {collapsed ? (
              <ChevronRight size={19} />
            ) : (
              <>
                <ChevronLeft size={19} />
                Collapse Sidebar
              </>
            )}
          </button>

          {!collapsed && (
            <p className="mt-4 text-center text-[9px] font-bold tracking-[2px] text-slate-300 dark:text-slate-600">
              FINFLOW © 2026
            </p>
          )}
        </div>
      </aside>
    </>
  );
}

export default Sidebar;