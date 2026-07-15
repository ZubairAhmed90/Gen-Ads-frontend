import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { FlowBuilder } from "../../components/crm/FlowBuilder";
import api from "../../lib/axios";

declare global {
  interface Window {
    FB?: {
      init: (params: Record<string, unknown>) => void;
      login: (
        cb: (response: {
          authResponse?: { accessToken?: string };
          status?: string;
        }) => void,
        options?: Record<string, unknown>
      ) => void;
    };
    fbAsyncInit?: () => void;
  }
}

type ChatbotFlow = {
  id: string;
  name: string;
  isActive: boolean;
  triggerKeywords: string[];
  flowJson: { nodes?: unknown[]; edges?: unknown[] };
};

type WhatsappAccountResponse =
  | { connected: false }
  | {
      connected: true;
      account: {
        id: string;
        phoneNumberId: string;
        displayName: string;
        status: string;
        createdAt: string;
      };
    };

type DiscoveredPhone = {
  phoneNumberId: string;
  displayName: string;
  businessName: string;
};

export function ChatbotPage() {
  const [showBuilder, setShowBuilder] = useState(false);
  const [showConnectModal, setShowConnectModal] = useState(false);
  const [connectTab, setConnectTab] = useState<"quick" | "advanced">("quick");
  const [phoneNumberId, setPhoneNumberId] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [discoveredPhones, setDiscoveredPhones] = useState<DiscoveredPhone[]>([]);
  const [selectedPhoneId, setSelectedPhoneId] = useState("");
  const [testNumber, setTestNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [embeddedLoading, setEmbeddedLoading] = useState(false);

  const flows = useQuery({
    queryKey: ["crm", "chatbot", "flows"],
    queryFn: async () => {
      const { data } = await api.get<ChatbotFlow[]>("/crm/chatbot/flows");
      return data;
    }
  });
  const waAccount = useQuery({
    queryKey: ["crm", "whatsapp", "account"],
    queryFn: async () => {
      const { data } = await api.get<WhatsappAccountResponse>("/crm/whatsapp/account");
      return data;
    }
  });

  async function verifyAccount() {
    if (!phoneNumberId.trim() || !accessToken.trim()) {
      toast.error("Phone Number ID and Access Token are required");
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post<{ valid: boolean; displayName?: string }>("/crm/whatsapp/account/verify", {
        phoneNumberId: phoneNumberId.trim(),
        accessToken: accessToken.trim()
      });
      if (data.valid) {
        if (data.displayName && !displayName) setDisplayName(data.displayName);
        toast.success("WhatsApp credentials verified");
      }
    } catch {
      toast.error("Could not verify WhatsApp credentials");
    } finally {
      setLoading(false);
    }
  }

  async function connectAccount() {
    if (!phoneNumberId.trim() || !accessToken.trim()) {
      toast.error("Phone Number ID and Access Token are required");
      return;
    }
    setLoading(true);
    try {
      await api.post("/crm/whatsapp/account/connect", {
        phoneNumberId: phoneNumberId.trim(),
        accessToken: accessToken.trim(),
        displayName: displayName.trim() || undefined
      });
      toast.success("WhatsApp account connected");
      setShowConnectModal(false);
      setAccessToken("");
      await waAccount.refetch();
    } catch {
      toast.error("Failed to connect WhatsApp account");
    } finally {
      setLoading(false);
    }
  }

  async function discoverPhones() {
    if (!accessToken.trim()) {
      toast.error("Access token is required");
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post<{ items: DiscoveredPhone[] }>("/crm/whatsapp/account/discover", {
        accessToken: accessToken.trim()
      });
      setDiscoveredPhones(data.items ?? []);
      if ((data.items ?? []).length > 0) {
        setSelectedPhoneId(data.items[0].phoneNumberId);
        setDisplayName((prev) => prev || data.items[0].displayName);
        toast.success(`Found ${data.items.length} WhatsApp number(s)`);
      } else {
        toast.error("No WhatsApp numbers found on this token. Use Advanced mode.");
      }
    } catch {
      toast.error("Could not discover numbers. Try Advanced mode.");
    } finally {
      setLoading(false);
    }
  }

  async function quickConnect() {
    if (!accessToken.trim() || !selectedPhoneId.trim()) {
      toast.error("Discover and select a phone number first");
      return;
    }
    setLoading(true);
    try {
      await api.post("/crm/whatsapp/account/quick-connect", {
        accessToken: accessToken.trim(),
        phoneNumberId: selectedPhoneId.trim(),
        displayName: displayName.trim() || undefined
      });
      toast.success("WhatsApp connected with Quick Connect");
      setShowConnectModal(false);
      setAccessToken("");
      setDiscoveredPhones([]);
      setSelectedPhoneId("");
      await waAccount.refetch();
    } catch {
      toast.error("Quick connect failed. Try Advanced mode.");
    } finally {
      setLoading(false);
    }
  }

  function ensureFacebookSdkLoaded() {
    return new Promise<void>((resolve, reject) => {
      if (window.FB) {
        resolve();
        return;
      }
      const appId = import.meta.env.VITE_META_APP_ID as string | undefined;
      if (!appId) {
        reject(new Error("VITE_META_APP_ID is missing"));
        return;
      }
      window.fbAsyncInit = () => {
        window.FB?.init({
          appId,
          cookie: true,
          xfbml: false,
          version: "v19.0"
        });
        resolve();
      };
      const existing = document.getElementById("facebook-jssdk");
      if (existing) return;
      const js = document.createElement("script");
      js.id = "facebook-jssdk";
      js.src = "https://connect.facebook.net/en_US/sdk.js";
      js.async = true;
      js.onerror = () => reject(new Error("Failed to load Facebook SDK"));
      document.body.appendChild(js);
    });
  }

  async function startEmbeddedSignup() {
    try {
      setEmbeddedLoading(true);
      await ensureFacebookSdkLoaded();
      if (!window.FB) throw new Error("Facebook SDK unavailable");
      const response = await new Promise<{ accessToken?: string }>((resolve) => {
        window.FB?.login(
          (res) => {
            resolve({ accessToken: res.authResponse?.accessToken });
          },
          {
            config_id: import.meta.env.VITE_META_WHATSAPP_EMBEDDED_CONFIG_ID,
            response_type: "code",
            override_default_response_type: true,
            extras: { setup: {} },
            scope: "business_management,whatsapp_business_management,whatsapp_business_messaging"
          }
        );
      });
      if (!response.accessToken) {
        toast.error("Facebook login cancelled or token not granted");
        return;
      }
      await api.post("/crm/whatsapp/account/embedded-signup/complete", {
        accessToken: response.accessToken
      });
      toast.success("WhatsApp connected with Embedded Signup");
      setShowConnectModal(false);
      await waAccount.refetch();
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Embedded signup failed";
      toast.error(msg);
    } finally {
      setEmbeddedLoading(false);
    }
  }

  async function sendTestMessage() {
    if (!testNumber.trim()) {
      toast.error("Enter a WhatsApp number to send test message");
      return;
    }
    setLoading(true);
    try {
      await api.post("/crm/whatsapp/account/test-message", { to: testNumber.trim() });
      toast.success("Test message sent");
    } catch {
      toast.error("Failed to send test message");
    } finally {
      setLoading(false);
    }
  }

  async function disconnectAccount() {
    setLoading(true);
    try {
      await api.delete("/crm/whatsapp/account");
      toast.success("WhatsApp disconnected");
      await waAccount.refetch();
    } catch {
      toast.error("Failed to disconnect WhatsApp account");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="animate-fade-in space-y-6">
      <div className="page-header flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="page-title">Chatbot Automation</h1>
          <p className="page-subtitle">Build clean, rule-based WhatsApp automations with visual flow design.</p>
        </div>
        <button type="button" className="btn-primary" onClick={() => setShowBuilder(true)}>
          + Create Flow
        </button>
      </div>

      <div className="card p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-100">WhatsApp Connection</p>
            {waAccount.data?.connected ? (
              <p className="mt-1 text-xs text-dark-500">
                Connected: {waAccount.data.account.displayName} · Phone Number ID: {waAccount.data.account.phoneNumberId}
              </p>
            ) : (
              <p className="mt-1 text-xs text-dark-500">No WhatsApp account connected yet.</p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-secondary text-xs" onClick={() => setShowConnectModal(true)}>
              {waAccount.data?.connected ? "Reconnect WhatsApp" : "Connect WhatsApp"}
            </button>
            {waAccount.data?.connected ? (
              <button type="button" className="btn-danger text-xs" onClick={() => void disconnectAccount()} disabled={loading}>
                Disconnect
              </button>
            ) : null}
          </div>
        </div>
        {waAccount.data?.connected ? (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <input
              className="input max-w-xs"
              placeholder="923001234567 (test number)"
              value={testNumber}
              onChange={(e) => setTestNumber(e.target.value)}
            />
            <button type="button" className="btn-ghost text-xs" onClick={() => void sendTestMessage()} disabled={loading}>
              Send Test Message
            </button>
          </div>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="stat-card">
          <p className="text-xs font-semibold uppercase tracking-wide text-dark-500">Total Flows</p>
          <p className="text-3xl font-bold text-white">{(flows.data ?? []).length}</p>
        </div>
        <div className="stat-card">
          <p className="text-xs font-semibold uppercase tracking-wide text-dark-500">Active</p>
          <p className="text-3xl font-bold text-emerald-400">
            {(flows.data ?? []).filter((flow) => flow.isActive).length}
          </p>
        </div>
        <div className="stat-card">
          <p className="text-xs font-semibold uppercase tracking-wide text-dark-500">Inactive</p>
          <p className="text-3xl font-bold text-amber-400">
            {(flows.data ?? []).filter((flow) => !flow.isActive).length}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {(flows.data ?? []).map((flow) => (
          <div key={flow.id} className="card-hover relative overflow-hidden p-5">
            <div className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-brand-500 to-accent-500" />
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-white">{flow.name}</h2>
                <p className="mt-1 text-sm text-dark-500">
                  Triggers: {flow.triggerKeywords.join(", ") || "—"} · Nodes:{" "}
                  {Array.isArray(flow.flowJson?.nodes) ? flow.flowJson.nodes.length : 0}
                </p>
              </div>
              <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-300">
                <input
                  type="checkbox"
                  className="rounded border-dark-600 bg-dark-800 text-brand-500 focus:ring-brand-500/30"
                  checked={flow.isActive}
                  onChange={async (e) => {
                    await api.patch(`/crm/chatbot/flows/${flow.id}/toggle`, {
                      isActive: e.target.checked
                    });
                    await flows.refetch();
                  }}
                />
                <span className={flow.isActive ? "badge-green" : "badge-amber"}>
                  {flow.isActive ? "Active" : "Inactive"}
                </span>
              </label>
            </div>
          </div>
        ))}
        {!flows.isLoading && (flows.data ?? []).length === 0 ? (
          <div className="card py-14 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-dark-800 text-2xl">
              🤖
            </div>
            <p className="text-lg font-semibold text-white">No automation flows yet</p>
            <p className="mt-1 text-sm text-dark-500">Create your first flow to auto-reply on incoming WhatsApp messages.</p>
            <button type="button" className="btn-primary mt-5" onClick={() => setShowBuilder(true)}>
              Create Your First Flow
            </button>
          </div>
        ) : null}
      </div>

      {showBuilder ? (
        <FlowBuilder
          onClose={() => setShowBuilder(false)}
          onSave={async (flowJson) => {
            await api.post("/crm/chatbot/flows", {
              name: `Flow ${new Date().toLocaleString()}`,
              triggerKeywords: ["hi", "hello"],
              flowJson
            });
            await flows.refetch();
          }}
        />
      ) : null}

      {showConnectModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-950/80 p-4 backdrop-blur-sm">
          <div className="card w-full max-w-2xl p-5">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-semibold text-slate-100">Connect WhatsApp</h3>
                <p className="mt-1 text-xs text-dark-500">
                  Choose Quick Connect for easiest setup, or Advanced for manual details.
                </p>
              </div>
              <button type="button" className="btn-ghost px-2 py-1 text-xs" onClick={() => setShowConnectModal(false)}>
                ✕
              </button>
            </div>

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${connectTab === "quick" ? "bg-gradient-brand text-white" : "bg-dark-700 text-dark-500"}`}
                onClick={() => setConnectTab("quick")}
              >
                Quick Connect (Recommended)
              </button>
              <button
                type="button"
                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${connectTab === "advanced" ? "bg-gradient-brand text-white" : "bg-dark-700 text-dark-500"}`}
                onClick={() => setConnectTab("advanced")}
              >
                Advanced Manual
              </button>
            </div>

            {connectTab === "quick" ? (
              <div className="mt-4 space-y-3">
                <button
                  type="button"
                  className="btn-primary w-full text-xs"
                  onClick={() => void startEmbeddedSignup()}
                  disabled={embeddedLoading || loading}
                >
                  {embeddedLoading ? "Opening Facebook..." : "Continue with Facebook (Embedded Signup)"}
                </button>
                <p className="text-xs text-dark-500">
                  Best for non-technical users. If this is unavailable, use token quick setup below.
                </p>
                <textarea
                  className="input min-h-28"
                  placeholder="Paste Permanent Access Token"
                  value={accessToken}
                  onChange={(e) => setAccessToken(e.target.value)}
                />
                <div className="rounded-xl border border-dark-700 bg-dark-900 p-3 text-xs text-dark-500">
                  Step 1: Paste token → Step 2: Discover numbers → Step 3: Select number → Step 4: Connect.
                </div>
                <button type="button" className="btn-secondary text-xs" onClick={() => void discoverPhones()} disabled={loading}>
                  Discover WhatsApp Numbers
                </button>

                {discoveredPhones.length > 0 ? (
                  <div className="space-y-2">
                    <p className="text-xs text-dark-500">Select discovered number:</p>
                    {discoveredPhones.map((item) => (
                      <button
                        key={item.phoneNumberId}
                        type="button"
                        className={`w-full rounded-xl border p-3 text-left text-xs ${
                          selectedPhoneId === item.phoneNumberId
                            ? "border-brand-500 bg-brand-500/10 text-slate-100"
                            : "border-dark-700 bg-dark-900 text-dark-500"
                        }`}
                        onClick={() => {
                          setSelectedPhoneId(item.phoneNumberId);
                          setDisplayName(item.displayName);
                        }}
                      >
                        <p className="font-semibold text-slate-100">{item.displayName}</p>
                        <p>Phone Number ID: {item.phoneNumberId}</p>
                        <p>Business: {item.businessName}</p>
                      </button>
                    ))}
                  </div>
                ) : null}

                <input
                  className="input"
                  placeholder="Display Name (optional)"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
                <button type="button" className="btn-primary text-xs" onClick={() => void quickConnect()} disabled={loading}>
                  Connect with Quick Setup
                </button>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <input
                  className="input"
                  placeholder="Phone Number ID (from Meta)"
                  value={phoneNumberId}
                  onChange={(e) => setPhoneNumberId(e.target.value)}
                />
                <textarea
                  className="input min-h-28"
                  placeholder="Permanent Access Token"
                  value={accessToken}
                  onChange={(e) => setAccessToken(e.target.value)}
                />
                <input
                  className="input"
                  placeholder="Display Name (optional)"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
                <div className="rounded-xl border border-dark-700 bg-dark-900 p-3 text-xs text-dark-500">
                  Meta Webhook setup: callback URL <span className="text-slate-300">https://your-domain/crm/webhook</span>, verify token must match <span className="text-slate-300">META_VERIFY_TOKEN</span>.
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="btn-secondary text-xs" onClick={() => void verifyAccount()} disabled={loading}>
                    Verify Credentials
                  </button>
                  <button type="button" className="btn-primary text-xs" onClick={() => void connectAccount()} disabled={loading}>
                    Connect Account
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
