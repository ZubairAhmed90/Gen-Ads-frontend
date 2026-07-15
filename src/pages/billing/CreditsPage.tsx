import { useMemo, useState } from "react";
import { PaymentModal } from "../../components/billing/PaymentModal";
import { Select } from "../../components/ui/Select";
import { useCredits } from "../../hooks/billing/useCredits";

export function CreditsPage() {
  const credits = useCredits(1, 50);
  const [selectedInvoice, setSelectedInvoice] = useState<{ id: string; amount: number } | null>(null);
  const [typeFilter, setTypeFilter] = useState("");
  const [moduleFilter, setModuleFilter] = useState("");

  const txItems = useMemo(
    () =>
      (credits.transactions.data?.items ?? []).filter((tx) => {
        if (typeFilter && tx.type !== typeFilter) return false;
        if (moduleFilter && (tx.module ?? "") !== moduleFilter) return false;
        return true;
      }),
    [credits.transactions.data?.items, moduleFilter, typeFilter]
  );

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
        <p className="text-xs text-slate-400">Current balance</p>
        <p className="text-3xl font-semibold text-cyan-300">💎 {(credits.balance.data?.balance ?? 0).toLocaleString()}</p>
        <div className="mt-3 h-2 w-full rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-cyan-500"
            style={{ width: `${Math.min(100, (credits.balance.data?.balance ?? 0) / 50)}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-slate-400">Monthly allowance is based on your plan.</p>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        {(credits.packages.data ?? []).map((pack) => (
          <div key={pack.id} className="rounded-xl border border-slate-800 bg-slate-900 p-3">
            <h3 className="font-semibold">{pack.name}</h3>
            <p className="mt-1 text-sm">
              {pack.credits.toLocaleString()} credits - PKR {pack.pricePkr.toLocaleString()}
            </p>
            {pack.bonusCredits > 0 ? (
              <p className="text-xs text-emerald-300">+ Bonus {pack.bonusCredits.toLocaleString()} credits</p>
            ) : null}
            <button
              type="button"
              className="mt-3 w-full rounded-lg bg-cyan-500 px-3 py-2 text-sm font-semibold text-slate-950"
              onClick={async () => {
                const purchase = await credits.purchase.mutateAsync({
                  packageId: pack.id,
                  gateway: "jazzcash"
                });
                setSelectedInvoice({ id: purchase.invoiceId, amount: pack.pricePkr });
              }}
            >
              Buy Package
            </button>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <h3 className="mr-auto font-semibold">Transaction History</h3>
          <div className="min-w-40">
            <Select
              value={typeFilter}
              onChange={setTypeFilter}
              size="sm"
              options={[
                { value: "", label: "All Types" },
                { value: "earned", label: "Earned" },
                { value: "spent", label: "Spent" },
                { value: "purchased", label: "Purchased" },
                { value: "expired", label: "Expired" }
              ]}
            />
          </div>
          <input
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            placeholder="Module filter"
            className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs"
          />
        </div>
        <div className="overflow-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-slate-400">
              <tr>
                <th className="px-2 py-1">Date</th>
                <th className="px-2 py-1">Type</th>
                <th className="px-2 py-1">Amount</th>
                <th className="px-2 py-1">Module</th>
                <th className="px-2 py-1">Balance After</th>
              </tr>
            </thead>
            <tbody>
              {txItems.map((tx) => (
                <tr key={tx.id} className="border-t border-slate-800">
                  <td className="px-2 py-1">{new Date(tx.createdAt).toLocaleString()}</td>
                  <td className="px-2 py-1 capitalize">{tx.type}</td>
                  <td className="px-2 py-1">{tx.amount}</td>
                  <td className="px-2 py-1">{tx.module ?? "-"}</td>
                  <td className="px-2 py-1">{tx.balanceAfter}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedInvoice ? (
        <PaymentModal
          amountPkr={selectedInvoice.amount}
          invoiceId={selectedInvoice.id}
          onClose={() => setSelectedInvoice(null)}
          onSuccess={() => {
            setSelectedInvoice(null);
            void credits.balance.refetch();
          }}
        />
      ) : null}
    </div>
  );
}
