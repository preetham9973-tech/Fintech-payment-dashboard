import { useState, useMemo } from "react";

/**
 * Signup.jsx
 * A complete sign-up screen with:
 *   - Full name, email, phone, password, confirm password
 *   - Show/hide password
 *   - Live password strength meter and requirement checklist
 *   - Terms & conditions checkbox
 *   - Inline validation, loading and API error states
 *   - Success screen
 *
 * Replace `signupRequest` with your real API call.
 * Props:
 *   onSignupSuccess(user)  - called after a successful sign up
 *   backgroundImage        - URL or imported image for the page background
 */

// ---- Replace this with your real API call -------------------------------
async function signupRequest({ name, email, phone}) {
  await new Promise((r) => setTimeout(r, 1200));
  if (email.toLowerCase() === "taken@example.com") {
    throw new Error("An account with this email already exists.");
  }
  return { id: "u_" + Date.now(), name, email, phone, token: "fake-jwt-token" };
}
// -------------------------------------------------------------------------

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[6-9]\d{9}$/; // Indian 10-digit mobile

const DEFAULT_BG =
  "https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&w=1920&q=80";

const checkPassword = (pw) => ({
  length: pw.length >= 8,
  upper: /[A-Z]/.test(pw),
  lower: /[a-z]/.test(pw),
  number: /\d/.test(pw),
  special: /[^A-Za-z0-9]/.test(pw),
});

const STRENGTH = [
  { label: "Too weak", color: "#b3261e" },
  { label: "Weak", color: "#d9622b" },
  { label: "Fair", color: "#c9a227" },
  { label: "Good", color: "#5a9e3c" },
  { label: "Strong", color: "#0f6b4f" },
];

