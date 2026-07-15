import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useSocialAccounts } from "../../hooks/post/useSocialAccounts";
import { DeleteConfirmModal } from "../../components/shared/DeleteConfirmModal";

const platforms = ["facebook", "instagram", "linkedin", "tiktok"] as const;
type Platform = (typeof platforms)[number];
type ConnectForm = {
  accessToken: string;
  pageId?: string;
  pageName?: string;
  igAccountId?: string;
  refreshToken?: string;
  expiresAt?: string;
  name?: string;
};
type MetaAsset = { pageId: string; pageName: string; igAccountId: string | null; igName: string | null };

declare global {
  interface Window {
    FB?: {
      init: (params: Record<string, unknown>) => void;
      login: (
        cb: (response: { authResponse?: { accessToken?: string }; status?: string }) => void,
        options?: Record<string, unknown>
      ) => void;
    };
    fbAsyncInit?: () => void;
  }
}

export function AccountsPage() {
  const accounts = useSocialAccounts();
  const [modalPlatform, setModalPlatform] = useState<Platform | null>(null);
  const [form, setForm] = useState<ConnectForm>({ accessToken: "" });
  const [connectTab, setConnectTab] = useState<"quick" | "advanced">("quick");
  const [metaAssets, setMetaAssets] = useState<MetaAsset[]>([]);
  const [selectedMetaPageId, setSelectedMetaPageId] = useState("");
  const [disconnectTarget, setDisconnectTarget] = useState<{ id: string; name: string } | null>(null);

  const accountByPlatform = useMemo(() => {
    const map = new Map<string, { id: string; platform: string; name: string; isActive: boolean }>();
    for (const acc of accounts.list.data ?? []) map.set(acc.platform, acc);
    return map;
  }, [accounts.list.data]);

  const platformMeta: Record<Platform, { name: string; icon: string; accent: string; description: string }> = {
    facebook: {
      name: "Facebook",
      icon: "📘",
      accent: "#1877F2",
      description: "Connect your Facebook page to schedule posts and view analytics."
    },
    instagram: {
      name: "Instagram",
      icon: "📸",
      accent: "#E1306C",
      description: "Connect your Instagram profile to publish visual campaigns."
    },
    linkedin: {
      name: "LinkedIn",
      icon: "💼",
      accent: "#0A66C2",
      description: "Connect your LinkedIn page to publish professional updates."
    },
    tiktok: {
      name: "TikTok",
      icon: "🎵",
      accent: "#ffffff",
      description: "Connect your TikTok account for short-form campaign publishing."
    }
  };

  async function connect(platform: Platform, payload: ConnectForm) {
    await accounts.connect.mutateAsync({ platform, data: payload });
    toast.success("Connected successfully!");
    setModalPlatform(null);
    setForm({ accessToken: "" });
    setMetaAssets([]);
    setSelectedMetaPageId("");
  }

  function resetConnectState() {
    setForm({ accessToken: "" });
    setMetaAssets([]);
    setSelectedMetaPageId("");
    setConnectTab("quick");
  }

  function closeModal() {
    setModalPlatform(null);
    resetConnectState();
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
        window.FB?.init({ appId, cookie: true, xfbml: false, version: "v19.0" });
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

  async function continueWithFacebook(platform: Platform) {
    try {
      await ensureFacebookSdkLoaded();
      if (!window.FB) throw new Error("Facebook SDK unavailable");
      const response = await new Promise<{ accessToken?: string }>((resolve) => {
        window.FB?.login(
          (res) => resolve({ accessToken: res.authResponse?.accessToken }),
          {
            scope: "pages_show_list,pages_manage_posts,instagram_basic,instagram_content_publish,business_management"
          }
        );
      });
      const token = response.accessToken;
      if (!token) {
        toast.error("Facebook login cancelled or no token granted");
        return;
      }
      setForm((prev) => ({ ...prev, accessToken: token }));
      const items = await accounts.discoverMeta.mutateAsync(token);
      setMetaAssets(items);
      if (!items.length) {
        toast.error("No Facebook pages found for this account");
        return;
      }
      const selected = items[0];
      setSelectedMetaPageId(selected.pageId);
      await accounts.quickConnectMeta.mutateAsync({
        platform: platform === "instagram" ? "instagram" : "facebook",
        accessToken: token,
        pageId: selected.pageId
      });
      toast.success(`${platform === "instagram" ? "Instagram" : "Facebook"} connected successfully`);
      closeModal();
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Quick connect failed";
      toast.error(msg);
    }
  }

  return (
    <div className="animate-fade-in space-y-4">
      <div className="page-header mb-0">
        <h1 className="page-title">Connected Accounts</h1>
        <p className="page-subtitle">Manage your social platforms for posting and analytics sync.</p>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {platforms.map((platform) => {
          const meta = platformMeta[platform];
          const connected = accountByPlatform.get(platform) ?? null;
          return (
            <div key={platform} className="card-hover p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-5xl">{meta.icon}</p>
                  <h3 className="mt-2 text-xl font-bold text-white">{meta.name}</h3>
                  <p className="mt-1 text-sm text-dark-500">{meta.description}</p>
                </div>
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: meta.accent }} />
              </div>
              {!connected ? (
                <div className="mt-5">
                  <p className="mb-3 text-sm text-slate-400">● Not connected</p>
                  <button type="button" className="btn-primary" onClick={() => setModalPlatform(platform)}>
                    Connect {meta.name}
                  </button>
                </div>
              ) : (
                <div className="mt-5">
                  <p className="font-medium text-slate-100">{connected.name}</p>
                  <p className="mt-1 text-sm text-emerald-400">● Connected</p>
                  <p className="text-xs text-dark-500">Last synced just now</p>
                  <div className="mt-3 flex gap-2">
                    <button type="button" className="btn-secondary text-xs" onClick={() => setModalPlatform(platform)}>
                      Reconnect
                    </button>
                    <button type="button" className="btn-danger text-xs" onClick={() => setDisconnectTarget({ id: connected.id, name: connected.name })}>
                      Disconnect
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {modalPlatform ? (
        <ConnectSocialModal
          platform={modalPlatform}
          values={form}
          setValues={setForm}
          connectTab={connectTab}
          setConnectTab={setConnectTab}
          metaAssets={metaAssets}
          selectedMetaPageId={selectedMetaPageId}
          setSelectedMetaPageId={setSelectedMetaPageId}
          loading={
            accounts.connect.isPending ||
            accounts.discoverMeta.isPending ||
            accounts.quickConnectMeta.isPending
          }
          onClose={closeModal}
          onFacebookLogin={() => void continueWithFacebook(modalPlatform)}
          onDiscoverMeta={() => {
            if (!form.accessToken.trim()) {
              toast.error("Access token is required");
              return;
            }
            void accounts.discoverMeta
              .mutateAsync(form.accessToken.trim())
              .then((items) => {
                setMetaAssets(items);
                if (items[0]) setSelectedMetaPageId(items[0].pageId);
                toast.success(items.length ? `Found ${items.length} pages` : "No pages found");
              })
              .catch(() => toast.error("Could not fetch pages"));
          }}
          onQuickConnect={() => {
            if (!selectedMetaPageId || !form.accessToken.trim()) {
              toast.error("Select a page first");
              return;
            }
            void accounts.quickConnectMeta
              .mutateAsync({
                platform: modalPlatform === "instagram" ? "instagram" : "facebook",
                accessToken: form.accessToken.trim(),
                pageId: selectedMetaPageId
              })
              .then(() => {
                toast.success("Connected successfully!");
                closeModal();
              })
              .catch(() => toast.error("Quick connect failed"));
          }}
          onConnect={() => {
            if (!modalPlatform) return;
            void connect(modalPlatform, form).catch(() => toast.error("Connection failed"));
          }}
        />
      ) : null}

      <DeleteConfirmModal
        isOpen={Boolean(disconnectTarget)}
        onClose={() => setDisconnectTarget(null)}
        onConfirm={() => {
          if (!disconnectTarget) return;
          void accounts.disconnect.mutateAsync(disconnectTarget.id).then(() => {
            toast.success("Disconnected");
            setDisconnectTarget(null);
          });
        }}
        title="Social Account"
        description="This account will be disconnected and automations for this platform will pause."
        itemName={disconnectTarget?.name ?? ""}
        isLoading={accounts.disconnect.isPending}
      />
    </div>
  );
}

function ConnectSocialModal({
  platform,
  values,
  setValues,
  connectTab,
  setConnectTab,
  metaAssets,
  selectedMetaPageId,
  setSelectedMetaPageId,
  loading,
  onClose,
  onFacebookLogin,
  onDiscoverMeta,
  onQuickConnect,
  onConnect
}: {
  platform: Platform;
  values: ConnectForm;
  setValues: (value: ConnectForm) => void;
  connectTab: "quick" | "advanced";
  setConnectTab: (value: "quick" | "advanced") => void;
  metaAssets: MetaAsset[];
  selectedMetaPageId: string;
  setSelectedMetaPageId: (value: string) => void;
  loading: boolean;
  onClose: () => void;
  onFacebookLogin: () => void;
  onDiscoverMeta: () => void;
  onQuickConnect: () => void;
  onConnect: () => void;
}) {
  const label = platform.charAt(0).toUpperCase() + platform.slice(1);
  const supportsMetaQuick = platform === "facebook" || platform === "instagram";
  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="card w-full max-w-xl p-6">
        <h3 className="text-xl font-bold text-white">Connect {label}</h3>
        <div className="mt-3 rounded-xl border border-brand-500/30 bg-brand-500/10 p-3 text-sm text-slate-200">
          You&apos;ll need your {label} access credentials. Your token is encrypted and stored securely.
        </div>
        {supportsMetaQuick ? (
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${connectTab === "quick" ? "bg-gradient-brand text-white" : "bg-dark-700 text-dark-500"}`}
              onClick={() => setConnectTab("quick")}
            >
              Quick Connect
            </button>
            <button
              type="button"
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${connectTab === "advanced" ? "bg-gradient-brand text-white" : "bg-dark-700 text-dark-500"}`}
              onClick={() => setConnectTab("advanced")}
            >
              Advanced
            </button>
          </div>
        ) : null}
        {supportsMetaQuick && connectTab === "quick" ? (
          <div className="mt-4 space-y-3">
            <button type="button" className="btn-primary w-full text-xs" onClick={onFacebookLogin} disabled={loading}>
              Continue with Facebook
            </button>
            <p className="text-xs text-dark-500">Or paste access token and auto-discover pages.</p>
            <textarea
              className="input min-h-24 font-mono"
              placeholder="Access Token"
              value={values.accessToken}
              onChange={(e) => setValues({ ...values, accessToken: e.target.value })}
            />
            <div className="flex gap-2">
              <button type="button" className="btn-secondary text-xs" onClick={onDiscoverMeta} disabled={loading}>
                Discover Pages
              </button>
              <button type="button" className="btn-primary text-xs" onClick={onQuickConnect} disabled={loading || !selectedMetaPageId}>
                Quick Connect
              </button>
            </div>
            {metaAssets.length ? (
              <div className="max-h-48 space-y-2 overflow-auto">
                {metaAssets.map((item) => (
                  <button
                    key={item.pageId}
                    type="button"
                    className={`w-full rounded-xl border p-3 text-left text-xs ${selectedMetaPageId === item.pageId ? "border-brand-500 bg-brand-500/10 text-slate-100" : "border-dark-700 bg-dark-900 text-dark-500"}`}
                    onClick={() => setSelectedMetaPageId(item.pageId)}
                  >
                    <p className="font-semibold text-slate-100">{item.pageName}</p>
                    <p>Page ID: {item.pageId}</p>
                    {item.igAccountId ? <p>IG linked: {item.igName ?? item.igAccountId}</p> : <p>No IG business linked</p>}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            <p className="text-sm text-dark-500">Step 1: Open provider developer console and generate access token.</p>
            <input className="input font-mono" placeholder="Access Token" value={values.accessToken} onChange={(e) => setValues({ ...values, accessToken: e.target.value })} />
            {platform === "facebook" || platform === "linkedin" ? (
              <input className="input" placeholder="Page / Organization ID (optional for LinkedIn)" value={values.pageId ?? ""} onChange={(e) => setValues({ ...values, pageId: e.target.value })} />
            ) : null}
            {platform === "instagram" ? (
              <input className="input" placeholder="Instagram Account ID" value={values.igAccountId ?? ""} onChange={(e) => setValues({ ...values, igAccountId: e.target.value })} />
            ) : null}
            {(platform === "linkedin" || platform === "tiktok") ? (
              <>
                <input className="input" placeholder="Refresh token (optional)" value={values.refreshToken ?? ""} onChange={(e) => setValues({ ...values, refreshToken: e.target.value })} />
                <input className="input" type="datetime-local" placeholder="Token expiry (optional)" value={values.expiresAt ?? ""} onChange={(e) => setValues({ ...values, expiresAt: e.target.value })} />
              </>
            ) : null}
            <input className="input" placeholder="Account / Page Name" value={values.name ?? values.pageName ?? ""} onChange={(e) => setValues({ ...values, name: e.target.value, pageName: e.target.value })} />
          </div>
        )}
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className="btn-ghost" onClick={onClose}>
            Close
          </button>
          <button type="button" className="btn-primary" onClick={onConnect} disabled={loading || !values.accessToken}>
            {loading ? "Connecting..." : "Connect Page"}
          </button>
        </div>
      </div>
    </div>
  );
}
