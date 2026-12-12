import { useState, useEffect, useRef, useId } from "react";
import {
  LayoutDashboard,
  Users,
  ShoppingCart,
  Wallet,
  Contact,
  BarChart3,
  Settings as SettingsIcon,
  LogOut,
  Menu,
  User,
  Lock,
  Bell,
  SlidersHorizontal,
  Eye,
  EyeOff,
  ShieldCheck,
  Monitor,
  Smartphone,
  Trash2,
  X,
} from "lucide-react";

/* ---------------- Constants ---------------- */
const tabs = [
  { id: "profile", label: "Profile", icon: User },
  { id: "security", label: "Security", icon: Lock },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "preferences", label: "Preferences", icon: SlidersHorizontal },
];

const cardClass =
  "bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800";
const inputClass =
  "w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500";
const labelClass = "text-sm text-slate-600 dark:text-slate-300";
const primaryBtn =
  "bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl text-sm transition";
const navItem =
  "flex items-center gap-3 p-3 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white";

const DEVICES = [
  { id: 1, name: "Chrome on Windows", place: "Bengaluru, India", current: true, icon: Monitor },
  { id: 2, name: "Fintech app on Android", place: "Bengaluru, India", current: false, icon: Smartphone },
];

const CURRENCIES = [["USD", "US Dollar ($)"], ["INR", "Indian Rupee (₹)"], ["EUR", "Euro (€)"], ["GBP", "British Pound (£)"]];
const LANGUAGES = [["English", "English"], ["Hindi", "Hindi"], ["Kannada", "Kannada"], ["Tamil", "Tamil"]];
const DATE_FORMATS = [["DD/MM/YYYY", "DD/MM/YYYY"], ["MM/DD/YYYY", "MM/DD/YYYY"], ["YYYY-MM-DD", "YYYY-MM-DD"]];

/* ---------------- Helpers ---------------- */
function getInitials(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}

/* Saved theme first, then the device setting (same as the other pages) */
function getInitialTheme() {
  try {
    const saved = localStorage.getItem("theme");
    if (saved) return saved === "dark";
  } catch {
    /* storage unavailable, use the device setting below */
  }
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
}

