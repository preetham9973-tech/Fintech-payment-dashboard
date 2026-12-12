import { useMemo, useState } from "react";

/**
 * SendMoney
 * A 4-step flow: details -> review -> PIN -> result.
 *
 * Props (all optional):
 *  - accounts:   [{ id, label, last4, balance }]
 *  - onSend:     async ({ recipient, amount, note, accountId, pin }) => ({ ref })
 *                Throw an Error to show a failure message.
 *  - maxAmount:  per-transaction limit (default 100000)
 */

const DEFAULT_ACCOUNTS = [
  { id: "sav", label: "Savings", last4: "4821", balance: 48250.75 },
  { id: "cur", label: "Current", last4: "9034", balance: 12980.0 },
];

const mockSend = (payload) =>
  new Promise((resolve, reject) =>
    setTimeout(() => {
      if (payload.pin === "0000") reject(new Error("Incorrect PIN. Try again."));
      else resolve({ ref: "TXN" + Date.now().toString().slice(-9) });
    }, 1200)
  );

const UPI_RE = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/;
const PHONE_RE = /^[6-9]\d{9}$/;

const inr = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(n);

export default function SendMoney({
  accounts = DEFAULT_ACCOUNTS,
  onSend = mockSend,
  maxAmount = 100000,
}) {
  const [step, setStep] = useState("details"); // details | review | pin | done
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [accountId, setAccountId] = useState(accounts[0].id);
  const [touched, setTouched] = useState({});
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState(null);
  const [theme, setTheme] = useState(() =>
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light"
  );

  const account = accounts.find((a) => a.id === accountId);
  const amountNum = parseFloat(amount);

  const errors = useMemo(() => {
    const e = {};
    const r = recipient.trim();
    if (!r) e.recipient = "Enter a UPI ID or 10-digit mobile number.";
    else if (!UPI_RE.test(r) && !PHONE_RE.test(r))
      e.recipient = "Use a UPI ID like name@bank, or a 10-digit mobile number.";

    if (!amount) e.amount = "Enter an amount.";
    else if (!(amountNum >= 1)) e.amount = "Minimum amount is ₹1.";
    else if (amountNum > maxAmount) e.amount = `Limit per transaction is ${inr(maxAmount)}.`;
    else if (amountNum > account.balance)
      e.amount = `Not enough balance. Available: ${inr(account.balance)}.`;
    return e;
  }, [recipient, amount, amountNum, account, maxAmount]);

  const hasErrors = Object.keys(errors).length > 0;
  const show = (k) => touched[k] && errors[k];

  const goReview = () => {
    setTouched({ recipient: true, amount: true });
    if (!hasErrors) setStep("review");
  };

  const confirm = async () => {
    if (pin.length !== 4) return;
    setBusy(true);
    setError("");
    try {
      const res = await onSend({
        recipient: recipient.trim(),
        amount: amountNum,
        note: note.trim(),
        accountId,
        pin,
      });
      setReceipt(res);
      setStep("done");
    } catch (err) {
      setError(err.message || "Payment failed. Nothing was deducted.");
      setPin("");
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    setStep("details");
    setRecipient("");
    setAmount("");
    setNote("");
    setPin("");
    setTouched({});
    setError("");
    setReceipt(null);
  };

  return (
    <div className="sm-wrap" data-theme={theme}>
      <style>{css}</style>
      <button
        type="button"
        className="sm-theme"
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
      >
        {theme === "dark" ? "☀ Light" : "☾ Dark"}
      </button>
      <div className="sm-card">
        {step === "details" && (
          <>
            <h1>Send money</h1>

            <label htmlFor="sm-to">To</label>
            <input
              id="sm-to"
              placeholder="name@bank or mobile number"
              value={recipient}
              autoComplete="off"
              onChange={(e) => setRecipient(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, recipient: true }))}
              aria-invalid={!!show("recipient")}
            />
            {show("recipient") && <p className="sm-err">{errors.recipient}</p>}

            <label htmlFor="sm-amt">Amount</label>
            <div className="sm-amt">
              <span>₹</span>
              <input
                id="sm-amt"
                inputMode="decimal"
                placeholder="0"
                value={amount}
                onChange={(e) => {
                  const v = e.target.value;
                  if (/^\d*\.?\d{0,2}$/.test(v)) setAmount(v);
                }}
                onBlur={() => setTouched((t) => ({ ...t, amount: true }))}
                aria-invalid={!!show("amount")}
              />
            </div>
            {show("amount") && <p className="sm-err">{errors.amount}</p>}
            <div className="sm-chips">
              {[500, 1000, 2000, 5000].map((v) => (
                <button key={v} type="button" onClick={() => setAmount(String(v))}>
                  {inr(v).replace(".00", "")}
                </button>
              ))}
            </div>

            <label htmlFor="sm-from">Pay from</label>
            <select id="sm-from" value={accountId} onChange={(e) => setAccountId(e.target.value)}>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label} ••{a.last4} — {inr(a.balance)}
                </option>
              ))}
            </select>

            <label htmlFor="sm-note">Note (optional)</label>
            <input
              id="sm-note"
              maxLength={50}
              placeholder="Rent, dinner, etc."
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />

            <button className="sm-primary" onClick={goReview}>
              Review payment
            </button>
          </>
        )}

        {step === "review" && (
          <>
            <h1>Review payment</h1>
            <p className="sm-big">{inr(amountNum)}</p>
            <dl>
              <dt>To</dt>
              <dd>{recipient.trim()}</dd>
              <dt>From</dt>
              <dd>
                {account.label} ••{account.last4}
              </dd>
              {note.trim() && (
                <>
                  <dt>Note</dt>
                  <dd>{note.trim()}</dd>
                </>
              )}
              <dt>Fee</dt>
              <dd>₹0.00</dd>
            </dl>
            <button className="sm-primary" onClick={() => setStep("pin")}>
              Enter PIN to pay
            </button>
            <button className="sm-ghost" onClick={() => setStep("details")}>
              Edit details
            </button>
          </>
        )}

        {step === "pin" && (
          <>
            <h1>Enter your PIN</h1>
            <p className="sm-sub">
              Paying {inr(amountNum)} to {recipient.trim()}
            </p>
            <input
              className="sm-pin"
              type="password"
              inputMode="numeric"
              autoFocus
              maxLength={4}
              placeholder="••••"
              aria-label="4-digit PIN"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
              onKeyDown={(e) => e.key === "Enter" && confirm()}
            />
            {error && <p className="sm-err" role="alert">{error}</p>}
            <button className="sm-primary" disabled={pin.length !== 4 || busy} onClick={confirm}>
              {busy ? "Paying…" : `Pay ${inr(amountNum)}`}
            </button>
            <button className="sm-ghost" disabled={busy} onClick={() => setStep("review")}>
              Back
            </button>
          </>
        )}

        {step === "done" && (
          <div className="sm-done" role="status">
            <div className="sm-tick" aria-hidden="true">✓</div>
            <h1>{inr(amountNum)} sent</h1>
            <p className="sm-sub">to {recipient.trim()}</p>
            <p className="sm-ref">Reference: {receipt?.ref}</p>
            <button className="sm-primary" onClick={reset}>
              Send another payment
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

const css = `
.sm-wrap{
  --bg:#eef1ee;--card:#fff;--text:#17231d;--muted:#44574d;--faint:#6a7c72;
  --border:#cdd8d1;--divider:#e3e9e5;--accent:#1f6f4e;--accent-hover:#185a40;--on-accent:#fff;
  --chip-hover:#eef6f1;--chip-hover-border:#2f7d5b;--error:#c0392b;--focus:#7fc8a9;
  --tick-bg:#e2f3ea;--shadow:0 1px 3px rgba(23,35,29,.08),0 12px 32px rgba(23,35,29,.06);
  position:relative;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px;
  background:var(--bg);color:var(--text);color-scheme:light;
  font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.sm-wrap[data-theme="dark"]{
  --bg:#0e1512;--card:#17211c;--text:#e6efe9;--muted:#a3b5aa;--faint:#84998d;
  --border:#33443a;--divider:#26352d;--accent:#4cc38a;--accent-hover:#68d29f;--on-accent:#06150e;
  --chip-hover:#1f2e26;--chip-hover-border:#4cc38a;--error:#ff8a7a;--focus:#4cc38a;
  --tick-bg:#1f3a2c;--shadow:0 1px 3px rgba(0,0,0,.4),0 12px 32px rgba(0,0,0,.35);
  color-scheme:dark}
.sm-theme{position:absolute;top:16px;right:16px;padding:8px 14px;border:1.5px solid var(--border);
  border-radius:999px;background:var(--card);color:var(--text);font-size:.85rem;cursor:pointer;font-family:inherit}
.sm-theme:hover{border-color:var(--accent)}
.sm-theme:focus-visible{outline:3px solid var(--focus);outline-offset:1px}
.sm-card{width:100%;max-width:400px;background:var(--card);border-radius:16px;padding:28px 24px;box-shadow:var(--shadow)}
.sm-card h1{font-size:1.35rem;margin:0 0 18px;font-weight:650}
.sm-card label{display:block;font-size:.85rem;font-weight:550;margin:16px 0 6px;color:var(--muted)}
.sm-card input,.sm-card select{width:100%;box-sizing:border-box;padding:12px 14px;font-size:1rem;
  border:1.5px solid var(--border);border-radius:10px;background:var(--card);color:var(--text);font-family:inherit}
.sm-card input::placeholder{color:var(--faint)}
.sm-card input:focus,.sm-card select:focus,.sm-card button:focus-visible{outline:3px solid var(--focus);outline-offset:1px}
.sm-card input[aria-invalid="true"]{border-color:var(--error)}
.sm-amt{position:relative}
.sm-amt span{position:absolute;left:14px;top:50%;transform:translateY(-50%);font-size:1.15rem;color:var(--muted)}
.sm-amt input{padding-left:34px;font-size:1.3rem;font-weight:600}
.sm-chips{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}
.sm-chips button{padding:6px 12px;border:1.5px solid var(--border);border-radius:999px;background:var(--card);
  font-size:.85rem;cursor:pointer;color:var(--text)}
.sm-chips button:hover{background:var(--chip-hover);border-color:var(--chip-hover-border)}
.sm-err{color:var(--error);font-size:.85rem;margin:6px 0 0}
.sm-primary{width:100%;margin-top:24px;padding:14px;border:0;border-radius:10px;background:var(--accent);
  color:var(--on-accent);font-size:1rem;font-weight:600;cursor:pointer}
.sm-primary:hover:not(:disabled){background:var(--accent-hover)}
.sm-primary:disabled{opacity:.5;cursor:not-allowed}
.sm-ghost{width:100%;margin-top:8px;padding:12px;border:0;background:none;color:var(--accent);
  font-size:.95rem;font-weight:550;cursor:pointer}
.sm-big{font-size:2.2rem;font-weight:700;margin:0 0 16px}
.sm-sub{color:var(--muted);margin:-8px 0 16px}
.sm-card dl{display:grid;grid-template-columns:auto 1fr;gap:10px 16px;margin:0;padding:16px 0;
  border-top:1px solid var(--divider);border-bottom:1px solid var(--divider)}
.sm-card dt{color:var(--faint);font-size:.9rem}
.sm-card dd{margin:0;text-align:right;font-weight:550;word-break:break-all}
.sm-pin{text-align:center;font-size:1.8rem!important;letter-spacing:.6em;padding-left:.6em!important}
.sm-done{text-align:center}
.sm-done h1{margin-bottom:6px}
.sm-tick{width:64px;height:64px;margin:0 auto 16px;border-radius:50%;background:var(--tick-bg);color:var(--accent);
  display:flex;align-items:center;justify-content:center;font-size:2rem;font-weight:700}
.sm-ref{font-size:.85rem;color:var(--faint);margin:0}
@media (prefers-reduced-motion:no-preference){.sm-primary,.sm-wrap,.sm-card{transition:background .15s,color .15s}}
`;