import { useState } from "react";

/**
 * LoginView — hotel & apartment management platform
 * Self-contained: no Tailwind or UI library needed, styles are scoped with the "lv-" prefix.
 * Usage: <LoginView onLogin={async ({ username, password, remember }) => { ... }} />
 * Throw an Error inside onLogin to show it as the form error.
 */

const BRAND = "Keystay"; // change to your platform name

// Sample floor map shown on the brand panel (o = occupied, v = vacant, c = cleaning, m = maintenance)
const HOTEL_ROOMS = [
  ["301", "o"], ["302", "o"], ["303", "c"], ["304", "v"],
  ["305", "o"], ["306", "v"], ["307", "o"], ["308", "m"],
  ["309", "o"], ["310", "c"], ["311", "o"], ["312", "v"],
];
const APARTMENTS = [
  ["B1", "o"], ["B2", "o"], ["B3", "v"],
  ["B4", "o"], ["B5", "c"], ["B6", "o"],
];
const STATUS = { o: "Occupied", v: "Vacant", c: "Cleaning", m: "Maintenance" };

const css = `
.lv-root{
  --ink:#12262d; --muted:#5d6f76; --line:#d9e0e3; --surface:#ffffff; --page:#f4f7f8;
  --teal:#0f6b66; --teal-dark:#0b514d; --brass:#b88a3e; --danger:#b42318; --danger-bg:#fef3f2;
  --s-o:#0f6b66; --s-v:#dfe8ea; --s-c:#d9a441; --s-m:#c2574b;
  min-height:100vh; display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);
  font-family:"Inter","Segoe UI",system-ui,-apple-system,Roboto,sans-serif;
  color:var(--ink); background:var(--surface); -webkit-font-smoothing:antialiased;
}
.lv-root *{box-sizing:border-box}

/* ---------- Form side ---------- */
.lv-form-side{display:flex;flex-direction:column;padding:32px clamp(24px,6vw,72px);background:var(--surface)}
.lv-brand{display:flex;align-items:center;gap:10px;font-weight:700;font-size:18px;letter-spacing:-.01em}
.lv-logo{width:34px;height:34px;border-radius:9px;background:var(--teal);display:grid;place-items:center}
.lv-main{flex:1;display:flex;align-items:center}
.lv-card{width:100%;max-width:400px;margin:0 auto}
.lv-title{font-size:30px;line-height:1.15;font-weight:700;letter-spacing:-.025em;margin:0 0 8px}
.lv-sub{margin:0 0 28px;color:var(--muted);font-size:15px;line-height:1.5}

.lv-error{display:flex;gap:10px;align-items:flex-start;background:var(--danger-bg);color:var(--danger);
  border:1px solid #fecdca;border-radius:10px;padding:12px 14px;font-size:14px;line-height:1.4;margin-bottom:18px}
.lv-error svg{flex:none;margin-top:1px}

.lv-field{margin-bottom:18px}
.lv-label-row{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px}
.lv-label{font-size:14px;font-weight:600}
.lv-link{color:var(--teal);font-size:14px;font-weight:600;text-decoration:none;background:none;border:0;padding:0;cursor:pointer}
.lv-link:hover{text-decoration:underline}
.lv-input-wrap{position:relative}
.lv-input-wrap > .lv-icon{position:absolute;left:13px;top:50%;transform:translateY(-50%);color:#8a9aa0;pointer-events:none}
.lv-input{
  width:100%;height:48px;border:1px solid var(--line);border-radius:10px;background:#fff;
  padding:0 14px 0 42px;font:inherit;font-size:15px;color:var(--ink);transition:border-color .15s, box-shadow .15s;
}
.lv-input::placeholder{color:#9aa8ad}
.lv-input:hover{border-color:#b9c6cb}
.lv-input:focus{outline:none;border-color:var(--teal);box-shadow:0 0 0 4px rgba(15,107,102,.15)}
.lv-input[aria-invalid="true"]{border-color:var(--danger)}
.lv-input[aria-invalid="true"]:focus{box-shadow:0 0 0 4px rgba(180,35,24,.14)}
.lv-input.has-toggle{padding-right:46px}
.lv-toggle{position:absolute;right:6px;top:50%;transform:translateY(-50%);width:36px;height:36px;border:0;background:none;
  border-radius:8px;color:#6b7d84;cursor:pointer;display:grid;place-items:center}
.lv-toggle:hover{background:#eef3f4;color:var(--ink)}
.lv-toggle:focus-visible{outline:2px solid var(--teal);outline-offset:1px}
.lv-field-error{margin:6px 0 0;color:var(--danger);font-size:13px}

.lv-check{display:flex;align-items:center;gap:10px;margin:2px 0 24px;font-size:14px;color:var(--ink);cursor:pointer;user-select:none}
.lv-check input{width:18px;height:18px;accent-color:var(--teal);cursor:pointer;margin:0}

.lv-submit{
  width:100%;height:50px;border:0;border-radius:10px;background:var(--teal);color:#fff;font:inherit;
  font-size:15px;font-weight:600;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:10px;
  transition:background .15s, transform .05s;
}
.lv-submit:hover:not(:disabled){background:var(--teal-dark)}
.lv-submit:active:not(:disabled){transform:translateY(1px)}
.lv-submit:focus-visible{outline:3px solid rgba(15,107,102,.35);outline-offset:2px}
.lv-submit:disabled{opacity:.75;cursor:progress}
.lv-spin{width:16px;height:16px;border-radius:50%;border:2px solid rgba(255,255,255,.4);border-top-color:#fff;animation:lv-rot .7s linear infinite}
@keyframes lv-rot{to{transform:rotate(360deg)}}

.lv-help{margin:22px 0 0;font-size:14px;color:var(--muted);text-align:center}
.lv-demo{margin-top:22px;padding:14px;border:1px solid var(--line);border-radius:10px;background:#f8fafb}
.lv-demo-title{margin:0 0 10px;font-size:13px;font-weight:700;color:var(--ink)}
.lv-demo-list{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.lv-demo-button{border:1px solid var(--line);border-radius:8px;background:#fff;padding:9px 6px;color:var(--ink);font:inherit;font-size:12px;font-weight:600;cursor:pointer}
.lv-demo-button:hover{border-color:var(--teal);color:var(--teal)}
.lv-demo-hint{margin:9px 0 0;color:var(--muted);font-size:11px;line-height:1.4}
.lv-foot{font-size:13px;color:#7a8b91;display:flex;gap:18px;flex-wrap:wrap}
.lv-foot a{color:inherit;text-decoration:none}
.lv-foot a:hover{color:var(--ink);text-decoration:underline}

/* ---------- Brand side ---------- */
.lv-brand-side{position:relative;background:#0e2a30;color:#e8f0f1;padding:48px clamp(32px,5vw,72px);
  display:flex;flex-direction:column;justify-content:center;overflow:hidden}
.lv-brand-side::before{content:"";position:absolute;inset:0;
  background:radial-gradient(900px 500px at 85% -10%, rgba(15,107,102,.55), transparent 60%);pointer-events:none}
.lv-brand-inner{position:relative;max-width:520px;width:100%;margin:0 auto}
.lv-headline{font-size:clamp(26px,2.6vw,36px);line-height:1.18;font-weight:700;letter-spacing:-.025em;margin:0 0 12px;color:#fff}
.lv-lede{margin:0 0 32px;color:#a9bfc3;font-size:16px;line-height:1.55;max-width:44ch}

.lv-board{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);border-radius:16px;padding:22px}
.lv-board-head{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:14px}
.lv-board-title{font-size:14px;font-weight:600;color:#fff}
.lv-board-meta{font-size:13px;color:#8fa8ad}
.lv-grid{display:grid;gap:8px}
.lv-grid.hotel{grid-template-columns:repeat(6,1fr)}
.lv-grid.apts{grid-template-columns:repeat(6,1fr)}
.lv-room{aspect-ratio:1.15;border-radius:8px;display:grid;place-items:center;font-size:12px;font-weight:600;font-variant-numeric:tabular-nums}
.lv-room.o{background:var(--s-o);color:#e6f6f4}
.lv-room.v{background:var(--s-v);color:#38535a}
.lv-room.c{background:var(--s-c);color:#3b2a06}
.lv-room.m{background:var(--s-m);color:#fff}
.lv-divider{height:1px;background:rgba(255,255,255,.1);margin:18px 0}
.lv-legend{display:flex;flex-wrap:wrap;gap:6px 18px;margin-top:18px;font-size:13px;color:#a9bfc3}
.lv-legend span{display:inline-flex;align-items:center;gap:7px}
.lv-dot{width:10px;height:10px;border-radius:3px}

/* ---------- Responsive ---------- */
@media (max-width: 960px){
  .lv-root{grid-template-columns:1fr}
  .lv-brand-side{display:none}
  .lv-form-side{padding:24px 20px}
}
@media (prefers-reduced-motion: reduce){
  .lv-spin{animation-duration:1.6s}
  .lv-input,.lv-submit{transition:none}
}
`;

