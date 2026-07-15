import { useState } from "react";
import { PaymentModal } from "../../components/billing/PaymentModal";
import { useBilling } from "../../hooks/billing/useBilling";

export function InvoicesPage() {
  const [page, setPage] = useState(1);
  const billing = useBilling(page, 20);
  const [paying, setPaying] = useState<{ id: string; amount: number } | null>(null);

  const totalPages = billing.invoices.data
    ? Math.max(1, Math.ceil(billing.invoices.data.total / billing.invoices.data.limit))
    : 1;

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
      <h2 className="mb-3 font-semibold">Invoices</h2>
      <div className="overflow-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-slate-400">
            <tr>
              <th className="px-2 py-1">Invoice #</th>
              <th className="px-2 py-1">Date</th>
              <th className="px-2 py-1">Amount (PKR)</th>
              <th className="px-2 py-1">Status</th>
              <th className="px-2 py-1">Actions</th>
            </tr>
          </thead>
          <tbody>
            {(billing.invoices.data?.items ?? []).map((invoice) => (
              <tr key={invoice.id} className="border-t border-slate-800">
                <td className="px-2 py-1">INV-{invoice.id.slice(-8).toUpperCase()}</td>
                <td className="px-2 py-1">{new Date(invoice.createdAt).toLocaleDateString()}</td>
                <td className="px-2 py-1">{invoice.amountPkr.toLocaleString()}</td>
                <td className="px-2 py-1">
                  <span className="rounded border border-slate-700 px-2 py-0.5 text-xs capitalize">{invoice.status}</span>
                </td>
                <td className="px-2 py-1">
                  <div className="flex flex-wrap gap-2">
                    <a
                      className="rounded border border-slate-700 px-2 py-1 text-xs"
                      href={`${import.meta.env.VITE_API_URL ?? import.meta.env.VITE_BACKEND_URL ?? "http://localhost:3000"}/billing/invoices/${invoice.id}/pdf`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Download PDF
                    </a>
                    {invoice.status !== "paid" ? (
                      <button
                        type="button"
                        className="rounded border border-cyan-500/50 px-2 py-1 text-xs text-cyan-300"
                        onClick={() => setPaying({ id: invoice.id, amount: invoice.amountPkr })}
                      >
                        Pay Now
                      </button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex justify-end gap-2">
        <button
          type="button"
          className="rounded border border-slate-700 px-2 py-1 text-xs"
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page <= 1}
        >
          Prev
        </button>
        <span className="text-xs text-slate-400">{page}/{totalPages}</span>
        <button
          type="button"
          className="rounded border border-slate-700 px-2 py-1 text-xs"
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          disabled={page >= totalPages}
        >
          Next
        </button>
      </div>
      {paying ? (
        <PaymentModal
          amountPkr={paying.amount}
          invoiceId={paying.id}
          onClose={() => setPaying(null)}
          onSuccess={() => {
            setPaying(null);
            void billing.invoices.refetch();
          }}
        />
      ) : null}
    </div>
  );
}
