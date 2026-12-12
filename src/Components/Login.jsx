import { useState, useMemo } from "react";
 
/**
 * Login.jsx
 * A complete login screen with:
 *   - Email + password sign in
 *   - Show/hide password
 *   - Remember me
 *   - Inline validation
 *   - Loading and API error states
 *   - Forgot password view (sends a reset link)
 *   - Success state
 *
 * Replace `loginRequest` and `resetRequest` with your real API calls.
 * Pass an `onLoginSuccess(user)` prop to handle navigation after login.
 */
 
// ---- Replace these with your real API calls -----------------------------
async function loginRequest({ email, password, remember }) {
  await new Promise((r) => setTimeout(r, 1000));
  if (email !== "demo@example.com" || password !== "Password@123") {
    throw new Error("Incorrect email or password.");
  }
  return { id: "u_1", name: "Demo User", email, token: "fake-jwt-token", remember };
}
 
async function resetRequest(email) {
  await new Promise((r) => setTimeout(r, 900));
  return { ok: true, email };
}
// -------------------------------------------------------------------------
 
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
 
// Default background image. Replace with your own:
//   - a URL:            "https://your-site.com/bg.jpg"
//   - a local import:   import bg from "./assets/login-bg.jpg";  then pass bg
//   - the public folder: "/images/login-bg.jpg"
const DEFAULT_BG =
  "https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&w=1920&q=80";
 
