import { Link } from "react-router-dom";
import { useCredits } from "../../hooks/billing/useCredits";

function toNumber(value: unknown): number {
  if (typeof value === "number") return value;
  if (typeof value === "string") return Number(value);
  return 0;
}

export function CreditBalanceWidget() {
  const credits = useCredits(1, 10);
  const balance = toNumber(credits.balance.data?.balance ?? 0);
  const variant = balance < 100 ? "low" : balance <= 500 ? "mid" : "high";
  const pillClass =
    balance < 100
      ? "border-red-500/40 bg-red-500/10 text-red-200 glow-accent credit-balance-pill--low"
      : balance <= 500
        ? "border-amber-500/40 bg-amber-500/10 text-amber-200 credit-balance-pill--mid"
        : "border-brand-500/50 bg-brand-600/10 text-brand-100 glow-brand credit-balance-pill--high";

  return (
    <Link
      to="/billing/credits"
      data-credit-variant={variant}
      className={`credit-balance-pill-root inline-flex max-w-[11rem] items-center gap-2 truncate rounded-full border px-3 py-1.5 text-xs font-semibold transition-all hover:opacity-95 md:max-w-none ${pillClass}`}
    >
      <span className="truncate">💎 {balance.toLocaleString()} credits</span>
    </Link>
  );
}
