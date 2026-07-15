import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useBilling } from "../../hooks/billing/useBilling";
import { DeleteConfirmModal } from "../../components/shared/DeleteConfirmModal";

const plans = [
  { name: "starter", monthly: 2500, annual: 24000, credits: 500, users: 3 },
  { name: "growth", monthly: 6500, annual: 62400, credits: 2000, users: 10 },
  { name: "business", monthly: 12500, annual: 120000, credits: 6000, users: 30 },
  { name: "enterprise", monthly: 25000, annual: 240000, credits: 15000, users: 100 }
] as const;

export function PlanPage() {
  const billing = useBilling();
  const [annual, setAnnual] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const sub = billing.subscription.data;

  const modules = useMemo(
    () => [
      { module: "CRM", active: true },
      { module: "PostAI", active: ["growth", "business", "enterprise"].includes(sub?.plan ?? "") },
      { module: "Developer API", active: ["business", "enterprise"].includes(sub?.plan ?? "") }
    ],
    [sub?.plan]
  );

  return (
    <div className="animate-fade-in space-y-6">
      <div className="card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-dark-500">Current plan</p>
            <h2 className="mt-1 text-2xl font-bold capitalize text-slate-100">{sub?.plan ?? "starter"}</h2>
            <p className="mt-2 text-sm text-dark-500">
              Status: <span className="capitalize text-slate-300">{sub?.status ?? "active"}</span> · Next renewal:{" "}
              {sub?.currentPeriodEnd ? new Date(sub.currentPeriodEnd).toLocaleDateString() : "—"}
            </p>
          </div>
          <button type="button" className="btn-danger" onClick={() => setShowCancelModal(true)}>
            Cancel subscription
          </button>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
          {modules.map((item) => (
            <div
              key={item.module}
              className="rounded-xl border border-dark-700/50 bg-dark-800/50 p-3 text-sm billing-module-row"
            >
              <span className="text-dark-500">{item.module}: </span>
              <span className={item.active ? "font-medium text-accent-400" : "text-dark-500"}>
                {item.active ? "Active" : "Inactive"}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="card p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-bold text-slate-100">Upgrade plan</h3>
          <button type="button" className="btn-secondary text-sm" onClick={() => setAnnual((v) => !v)}>
            {annual ? "Annual (save more)" : "Monthly"}
          </button>
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-4">
          {plans.map((plan) => (
            <div key={plan.name} className="card-hover p-5">
              <h4 className="text-lg font-bold capitalize text-slate-100">{plan.name}</h4>
              <p className="mt-2 text-sm text-slate-300">PKR {(annual ? plan.annual : plan.monthly).toLocaleString()}</p>
              <p className="mt-1 text-xs text-dark-500">Credits: {plan.credits.toLocaleString()}/month</p>
              <p className="text-xs text-dark-500">Users: up to {plan.users}</p>
              <button
                type="button"
                className="btn-primary mt-4 w-full"
                onClick={async () => {
                  try {
                    await billing.upgrade.mutateAsync({
                      newPlan: plan.name,
                      billingCycle: annual ? "annual" : "monthly"
                    });
                    toast.success("Plan updated");
                  } catch {
                    toast.error("Upgrade failed");
                  }
                }}
              >
                Upgrade
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="card border border-red-500/20 p-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-red-400">Danger Zone</p>
        <h3 className="mt-2 text-lg font-bold text-slate-100">Cancel Subscription</h3>
        <p className="mt-2 text-sm text-dark-500">
          Cancelling will disable all modules at the end of your billing period. Your data will be retained for 30 days.
        </p>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-300">
          <li>Access to WhatsApp CRM</li>
          <li>Access to PostAI</li>
          <li>AI credits stop renewing</li>
          <li>All automations pause</li>
        </ul>
        <button type="button" className="btn-danger mt-4" onClick={() => setShowCancelModal(true)}>
          Cancel My Subscription
        </button>
      </div>

      <DeleteConfirmModal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        onConfirm={() => {
          void billing.cancel.mutateAsync().then(() => {
            setShowCancelModal(false);
            const until = sub?.currentPeriodEnd ? new Date(sub.currentPeriodEnd).toLocaleDateString() : "period end";
            toast.success(`Subscription cancelled. Access continues until ${until}`);
          }).catch(() => toast.error("Could not cancel subscription"));
        }}
        title="Cancel Subscription"
        description="Your subscription will be cancelled at the end of the current billing period. You will lose access to all modules."
        itemName={`${sub?.plan ?? "Current"} Plan`}
        isLoading={billing.cancel.isPending}
      />
    </div>
  );
}