export default function Signup({ onSignupSuccess, backgroundImage = DEFAULT_BG }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
    terms: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [user, setUser] = useState(null);

  const set = (key) => (e) =>
    setForm((f) => ({
      ...f,
      [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value,
    }));
  const blur = (key) => () => setTouched((t) => ({ ...t, [key]: true }));

  const checks = checkPassword(form.password);
  const score = Object.values(checks).filter(Boolean).length; // 0-5
  const strength = STRENGTH[Math.max(0, score - 1)];

  const errors = useMemo(() => {
    const e = {};
    if (!form.name.trim()) e.name = "Enter your full name.";
    else if (form.name.trim().length < 2) e.name = "Name is too short.";

    if (!form.email.trim()) e.email = "Enter your email address.";
    else if (!EMAIL_RE.test(form.email.trim())) e.email = "Enter a valid email address.";

    if (!form.phone.trim()) e.phone = "Enter your mobile number.";
    else if (!PHONE_RE.test(form.phone.trim()))
      e.phone = "Enter a valid 10-digit mobile number.";

    if (!form.password) e.password = "Create a password.";
    else if (score < 5) e.password = "Password doesn't meet all the requirements.";

    if (!form.confirm) e.confirm = "Re-enter your password.";
    else if (form.confirm !== form.password) e.confirm = "Passwords don't match.";

    if (!form.terms) e.terms = "You need to accept the terms to continue.";
    return e;
  }, [form, score]);

  const hasErrors = Object.keys(errors).length > 0;
  const showErr = (k) => touched[k] && errors[k];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({
      name: true,
      email: true,
      phone: true,
      password: true,
      confirm: true,
      terms: true,
    });
    setApiError("");
    if (hasErrors) return;

    setLoading(true);
    try {
      const u = await signupRequest({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
      });
      setUser(u);
      if (onSignupSuccess) onSignupSuccess(u);
    } catch (err) {
      setApiError(err.message || "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="su-root" style={{ backgroundImage: `url("${backgroundImage}")` }}>
      <style>{css}</style>

      <main className="su-card">
        {!user ? (
          <form onSubmit={handleSubmit} noValidate>
            <h1 className="su-title">Create your account</h1>
            <p className="su-sub">It takes less than a minute.</p>

            {apiError && (
              <p className="su-alert" role="alert">
                {apiError}
              </p>
            )}

            <label className="su-label" htmlFor="su-name">Full name</label>
            <input
              id="su-name"
              className={`su-input ${showErr("name") ? "su-invalid" : ""}`}
              placeholder="Ananya Rao"
              autoComplete="name"
              value={form.name}
              onChange={set("name")}
              onBlur={blur("name")}
              aria-invalid={!!showErr("name")}
            />
            {showErr("name") && <p className="su-error">{errors.name}</p>}

            <label className="su-label" htmlFor="su-email">Email</label>
            <input
              id="su-email"
              type="email"
              className={`su-input ${showErr("email") ? "su-invalid" : ""}`}
              placeholder="you@example.com"
              autoComplete="email"
              value={form.email}
              onChange={set("email")}
              onBlur={blur("email")}
              aria-invalid={!!showErr("email")}
            />
            {showErr("email") && <p className="su-error">{errors.email}</p>}

            <label className="su-label" htmlFor="su-phone">Mobile number</label>
            <div className={`su-phone ${showErr("phone") ? "su-invalid" : ""}`}>
              <span className="su-prefix">+91</span>
              <input
                id="su-phone"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                placeholder="9876543210"
                autoComplete="tel-national"
                value={form.phone}
                onChange={(e) =>
                  setForm((f) => ({ ...f, phone: e.target.value.replace(/\D/g, "") }))
                }
                onBlur={blur("phone")}
                aria-invalid={!!showErr("phone")}
              />
            </div>
            {showErr("phone") && <p className="su-error">{errors.phone}</p>}

            <label className="su-label" htmlFor="su-password">Password</label>
            <div className={`su-pw ${showErr("password") ? "su-invalid" : ""}`}>
              <input
                id="su-password"
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                autoComplete="new-password"
                value={form.password}
                onChange={set("password")}
                onBlur={blur("password")}
                aria-invalid={!!showErr("password")}
              />
              <button
                type="button"
                className="su-toggle"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            {showErr("password") && <p className="su-error">{errors.password}</p>}

            {form.password && (
              <div className="su-strength" aria-live="polite">
                <div className="su-bars">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <span
                      key={i}
                      style={{ background: i < score ? strength.color : undefined }}
                    />
                  ))}
                </div>
                <span style={{ color: strength.color }}>{strength.label}</span>
              </div>
            )}

            <ul className="su-rules">
              <Rule ok={checks.length}>At least 8 characters</Rule>
              <Rule ok={checks.upper}>One uppercase letter</Rule>
              <Rule ok={checks.lower}>One lowercase letter</Rule>
              <Rule ok={checks.number}>One number</Rule>
              <Rule ok={checks.special}>One special character</Rule>
            </ul>

            <label className="su-label" htmlFor="su-confirm">Confirm password</label>
            <input
              id="su-confirm"
              type={showPassword ? "text" : "password"}
              className={`su-input ${showErr("confirm") ? "su-invalid" : ""}`}
              placeholder="Re-enter your password"
              autoComplete="new-password"
              value={form.confirm}
              onChange={set("confirm")}
              onBlur={blur("confirm")}
              aria-invalid={!!showErr("confirm")}
            />
            {showErr("confirm") && <p className="su-error">{errors.confirm}</p>}

            <label className="su-check">
              <input
                type="checkbox"
                checked={form.terms}
                onChange={set("terms")}
                onBlur={blur("terms")}
              />
              <span>
                I agree to the{" "}
                <a className="su-link" href="/terms">Terms of Service</a> and{" "}
                <a className="su-link" href="/privacy">Privacy Policy</a>.
              </span>
            </label>
            {showErr("terms") && <p className="su-error">{errors.terms}</p>}

            <button className="su-primary" type="submit" disabled={loading}>
              {loading ? "Creating account…" : "Create account"}
            </button>

            <p className="su-foot">
              Already have an account?{" "}
              <a className="su-link" href="/login">Sign in</a>
            </p>
          </form>
        ) : (
          <div className="su-center" role="status">
            <div className="su-badge" aria-hidden="true">✓</div>
            <h1 className="su-title">You're all set</h1>
            <p className="su-sub">
              Welcome, <strong>{user.name}</strong>. Your account has been created
              for <strong>{user.email}</strong>.
            </p>
            <a className="su-primary su-btn-link" href="/login">
              Continue to sign in
            </a>
          </div>
        )}
      </main>
    </div>
  );
}

function Rule({ ok, children }) {
  return (
    <li className={ok ? "su-ok" : ""}>
      <span aria-hidden="true">{ok ? "✓" : "○"}</span>
      {children}
      <span className="su-sr">{ok ? " (met)" : " (not met)"}</span>
    </li>
  );
}

