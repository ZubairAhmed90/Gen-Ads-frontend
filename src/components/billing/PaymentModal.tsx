import { useState } from "react";
import api from "../../lib/axios";

type Props = {
  amountPkr: number;
  invoiceId: string;
  onClose: () => void;
  onSuccess?: () => void;
};

export function PaymentModal({ amountPkr, invoiceId, onClose, onSuccess }: Props) {
  const [gateway, setGateway] = useState<"jazzcash" | "easypaisa">("jazzcash");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4">
      <div className="w-full max-w-md rounded-xl border border-slate-800 bg-slate-900 p-4">
        <h2 className="text-lg font-semibold">Complete Payment</h2>
        <p className="mt-1 text-sm text-slate-300">Amount: PKR {amountPkr.toLocaleString()}</p>

        <div className="mt-4 flex gap-2">
          <button
            type="button"
            className={`rounded-lg border px-3 py-2 text-sm ${
              gateway === "jazzcash" ? "border-cyan-500 text-cyan-300" : "border-slate-700"
            }`}
            onClick={() => setGateway("jazzcash")}
          >
            JazzCash
          </button>
          <button
            type="button"
            className={`rounded-lg border px-3 py-2 text-sm ${
              gateway === "easypaisa" ? "border-cyan-500 text-cyan-300" : "border-slate-700"
            }`}
            onClick={() => setGateway("easypaisa")}
          >
            EasyPaisa
          </button>
        </div>

        {gateway === "easypaisa" ? (
          <p className="mt-3 text-xs text-slate-400">
            EasyPaisa instructions: complete transfer in your app, then callback verification updates invoice status.
          </p>
        ) : null}

        {message ? <p className="mt-3 text-xs text-slate-300">{message}</p> : null}

        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className="rounded-lg border border-slate-700 px-3 py-2 text-sm" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="rounded-lg bg-cyan-500 px-3 py-2 text-sm font-semibold text-slate-950 disabled:opacity-60"
            disabled={loading}
            onClick={async () => {
              setLoading(true);
              try {
                const endpoint = gateway === "jazzcash" ? "/billing/pay/jazzcash" : "/billing/pay/easypaisa";
                const { data } = await api.post<{ paymentUrl: string }>(endpoint, {
                  amount: amountPkr,
                  invoiceId
                });
                window.open(data.paymentUrl, "_blank", "noopener,noreferrer");
                setMessage("Payment initiated. Waiting for gateway callback confirmation...");
                onSuccess?.();
              } finally {
                setLoading(false);
              }
            }}
          >
            {loading ? "Processing..." : "Pay Now"}
          </button>
        </div>
      </div>
    </div>
  );
}
