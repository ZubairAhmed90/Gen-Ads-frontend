import { useState } from "react";
import api from "../../lib/axios";
import { useBilling } from "../../hooks/billing/useBilling";
import { Select } from "../../components/ui/Select";

export function PaymentMethodsPage() {
  const billing = useBilling();
  const [type, setType] = useState("jazzcash");
  const [details, setDetails] = useState("");

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
        <h2 className="mb-3 font-semibold">Saved Payment Methods</h2>
        <div className="space-y-2">
          {(billing.paymentMethods.data ?? []).map((method) => (
            <div key={method.id} className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 p-2">
              <div>
                <p className="text-sm capitalize">{String(method.type).replace("_", " ")}</p>
                <p className="text-xs text-slate-400">{method.isDefault ? "Default" : "Secondary"}</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="rounded border border-slate-700 px-2 py-1 text-xs"
                  onClick={() => void billing.setDefaultMethod.mutateAsync(method.id)}
                >
                  Set Default
                </button>
                <button
                  type="button"
                  className="rounded border border-rose-500/40 px-2 py-1 text-xs text-rose-300"
                  onClick={async () => {
                    await api.post(`/billing/payment-methods/${method.id}/delete`);
                    await billing.paymentMethods.refetch();
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
        <h3 className="font-semibold">Add New Method</h3>
        <div className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-[160px_1fr_auto]">
          <Select
            value={type}
            onChange={setType}
            options={[
              { value: "jazzcash", label: "JazzCash" },
              { value: "easypaisa", label: "EasyPaisa" },
              { value: "bank_transfer", label: "Bank Transfer" }
            ]}
          />
          <input
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-2 text-sm"
            placeholder="Masked account details"
          />
          <button
            type="button"
            className="rounded-lg bg-cyan-500 px-3 py-2 text-sm font-semibold text-slate-950"
            onClick={async () => {
              await api.post("/billing/payment-methods", { type, details });
              setDetails("");
              await billing.paymentMethods.refetch();
            }}
          >
            Add
          </button>
        </div>
      </div>
    </div>
  );
}