const css = `
.su-root{
  --bg:#ffffff; --card:#ffffff; --ink:#14201c; --muted:#64716b; --line:#dbe2de;
  --brand:#0f6b4f; --brand-ink:#ffffff; --danger:#b3261e; --danger-bg:#fdecea;
  min-height:100vh; display:flex; justify-content:center; align-items:center;
  padding:32px 16px; color:var(--ink); background-color:var(--bg);
  background-size:cover; background-position:center; background-repeat:no-repeat;
  position:relative; isolation:isolate;
  font-family:"Source Sans 3","Segoe UI",system-ui,sans-serif; box-sizing:border-box;
}
.su-root::before{content:""; position:absolute; inset:0; z-index:-1; background:rgba(10,20,16,.35)}
.su-root *{box-sizing:border-box}
.su-card{width:100%; max-width:440px; background:var(--card); border:1px solid var(--line);
  border-radius:16px; padding:32px 28px; box-shadow:0 20px 50px rgba(0,0,0,.25)}
.su-title{font-size:1.6rem; margin:0 0 6px; font-weight:700}
.su-sub{margin:0 0 20px; color:var(--muted); line-height:1.5}
.su-label{display:block; font-size:.85rem; color:var(--muted); margin:16px 0 6px}
.su-input,.su-pw,.su-phone{width:100%; border:1px solid var(--line); border-radius:10px; background:transparent}
.su-input{padding:12px 14px; font:inherit; color:var(--ink)}
.su-pw,.su-phone{display:flex; align-items:center}
.su-pw input,.su-phone input{flex:1; min-width:0; padding:12px 14px; font:inherit; color:var(--ink);
  background:transparent; border:0; outline:0}
.su-prefix{padding:0 4px 0 14px; color:var(--muted); font-weight:600}
.su-phone input{padding-left:8px}
.su-input:focus,.su-pw:focus-within,.su-phone:focus-within{outline:2px solid var(--brand); outline-offset:1px}
.su-invalid{border-color:var(--danger)}
.su-toggle{border:0; background:transparent; color:var(--brand); font:inherit; font-weight:600;
  padding:8px 14px; cursor:pointer}
.su-error{color:var(--danger); font-size:.85rem; margin:6px 0 0}
.su-alert{color:var(--danger); background:var(--danger-bg); border:1px solid var(--danger);
  border-radius:10px; padding:10px 12px; margin:0 0 4px; font-size:.9rem}
.su-strength{display:flex; align-items:center; gap:10px; margin-top:10px; font-size:.85rem; font-weight:600}
.su-bars{display:flex; gap:4px; flex:1}
.su-bars span{height:5px; flex:1; border-radius:3px; background:var(--line); transition:background .2s}
.su-rules{list-style:none; margin:10px 0 0; padding:0; display:grid; grid-template-columns:1fr 1fr; gap:4px 12px;
  font-size:.8rem; color:var(--muted)}
.su-rules li{display:flex; align-items:center; gap:6px}
.su-rules li.su-ok{color:var(--brand)}
.su-sr{position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0); white-space:nowrap}
.su-check{display:flex; align-items:flex-start; gap:10px; margin-top:18px; font-size:.9rem; line-height:1.4; cursor:pointer}
.su-check input{width:16px; height:16px; margin-top:2px; accent-color:var(--brand)}
.su-link{color:var(--brand); font-weight:600; text-decoration:none}
.su-link:hover{text-decoration:underline}
.su-primary{display:block; width:100%; margin-top:22px; padding:14px; font:inherit; font-weight:600;
  border-radius:10px; cursor:pointer; border:1px solid transparent; background:var(--brand); color:var(--brand-ink);
  text-align:center; text-decoration:none}
.su-primary:disabled{opacity:.6; cursor:not-allowed}
.su-primary:focus-visible,.su-link:focus-visible,.su-toggle:focus-visible{outline:2px solid var(--brand); outline-offset:2px}
.su-foot{text-align:center; margin:20px 0 0; font-size:.9rem; color:var(--muted)}
.su-center{text-align:center}
.su-badge{width:56px; height:56px; margin:0 auto 14px; border-radius:50%; background:var(--brand);
  color:var(--brand-ink); font-size:1.7rem; display:grid; place-items:center}
@media (max-width:420px){ .su-rules{grid-template-columns:1fr} }
@media (prefers-reduced-motion:no-preference){
  .su-badge{animation:su-pop .35s ease-out}
  @keyframes su-pop{from{transform:scale(.6); opacity:0}to{transform:scale(1); opacity:1}}
} `;
