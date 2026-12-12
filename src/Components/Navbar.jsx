import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import {
  Bell,
  ChevronDown,
  Check,
  Menu,
  Moon,
  Search,
  Sun,
  UserRound,
  Wallet,
  Settings,
  LogIn,
} from "lucide-react";

import { useStore } from "../Store/Usestore";

const roleOptions = [
  { value: "admin", label: "Admin" },
  { value: "viewer", label: "Viewer" },
];

function Navbar({ onMenuToggle }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const {
    darkMode,
    toggleDarkMode,
    role,
    setRole,
    filters,
    setFilters,
  } = useStore();

  const [roleOpen, setRoleOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  // Page Titles
  const pageTitleMap = {
    "/dashboard": "Dashboard",
    "/transactions": "Transactions",
    "/insights": "Insights",
    "/analytics": "Analytics",
    "/reports": "Reports",
    "/settings": "Settings",
    "/beneficiaries": "Beneficiaries",
    "/new-payment": "New Payment",
  };

  const pageTitle = pageTitleMap[pathname] || "Dashboard";

  const roleLabel =
    roleOptions.find((item) => item.value === role)?.label || "Viewer";

  // Change Role
  const handleRoleChange = (newRole) => {
    setRole(newRole);
    setRoleOpen(false);
  };

  // Logout and Navigate to Login
  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");

    setProfileOpen(false);

    navigate("/login");
  };

  // Navigate to Settings
  const handleSettings = () => {
    setProfileOpen(false);
    navigate("/settings");
  };

  // Navigate to Profile
  const handleProfile = () => {
    setProfileOpen(false);
    navigate("/profile");
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-white/95 shadow-sm backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/95">

      <div className="flex h-24 w-full items-center gap-5 px-5 sm:px-8 lg:px-10 xl:px-14">

        {/* LEFT SECTION */}

        <div className="flex shrink-0 items-center gap-4">

          {/* Mobile Menu */}

          <button
            onClick={onMenuToggle}
            aria-label="Toggle sidebar"
            className="rounded-xl border border-slate-200 p-3 text-slate-600 transition hover:bg-slate-100 dark:border-slate-800 dark:text-white dark:hover:bg-slate-800 md:hidden"
          >
            <Menu size={23} />
          </button>

          {/* Logo */}

          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-500 text-white shadow-lg shadow-indigo-500/25">
            <Wallet size={29} strokeWidth={2.2} />
          </div>

          {/* Brand */}

          <div className="leading-tight">
            <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.22em] text-indigo-600 dark:text-indigo-400">
              Fintech Payment
            </p>

            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {pageTitle}
            </h1>
          </div>

        </div>

        {/* SEARCH SECTION */}

        <div className="mx-auto hidden w-full max-w-3xl lg:block">

          <div className="group relative">

            <Search
              size={21}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition group-focus-within:text-indigo-500"
            />

            <input
              type="text"
              placeholder="Search transactions, merchants, payments..."
              value={filters?.search || ""}
              onChange={(e) =>
                setFilters({ search: e.target.value })
              }
              className="h-14 w-full rounded-2xl border border-slate-200 bg-slate-100/80 pl-12 pr-24 text-sm text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:focus:bg-slate-900"
            />

            <span className="absolute right-4 top-1/2 -translate-y-1/2 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-400 dark:border-slate-700 dark:bg-slate-800">
              Ctrl K
            </span>

          </div>

        </div>

        {/* RIGHT SECTION */}

        <div className="ml-auto flex shrink-0 items-center gap-3">

          {/* Notifications */}

          <button
            aria-label="Notifications"
            className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-600 transition hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Bell size={22} />

            <span className="absolute right-2.5 top-2.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-red-500 dark:border-slate-900" />
          </button>

          {/* Dark Mode */}

          <button
            onClick={toggleDarkMode}
            aria-label="Toggle dark mode"
            className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-600 transition hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {darkMode ? (
              <Sun size={22} />
            ) : (
              <Moon size={22} />
            )}
          </button>

          {/* ROLE DROPDOWN */}

          <div className="relative">

            <button
              onClick={() => setRoleOpen((prev) => !prev)}
              aria-expanded={roleOpen}
              className="flex h-12 items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 transition hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
            >

              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-500 text-white">
                <UserRound size={18} />
              </span>

              <span className="hidden xl:inline">
                {roleLabel}
              </span>

              <ChevronDown
                size={17}
                className={`transition-transform ${
                  roleOpen ? "rotate-180" : ""
                }`}
              />

            </button>

            {roleOpen && (

              <div className="absolute right-0 mt-3 w-48 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-800 dark:bg-slate-900">

                {roleOptions.map((option) => (

                  <button
                    key={option.value}
                    onClick={() => handleRoleChange(option.value)}
                    className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm transition ${
                      role === option.value
                        ? "bg-indigo-50 font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
                        : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                    }`}
                  >

                    <span className="flex items-center gap-2">
                      <UserRound size={17} />
                      {option.label}
                    </span>

                    {role === option.value && (
                      <Check size={17} />
                    )}

                  </button>

                ))}

              </div>

            )}

          </div>

          {/* PROFILE DROPDOWN */}

          <div className="relative">

            <button
              onClick={() => setProfileOpen((prev) => !prev)}
              aria-expanded={profileOpen}
              aria-label="Open user profile menu"
              className="flex items-center gap-3 rounded-2xl p-1.5 transition hover:bg-slate-100 dark:hover:bg-slate-900"
            >

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-blue-500 to-emerald-400 text-base font-extrabold text-white shadow-md">
                PG
              </div>

              <div className="hidden text-left xl:block">

                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  Preetham Gowda
                </p>

                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Administrator
                </p>

              </div>

              <ChevronDown
                size={16}
                className={`hidden text-slate-400 transition-transform xl:block ${
                  profileOpen ? "rotate-180" : ""
                }`}
              />

            </button>

            {/* PROFILE MENU */}

            {profileOpen && (

              <div className="absolute right-0 mt-3 w-52 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-800 dark:bg-slate-900">

                {/* My Profile */}

                <button
                  onClick={handleProfile}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <UserRound size={17} />
                  My Profile
                </button>

                {/* Settings */}

                <button
                  onClick={handleSettings}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <Settings size={17} />
                  Settings
                </button>

                <div className="my-1 border-t border-slate-200 dark:border-slate-800" />

                {/* Logout */}

                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                >
                  <LogIn size={17} />
                  Logout
                </button>

              </div>

            )}

          </div>

        </div>

      </div>

    </header>
  );
}

export default Navbar;