/* ---------------- Small components ---------------- */
function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
        checked ? "bg-blue-600" : "bg-slate-300 dark:bg-slate-700"
      }`}
    >
      <span
        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
          checked ? "translate-x-5" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

function SettingRow({ title, description, children }) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div>
        <p className="font-semibold text-sm text-slate-900 dark:text-white">{title}</p>
        <p className="text-sm text-slate-500 mt-1">{description}</p>
      </div>
      {children}
    </div>
  );
}

/* Label linked to its input, plus an error message. Pass `options` to get a select. */
function Field({ label, error, options, className = "", ...props }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className={labelClass}>{label}</label>
      {options ? (
        <select id={id} className={`${inputClass} mt-1`} {...props}>
          {options.map(([value, text]) => (
            <option key={value} value={value}>{text}</option>
          ))}
        </select>
      ) : (
        <input id={id} className={`${inputClass} mt-1`} aria-invalid={!!error} {...props} />
      )}
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}

/* ---------------- Page ---------------- */
function SettingsPage() {
  const [dark, setDark] = useState(getInitialTheme);
  const [activeTab, setActiveTab] = useState("profile");

  /* Toast: one timer, so a new message is never hidden by an older timer */
  const [toast, setToast] = useState("");
  const toastTimer = useRef(null);
  const showToast = (message) => {
    clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = setTimeout(() => setToast(""), 2500);
  };
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  /* Apply and remember the theme */
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {
      /* theme still applies for this session */
    }
  }, [dark]);

  /* Profile */
  const [profile, setProfile] = useState({
    name: "Preetham Gowda",
    email: "preetham12@gmail.com",
    phone: "9876543210",
    company: "Fintech Payments",
    address: "Bengaluru, Karnataka",
  });
  const [savedName, setSavedName] = useState("Preetham Gowda"); // shown in the sidebar
  const [profileErrors, setProfileErrors] = useState({});

  /* Security */
  const [passwords, setPasswords] = useState({ current: "", next: "", confirm: "" });
  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState({});
  const [twoFactor, setTwoFactor] = useState(true);
  const [loginAlerts, setLoginAlerts] = useState(true);
  const [sessions, setSessions] = useState(DEVICES);

  /* Notifications */
  const [notifications, setNotifications] = useState({
    paymentReceived: true,
    paymentFailed: true,
    weeklySummary: false,
    productUpdates: false,
    sms: true,
    email: true,
  });

  /* Preferences */
  const [prefs, setPrefs] = useState({ currency: "USD", language: "English", dateFormat: "DD/MM/YYYY" });

  /* Delete account */
  const [showDelete, setShowDelete] = useState(false);
  const [deleteText, setDeleteText] = useState("");

  const closeDelete = () => {
    setShowDelete(false);
    setDeleteText("");
  };

  /* Close the delete window with Escape */
  useEffect(() => {
    if (!showDelete) return;
    const onKey = (e) => e.key === "Escape" && closeDelete();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showDelete]);

  /* ---------- Handlers ---------- */
  function saveProfile() {
    const e = {};
    if (!profile.name.trim()) e.name = "Enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(profile.email.trim())) e.email = "Enter a valid email address.";
    if (!/^\d{10}$/.test(profile.phone)) e.phone = "Phone number must be 10 digits.";
    setProfileErrors(e);
    if (Object.keys(e).length > 0) return;

    setSavedName(profile.name.trim());
    showToast("Profile saved.");
  }

  function changePassword() {
    const e = {};
    if (!passwords.current) e.current = "Enter your current password.";
    if (passwords.next.length < 8) e.next = "Use at least 8 characters.";
    else if (!/\d/.test(passwords.next)) e.next = "Include at least one number.";
    else if (passwords.next === passwords.current) e.next = "Choose a password you haven't used before.";
    if (passwords.confirm !== passwords.next) e.confirm = "The passwords don't match.";
    setPasswordErrors(e);
    if (Object.keys(e).length > 0) return;

    /* Send the passwords to your backend here. It must check the current password. */
    setPasswords({ current: "", next: "", confirm: "" });
    showToast("Password updated.");
  }

  function signOutDevice(id) {
    setSessions((prev) => prev.filter((s) => s.id !== id));
    showToast("Device signed out.");
  }

  const setNotification = (key) => (value) =>
    setNotifications((prev) => ({ ...prev, [key]: value }));

  function deleteAccount() {
    closeDelete();
    /* Call your backend here. Nothing is deleted by this demo. */
    showToast("Deletion request ready. Connect this button to your backend.");
  }

  const setProfileField = (key) => (e) => setProfile((p) => ({ ...p, [key]: e.target.value }));
  const setPasswordField = (key) => (e) => setPasswords((p) => ({ ...p, [key]: e.target.value }));
  const setPrefField = (key) => (e) => setPrefs((p) => ({ ...p, [key]: e.target.value }));

  const passwordType = showPasswords ? "text" : "password";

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
          <a href="#" className={navItem}><BarChart3 size={20} />Reports</a>
        </nav>

        <div className="mt-10">
          <p className="text-xs text-slate-500 uppercase mb-4">Preferences</p>
          <a href="#" className="flex items-center gap-3 p-3 rounded-xl bg-blue-600 text-white">
            <SettingsIcon size={20} />Settings
          </a>
        </div>

        <div className="mt-auto border-t border-slate-800 pt-5">
          <div className="flex items-center gap-3 mb-5">
            <img src="https://i.pravatar.cc/100?img=12" alt="Admin" className="w-10 h-10 rounded-full" />
            <div>
              <h3 className="text-sm font-semibold">{savedName}</h3>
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
        <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-5 md:px-8 py-5 flex items-center gap-4">
          <button className="lg:hidden text-slate-600 dark:text-slate-300" aria-label="Open menu">
            <Menu size={24} />
          </button>
          <div>
            <h2 className="text-xl md:text-3xl font-bold text-slate-900 dark:text-white">Settings</h2>
            <p className="text-slate-500 mt-1 md:mt-2 text-sm">
              Manage your account, security and preferences.
            </p>
          </div>
        </header>

        <div className="p-5 md:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6">

            {/* Tabs */}
            <nav className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible self-start" aria-label="Settings sections">
              {tabs.map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    onClick={() => setActiveTab(t.id)}
                    aria-current={activeTab === t.id ? "page" : undefined}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm whitespace-nowrap transition ${
                      activeTab === t.id
                        ? "bg-blue-600 text-white"
                        : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    <Icon size={18} />
                    {t.label}
                  </button>
                );
              })}
            </nav>

            <div className="min-w-0 space-y-6">

              {/* ---------- Profile ---------- */}
              {activeTab === "profile" && (
                <div className={cardClass}>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">Profile</h2>
                  <p className="text-sm text-slate-500 mt-1 mb-6">
                    This information is used on your invoices and receipts.
                  </p>

                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400 flex items-center justify-center text-xl font-semibold">
                      {getInitials(profile.name) || "?"}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {profile.name || "Your name"}
                      </p>
                      <p className="text-sm text-slate-500">{profile.email}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="Full name" autoComplete="name" value={profile.name} onChange={setProfileField("name")} error={profileErrors.name} />
                    <Field label="Email" type="email" autoComplete="email" value={profile.email} onChange={setProfileField("email")} error={profileErrors.email} />
                    <Field
                      label="Phone number"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel"
                      maxLength={10}
                      value={profile.phone}
                      onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value.replace(/\D/g, "") }))}
                      error={profileErrors.phone}
                    />
                    <Field label="Company" autoComplete="organization" value={profile.company} onChange={setProfileField("company")} />
                    <Field className="md:col-span-2" label="Address" autoComplete="street-address" value={profile.address} onChange={setProfileField("address")} />
                  </div>

                  <button onClick={saveProfile} className={`mt-6 ${primaryBtn}`}>
                    Save profile
                  </button>
                </div>
              )}

              {/* ---------- Security ---------- */}
              {activeTab === "security" && (
                <>
                  <div className={cardClass}>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">Change password</h2>
                    <p className="text-sm text-slate-500 mt-1 mb-6">
                      Use at least 8 characters, including a number.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Field className="md:col-span-2" label="Current password" type={passwordType} autoComplete="current-password" value={passwords.current} onChange={setPasswordField("current")} error={passwordErrors.current} />
                      <Field label="New password" type={passwordType} autoComplete="new-password" value={passwords.next} onChange={setPasswordField("next")} error={passwordErrors.next} />
                      <Field label="Confirm new password" type={passwordType} autoComplete="new-password" value={passwords.confirm} onChange={setPasswordField("confirm")} error={passwordErrors.confirm} />
                    </div>

                    <div className="flex flex-wrap items-center gap-4 mt-6">
                      <button onClick={changePassword} className={primaryBtn}>
                        Update password
                      </button>
                      <button
                        onClick={() => setShowPasswords(!showPasswords)}
                        className="flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600"
                      >
                        {showPasswords ? <EyeOff size={16} /> : <Eye size={16} />}
                        {showPasswords ? "Hide passwords" : "Show passwords"}
                      </button>
                    </div>
                  </div>

                  <div className={cardClass}>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">Account protection</h2>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800 mt-2">
                      <SettingRow
                        title="Two-factor authentication"
                        description="Ask for a code from your phone each time you sign in."
                      >
                        <Toggle
                          checked={twoFactor}
                          onChange={(v) => {
                            setTwoFactor(v);
                            showToast(v ? "Two-factor authentication is on." : "Two-factor authentication is off.");
                          }}
                          label="Two-factor authentication"
                        />
                      </SettingRow>

                      <SettingRow
                        title="Login alerts"
                        description="Get an email when someone signs in from a new device."
                      >
                        <Toggle checked={loginAlerts} onChange={setLoginAlerts} label="Login alerts" />
                      </SettingRow>
                    </div>

                    {twoFactor && (
                      <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400 mt-2">
                        <ShieldCheck size={16} />
                        Your account has extra protection.
                      </div>
                    )}
                  </div>

                  <div className={cardClass}>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">Signed-in devices</h2>
                    <p className="text-sm text-slate-500 mt-1 mb-2">
                      Sign out of any device you don't recognize.
                    </p>

                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                      {sessions.map((s) => {
                        const Icon = s.icon;
                        return (
                          <div key={s.id} className="flex items-center justify-between gap-4 py-4">
                            <div className="flex items-center gap-3">
                              <div className="p-2.5 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-lg">
                                <Icon size={18} />
                              </div>
                              <div>
                                <p className="font-semibold text-sm text-slate-900 dark:text-white">{s.name}</p>
                                <p className="text-xs text-slate-400 mt-1">
                                  {s.place}
                                  {s.current ? " · This device" : ""}
                                </p>
                              </div>
                            </div>

                            {!s.current && (
                              <button onClick={() => signOutDevice(s.id)} className="text-sm text-red-500 hover:text-red-600">
                                Sign out
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Delete account lives with security, not with display preferences */}
                  <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-red-200 dark:border-red-900/50">
                    <h2 className="text-xl font-bold text-red-600">Delete account</h2>
                    <p className="text-sm text-slate-500 mt-1">
                      This permanently removes your account, saved beneficiaries and reports. This can't be undone.
                    </p>
                    <button
                      onClick={() => setShowDelete(true)}
                      className="mt-4 flex items-center gap-2 border border-red-300 dark:border-red-800 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 px-5 py-3 rounded-xl text-sm transition"
                    >
                      <Trash2 size={16} />
                      Delete my account
                    </button>
                  </div>
                </>
              )}

              {/* ---------- Notifications ---------- */}
              {activeTab === "notifications" && (
                <>
                  <div className={cardClass}>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">Payment alerts</h2>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800 mt-2">
                      <SettingRow title="Payment received" description="Tell me when money arrives in my account.">
                        <Toggle checked={notifications.paymentReceived} onChange={setNotification("paymentReceived")} label="Payment received" />
                      </SettingRow>
                      <SettingRow title="Payment failed" description="Tell me when a payment is declined or fails.">
                        <Toggle checked={notifications.paymentFailed} onChange={setNotification("paymentFailed")} label="Payment failed" />
                      </SettingRow>
                      <SettingRow title="Weekly summary" description="Send a summary of my activity every Monday.">
                        <Toggle checked={notifications.weeklySummary} onChange={setNotification("weeklySummary")} label="Weekly summary" />
                      </SettingRow>
                      <SettingRow title="Product updates" description="Hear about new features and improvements.">
                        <Toggle checked={notifications.productUpdates} onChange={setNotification("productUpdates")} label="Product updates" />
                      </SettingRow>
                    </div>
                  </div>

                  <div className={cardClass}>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">How to reach me</h2>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800 mt-2">
                      <SettingRow title="Email" description={`Send alerts to ${profile.email}.`}>
                        <Toggle checked={notifications.email} onChange={setNotification("email")} label="Email notifications" />
                      </SettingRow>
                      <SettingRow title="SMS" description="Send alerts to your phone number.">
                        <Toggle checked={notifications.sms} onChange={setNotification("sms")} label="SMS notifications" />
                      </SettingRow>
                    </div>

                    <button onClick={() => showToast("Notification settings saved.")} className={`mt-4 ${primaryBtn}`}>
                      Save notification settings
                    </button>
                  </div>
                </>
              )}

              {/* ---------- Preferences ---------- */}
              {activeTab === "preferences" && (
                <>
                  <div className={cardClass}>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">Appearance</h2>
                    <div className="mt-2">
                      <SettingRow
                        title="Dark mode"
                        description="Use a darker theme that's easier on the eyes at night."
                      >
                        <Toggle checked={dark} onChange={setDark} label="Dark mode" />
                      </SettingRow>
                    </div>
                  </div>

                  <div className={cardClass}>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">Region and format</h2>
                    <p className="text-sm text-slate-500 mt-1 mb-6">
                      Choose how amounts and dates appear across the dashboard.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Field label="Currency" options={CURRENCIES} value={prefs.currency} onChange={setPrefField("currency")} />
                      <Field label="Language" options={LANGUAGES} value={prefs.language} onChange={setPrefField("language")} />
                      <Field label="Date format" options={DATE_FORMATS} value={prefs.dateFormat} onChange={setPrefField("dateFormat")} />
                    </div>

                    <button onClick={() => showToast("Preferences saved.")} className={`mt-6 ${primaryBtn}`}>
                      Save preferences
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          <footer className="text-center text-sm text-slate-400 dark:text-slate-500 mt-8">
            © 2026 NexaPanel. All rights reserved.
          </footer>
        </div>
      </main>

      {/* Delete confirmation */}
      {showDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4" onClick={closeDelete}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Delete your account"
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-md p-6 shadow-xl"
          >
            <div className="flex items-start justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Delete your account?</h3>
              <button
                onClick={closeDelete}
                aria-label="Close"
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X size={20} />
              </button>
            </div>

            <p className="text-sm text-slate-500 mt-2">
              Type <span className="font-semibold text-slate-800 dark:text-white">DELETE</span> to confirm.
            </p>

            <input
              autoFocus
              aria-label="Type DELETE to confirm"
              className={`${inputClass} mt-4`}
              value={deleteText}
              onChange={(e) => setDeleteText(e.target.value)}
              placeholder="DELETE"
            />

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={closeDelete}
                className="px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-sm text-slate-700 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                onClick={deleteAccount}
                disabled={deleteText !== "DELETE"}
                className="px-5 py-3 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm"
              >
                Delete account
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 bg-slate-900 dark:bg-slate-700 text-white text-sm px-5 py-3 rounded-xl shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default SettingsPage;