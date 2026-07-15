import { useState } from "react";
import { ThemeMode, getStoredTheme, setThemePreference } from "../lib/theme";
import { AISettingsPage } from "./settings/AISettingsPage";

export function SettingsPage() {
  const [theme, setTheme] = useState<ThemeMode>(getStoredTheme());
  const [tab, setTab] = useState<"general" | "ai-models" | "api-keys" | "notifications">("general");

  return (
    <div className="animate-fade-in space-y-6">
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Manage your workspace preferences.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: "general", label: "General" },
          { id: "ai-models", label: "AI Image Models" },
          { id: "api-keys", label: "API Keys" },
          { id: "notifications", label: "Notifications" }
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            className={`rounded-full px-4 py-2 text-sm ${tab === item.id ? "bg-gradient-brand text-white" : "bg-dark-700 text-dark-500"}`}
            onClick={() => setTab(item.id as "general" | "ai-models" | "api-keys" | "notifications")}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "general" ? (
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-white">Appearance</h2>
          <p className="mt-1 text-sm text-dark-500">Choose your preferred app theme.</p>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            <button
              type="button"
              className={`rounded-xl border p-4 text-left transition ${
                theme === "dark"
                  ? "border-brand-500 bg-brand-500/10"
                  : "border-dark-600 bg-dark-800/70 hover:border-dark-500"
              }`}
              onClick={() => {
                setTheme("dark");
                setThemePreference("dark");
              }}
            >
              <p className="font-semibold text-white">Dark Mode</p>
              <p className="mt-1 text-xs text-dark-500">Deep low-light interface for long sessions.</p>
            </button>

            <button
              type="button"
              className={`rounded-xl border p-4 text-left transition ${
                theme === "light"
                  ? "border-brand-500 bg-brand-500/10"
                  : "border-dark-600 bg-dark-800/70 hover:border-dark-500"
              }`}
              onClick={() => {
                setTheme("light");
                setThemePreference("light");
              }}
            >
              <p className="font-semibold text-white">Light Mode</p>
              <p className="mt-1 text-xs text-dark-500">Clean bright interface for daytime usage.</p>
            </button>
          </div>
        </div>
      ) : null}

      {tab === "ai-models" ? <AISettingsPage /> : null}
      {tab === "api-keys" ? <AISettingsPage /> : null}
      {tab === "notifications" ? <div className="card p-6 text-dark-500">Notification settings coming soon.</div> : null}
    </div>
  );
}
