import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../lib/axios";

export function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setMessage("");
    try {
      const { data } = await api.post<{ message?: string }>("/auth/forgot-password", { email }, { skipAuth: true });
      setMessage(data.message ?? "If an account exists, you will receive an email shortly.");
      setStatus("done");
    } catch {
      setMessage("Something went wrong. Please try again later.");
      setStatus("error");
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-12">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-teal-600 text-xl font-bold text-slate-950">
            T
          </div>
          <h1 className="text-xl font-semibold">Reset password</h1>
          <p className="mt-1 text-sm text-slate-400">We will email you a secure link if the account exists.</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8">
          {status === "done" || status === "error" ? (
            <p className={`text-sm ${status === "error" ? "text-red-300" : "text-slate-300"}`}>{message}</p>
          ) : (
            <form onSubmit={onSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/40"
                />
              </div>
              <button
                type="submit"
                disabled={status === "loading"}
                className="w-full rounded-lg bg-cyan-500 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-60"
              >
                {status === "loading" ? "Sending…" : "Send reset link"}
              </button>
            </form>
          )}
          <p className="mt-6 text-center text-sm">
            <Link to="/login" className="text-cyan-400 hover:text-cyan-300">
              Back to sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
