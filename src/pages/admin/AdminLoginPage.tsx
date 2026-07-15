import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAdminAuth } from "../../hooks/admin/useAdminAuth";

export function AdminLoginPage() {
  const auth = useAdminAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState<"login" | "totp">("login");
  const [totp, setTotp] = useState("");
  const [error, setError] = useState("");
  const isBusy = auth.login.isPending || auth.verifyTotp.isPending;

  return (
    <div className="relative flex min-h-screen bg-dark-950 text-slate-100">
      <div className="hidden w-[46%] items-center justify-center border-r border-dark-700/40 bg-gradient-to-br from-red-700 via-brand-700 to-dark-900 p-12 lg:flex">
        <div className="relative z-10 max-w-md space-y-8">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-2xl font-extrabold text-white">
            A
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-red-100/80">GenAds Studio Control Plane</p>
            <h1 className="mt-2 text-4xl font-bold leading-tight text-white">Super Admin Access</h1>
            <p className="mt-3 text-sm text-red-100/80">
              Monitor tenants, revenue, AI costs, and security-critical actions from a unified operations console.
            </p>
          </div>
          <div className="space-y-2 border-t border-white/20 pt-5 text-sm text-red-50/90">
            <p>• Strict two-step authentication</p>
            <p>• Tenant-wide controls and audit visibility</p>
            <p>• Revenue and AI spend command center</p>
          </div>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center p-5">
        <div className="card w-full max-w-md border border-red-500/20 p-6 md:p-7">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-red-300/80">Admin Portal</p>
          <h2 className="mt-2 text-2xl font-bold text-white">Welcome back</h2>
          <p className="mt-1 text-sm text-dark-500">
            {step === "login" ? "Sign in with your admin credentials." : "Enter your 6-digit authenticator code."}
          </p>

          {step === "login" ? (
            <div className="mt-6 space-y-3">
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Admin email"
                className="input"
                autoComplete="username"
              />
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="input pr-12"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-sm text-dark-500 hover:bg-dark-700 hover:text-slate-200"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>
              <button
                type="button"
                disabled={isBusy}
                className="btn-primary mt-2 w-full justify-center py-2.5 disabled:cursor-not-allowed disabled:opacity-70"
                onClick={async () => {
                  setError("");
                  try {
                    await auth.login.mutateAsync({ email, password });
                    setStep("totp");
                  } catch {
                    setError("Invalid admin credentials.");
                  }
                }}
              >
                {auth.login.isPending ? "Verifying..." : "Continue"}
              </button>
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              <input
                value={totp}
                onChange={(e) => setTotp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="6-digit TOTP code"
                maxLength={6}
                className="input text-center text-lg tracking-[0.45em]"
                inputMode="numeric"
                autoComplete="one-time-code"
              />
              <button
                type="button"
                disabled={isBusy || totp.length !== 6}
                className="btn-primary mt-2 w-full justify-center py-2.5 disabled:cursor-not-allowed disabled:opacity-70"
                onClick={async () => {
                  setError("");
                  try {
                    await auth.verifyTotp.mutateAsync({ token: totp });
                    navigate("/admin/dashboard", { replace: true });
                  } catch {
                    setError("Invalid TOTP code.");
                  }
                }}
              >
                {auth.verifyTotp.isPending ? "Checking..." : "Verify & Enter"}
              </button>
              <button
                type="button"
                className="btn-ghost w-full text-sm"
                onClick={() => {
                  setStep("login");
                  setTotp("");
                  setError("");
                }}
              >
                Back to credentials
              </button>
            </div>
          )}

          {error ? <p className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">{error}</p> : null}
        </div>
      </div>
    </div>
  );
}