const Icon = {
  user: (
    <svg className="lv-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
    </svg>
  ),
  lock: (
    <svg className="lv-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  ),
  eye: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" />
    </svg>
  ),
  eyeOff: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 3l18 18" /><path d="M10.6 5.1A10.6 10.6 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.5 6.6C3.7 8.4 2 12 2 12s3.6 7 10 7c1.7 0 3.2-.4 4.5-1.1" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </svg>
  ),
  alert: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16.5v.01" />
    </svg>
  ),
  key: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="8" cy="15" r="4" /><path d="M11 12l9-9M16 7l3 3" />
    </svg>
  ),
};

export function LoginView({ onLogin }: { onLogin: (credentials: { username: string; password: string; remember: boolean }) => Promise<void> }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState({
    username: false,
    password: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const demoAccounts = [
    { role: "Owner", username: "owner@demo.com", password: "owner123" },
    { role: "Manager", username: "manager@demo.com", password: "manager123" },
    { role: "Cashier", username: "cashier@demo.com", password: "cashier123" },
  ];

  function selectDemoAccount(account: (typeof demoAccounts)[number]) {
    setUsername(account.username);
    setPassword(account.password);
    setTouched({ username: false, password: false });
    setError("");
  }

  const errors = {
    username: username.trim() ? "" : "Enter your username or work email.",
    password: password ? "" : "Enter your password.",
  };

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setTouched({ username: true, password: true });
    setError("");
    if (errors.username || errors.password) return;

    setLoading(true);
    try {
      if (onLogin) await onLogin({ username: username.trim(), password, remember });
    } catch (err: any) {
      setError(err?.message || "We couldn't sign you in. Check your details and try again.");
    } finally {
      setLoading(false);
    }
  }

  const showUserErr = touched.username && errors.username;
  const showPassErr = touched.password && errors.password;

  return (
    <div className="lv-root">
      <style>{css}</style>

      {/* ---------- Form ---------- */}
      <section className="lv-form-side">
        <div className="lv-brand">
          <span className="lv-logo">{Icon.key}</span>
          {BRAND}
        </div>

        <div className="lv-main">
          <div className="lv-card">
            <h1 className="lv-title">Sign in to your account</h1>
            <p className="lv-sub">Manage reservations, units, guests and housekeeping in one place.</p>

            {error && (
              <div className="lv-error" role="alert">
                {Icon.alert}
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="lv-field">
                <div className="lv-label-row">
                  <label className="lv-label" htmlFor="lv-username">Username or email</label>
                </div>
                <div className="lv-input-wrap">
                  {Icon.user}
                  <input
                    id="lv-username"
                    className="lv-input"
                    type="text"
                    autoComplete="username"
                    placeholder="e.g. front.desk@yourhotel.com"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    onBlur={() => setTouched((t) => ({ ...t, username: true }))}
                    aria-invalid={!!showUserErr}
                    aria-describedby={showUserErr ? "lv-username-err" : undefined}
                  />
                </div>
                {showUserErr && <p id="lv-username-err" className="lv-field-error">{errors.username}</p>}
              </div>

              <div className="lv-field">
                <div className="lv-label-row">
                  <label className="lv-label" htmlFor="lv-password">Password</label>
                  <button type="button" className="lv-link">Forgot password?</button>
                </div>
                <div className="lv-input-wrap">
                  {Icon.lock}
                  <input
                    id="lv-password"
                    className="lv-input has-toggle"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                    aria-invalid={!!showPassErr}
                    aria-describedby={showPassErr ? "lv-password-err" : undefined}
                  />
                  <button
                    type="button"
                    className="lv-toggle"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? Icon.eyeOff : Icon.eye}
                  </button>
                </div>
                {showPassErr && <p id="lv-password-err" className="lv-field-error">{errors.password}</p>}
              </div>

              <label className="lv-check">
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                Keep me signed in on this device
              </label>

              <button type="submit" className="lv-submit" disabled={loading}>
                {loading && <span className="lv-spin" aria-hidden="true" />}
                {loading ? "Signing in" : "Sign in"}
              </button>
            </form>

            <div className="lv-demo" aria-label="Demo accounts">
              <p className="lv-demo-title">Try a demo account</p>
              <div className="lv-demo-list">
                {demoAccounts.map((account) => (
                  <button key={account.role} type="button" className="lv-demo-button" onClick={() => selectDemoAccount(account)}>
                    {account.role}
                  </button>
                ))}
              </div>
              <p className="lv-demo-hint">Select a role to fill in its demo credentials.</p>
            </div>

            <p className="lv-help">Need access? Ask your property administrator.</p>
          </div>
        </div>

        <div className="lv-foot">
          <a href="#privacy">Privacy</a>
          <a href="#terms">Terms</a>
          <a href="#support">Support</a>
        </div>
      </section>

      {/* ---------- Brand panel ---------- */}
      <aside className="lv-brand-side" aria-hidden="true">
        <div className="lv-brand-inner">
          <h2 className="lv-headline">Every room and apartment, at a glance.</h2>
          <p className="lv-lede">
            See what is occupied, vacant or being cleaned across your hotel and apartment buildings, and act on it in seconds.
          </p>

          <div className="lv-board">
            <div className="lv-board-head">
              <span className="lv-board-title">Hotel, floor 3</span>
              <span className="lv-board-meta">12 rooms</span>
            </div>
            <div className="lv-grid hotel">
              {HOTEL_ROOMS.map(([n, s]) => (
                <div key={n} className={`lv-room ${s}`}>{n}</div>
              ))}
            </div>

            <div className="lv-divider" />

            <div className="lv-board-head">
              <span className="lv-board-title">Apartments, block B</span>
              <span className="lv-board-meta">6 units</span>
            </div>
            <div className="lv-grid apts">
              {APARTMENTS.map(([n, s]) => (
                <div key={n} className={`lv-room ${s}`}>{n}</div>
              ))}
            </div>

            <div className="lv-legend">
              {Object.entries(STATUS).map(([k, label]) => (
                <span key={k}>
                  <i className="lv-dot" style={{ background: `var(--s-${k})` }} />
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}

export default LoginView;
