import { Link, Outlet, useLocation } from "react-router-dom";

const tabs = [
  { label: "Plan", to: "/billing/plan" },
  { label: "Credits", to: "/billing/credits" },
  { label: "Invoices", to: "/billing/invoices" },
  { label: "Payment Methods", to: "/billing/payment-methods" }
];

export function BillingPage() {
  const location = useLocation();
  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Billing & Payments</h1>
        <p className="page-subtitle">Manage your subscription, credits, and invoices.</p>
      </div>
      <div className="mb-6 flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const active = location.pathname === tab.to;
          return (
            <Link
              key={tab.to}
              to={tab.to}
              className={`rounded-xl border px-4 py-2 text-sm font-medium transition-all ${
                active
                  ? "billing-tab-active border-brand-500 bg-brand-600/15 text-brand-400"
                  : "border-dark-600 text-dark-500 hover:border-brand-500/40 hover:text-slate-200"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>
      <Outlet />
    </div>
  );
}