export default function Login({ onLoginSuccess, backgroundImage = DEFAULT_BG }) {
  const [view, setView] = useState("login"); // login | forgot | resetSent | success
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [user, setUser] = useState(null);
 
  const errors = useMemo(() => {
    const e = {};
    if (!email.trim()) e.email = "Enter your email address.";
    else if (!EMAIL_RE.test(email.trim())) e.email = "Enter a valid email address.";
    if (view === "login") {
      if (!password) e.password = "Enter your password.";
      else if (password.length < 8) e.password = "Password must be at least 8 characters.";
    }
    return e;
  }, [email, password, view]);
 
  const hasErrors = Object.keys(errors).length > 0;
  const showErr = (k) => touched[k] && errors[k];
 
  const handleLogin = async (e) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    setApiError("");
    if (hasErrors) return;
 
    setLoading(true);
    try {
      const u = await loginRequest({ email: email.trim(), password, remember });
      setUser(u);
      setView("success");
      if (onLoginSuccess) onLoginSuccess(u);
    } catch (err) {
      setApiError(err.message || "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };
 
  const handleReset = async (e) => {
    e.preventDefault();
    setTouched({ email: true });
    setApiError("");
    if (errors.email) return;
 
    setLoading(true);
    try {
      await resetRequest(email.trim());
      setView("resetSent");
    } catch (err) {
      setApiError(err.message || "Couldn't send the reset link. Try again.");
    } finally {
      setLoading(false);
    }
  };
 
  const switchView = (v) => {
    setView(v);
    setApiError("");
    setTouched({});
  };
 
  const logout = () => {
    setUser(null);
    setPassword("");
    switchView("login");
  };
 
  return (
    <div
      className="lg-root"
      style={{ backgroundImage: `url("${backgroundImage}")` }}
    >
      <style>{css}</style>
 
      <main className="lg-card">
        {view === "login" && (
          <form onSubmit={handleLogin} noValidate>
            <h1 className="lg-title">Sign in</h1>
            <p className="lg-sub">Welcome back. Enter your details to continue.</p>
 
            {apiError && (
              <p className="lg-alert" role="alert">
                {apiError}
              </p>
            )}
 
            <label className="lg-label" htmlFor="lg-email">Email</label>
            <input
              id="lg-email"
              type="email"
              className={`lg-input ${showErr("email") ? "lg-invalid" : ""}`}
              placeholder="you@example.com"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, email: true }))}
              aria-invalid={!!showErr("email")}
              aria-describedby={showErr("email") ? "lg-email-err" : undefined}
            />
            {showErr("email") && (
              <p id="lg-email-err" className="lg-error">{errors.email}</p>
            )}
 
            <label className="lg-label" htmlFor="lg-password">Password</label>
            <div className={`lg-pw ${showErr("password") ? "lg-invalid" : ""}`}>
              <input
                id="lg-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                aria-invalid={!!showErr("password")}
                aria-describedby={showErr("password") ? "lg-pw-err" : undefined}
              />
              <button
                type="button"
                className="lg-toggle"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            {showErr("password") && (
              <p id="lg-pw-err" className="lg-error">{errors.password}</p>
            )}
 
            <div className="lg-row">
              <label className="lg-check">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                Keep me logged in
              </label>
              <button
                type="button"
                className="lg-link"
                onClick={() => switchView("forgot")}
              >
                Forgot password?
              </button>
            </div>
 
            <button className="lg-primary" type="submit" disabled={loading}>
              {loading ? "Signing in…" : "Sign in"}
            </button>
 
            <p className="lg-foot">
              New here?{" "}
              <a className="lg-link" href="/Signup">Create an account</a>
            </p>
            <p className="lg-hint">Demo: demo@example.com / Password@123</p>
          </form>
        )}
 
        {view === "forgot" && (
          <form onSubmit={handleReset} noValidate>
            <h1 className="lg-title">Reset password</h1>
            <p className="lg-sub">
              Enter your email and we'll send you a link to set a new password.
            </p>
 
            {apiError && (
              <p className="lg-alert" role="alert">
                {apiError}
              </p>
            )}
 
            <label className="lg-label" htmlFor="lg-reset-email">Email</label>
            <input
              id="lg-reset-email"
              type="email"
              className={`lg-input ${showErr("email") ? "lg-invalid" : ""}`}
              placeholder="you@example.com"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, email: true }))}
            />
            {showErr("email") && <p className="lg-error">{errors.email}</p>}
 
            <button className="lg-primary" type="submit" disabled={loading}>
              {loading ? "Sending…" : "Send reset link"}
            </button>
            <button
              type="button"
              className="lg-secondary"
              onClick={() => switchView("login")}
              disabled={loading}
            >
              Back to sign in
            </button>
          </form>
        )}
 
        {view === "resetSent" && (
          <div className="lg-center" role="status">
            <div className="lg-badge" aria-hidden="true">✉</div>
            <h1 className="lg-title">Check your email</h1>
            <p className="lg-sub">
              We sent a password reset link to <strong>{email.trim()}</strong>.
              It may take a minute to arrive.
            </p>
            <button className="lg-primary" onClick={() => switchView("login")}>
              Back to sign in
            </button>
          </div>
        )}
 
        {view === "success" && user && (
          <div className="lg-center" role="status">
            <div className="lg-badge" aria-hidden="true">✓</div>
            <h1 className="lg-title">Signed in</h1>
            <p className="lg-sub">
              Welcome, <strong>{user.name}</strong>
              <br />
              {user.email}
            </p>
            <button className="lg-secondary" onClick={logout}>
              Sign out
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
 
const css = `
.lg-root{
  --bg:#ffffff; --card:#ffffff; --ink:#14201c; --muted:#64716b; --line:#dbe2de;
  --brand:#0f6b4f; --brand-ink:#ffffff; --danger:#b3261e; --danger-bg:#fdecea;
  min-height:100vh; display:flex; justify-content:center; align-items:center;
  padding:32px 16px; color:var(--ink);
  background-color:var(--bg);
  background-size:cover; background-position:center; background-repeat:no-repeat;
  position:relative; isolation:isolate;
  font-family:"Source Sans 3","Segoe UI",system-ui,sans-serif; box-sizing:border-box;
}
/* Dark overlay so the card stays readable on any image */
.lg-root::before{content:""; position:absolute; inset:0; z-index:-1; background:rgba(10,20,16,.35)}
.lg-root *{box-sizing:border-box}
.lg-card{width:100%; max-width:400px; background:var(--card); border:1px solid var(--line);
  border-radius:16px; padding:32px 28px; box-shadow:0 20px 50px rgba(0,0,0,.25)}
.lg-title{font-size:1.6rem; margin:0 0 6px; font-weight:700}
.lg-sub{margin:0 0 20px; color:var(--muted); line-height:1.5}
.lg-label{display:block; font-size:.85rem; color:var(--muted); margin:16px 0 6px}
.lg-input,.lg-pw{width:100%; border:1px solid var(--line); border-radius:10px; background:transparent}
.lg-input{padding:12px 14px; font:inherit; color:var(--ink)}
.lg-pw{display:flex; align-items:center}
.lg-pw input{flex:1; min-width:0; padding:12px 14px; font:inherit; color:var(--ink);
  background:transparent; border:0; outline:0}
.lg-input:focus,.lg-pw:focus-within{outline:2px solid var(--brand); outline-offset:1px}
.lg-invalid{border-color:var(--danger)}
.lg-toggle{border:0; background:transparent; color:var(--brand); font:inherit; font-weight:600;
  padding:8px 14px; cursor:pointer}
.lg-error{color:var(--danger); font-size:.85rem; margin:6px 0 0}
.lg-alert{color:var(--danger); background:var(--danger-bg); border:1px solid var(--danger);
  border-radius:10px; padding:10px 12px; margin:0 0 4px; font-size:.9rem}
.lg-row{display:flex; justify-content:space-between; align-items:center; gap:12px; margin-top:16px;
  flex-wrap:wrap}
.lg-check{display:inline-flex; align-items:center; gap:8px; font-size:.9rem; cursor:pointer}
.lg-check input{width:16px; height:16px; accent-color:var(--brand)}
.lg-link{background:none; border:0; padding:0; font:inherit; font-size:.9rem; font-weight:600;
  color:var(--brand); cursor:pointer; text-decoration:none}
.lg-link:hover{text-decoration:underline}
.lg-primary,.lg-secondary{width:100%; margin-top:20px; padding:14px; font:inherit; font-weight:600;
  border-radius:10px; cursor:pointer; border:1px solid transparent}
.lg-primary{background:var(--brand); color:var(--brand-ink)}
.lg-secondary{background:transparent; color:var(--ink); border-color:var(--line)}
.lg-primary:disabled,.lg-secondary:disabled{opacity:.6; cursor:not-allowed}
.lg-primary:focus-visible,.lg-secondary:focus-visible,.lg-link:focus-visible,.lg-toggle:focus-visible{
  outline:2px solid var(--brand); outline-offset:2px}
.lg-foot{text-align:center; margin:20px 0 0; font-size:.9rem; color:var(--muted)}
.lg-hint{text-align:center; margin:10px 0 0; font-size:.8rem; color:var(--muted)}
.lg-center{text-align:center}
.lg-badge{width:56px; height:56px; margin:0 auto 14px; border-radius:50%; background:var(--brand);
  color:var(--brand-ink); font-size:1.7rem; display:grid; place-items:center}
@media (prefers-reduced-motion:no-preference){
  .lg-badge{animation:lg-pop .35s ease-out}
  @keyframes lg-pop{from{transform:scale(.6); opacity:0}to{transform:scale(1); opacity:1}}
}
`;