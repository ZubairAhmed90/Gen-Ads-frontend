type Props = {
  credits: number;
  balance: number;
  label?: string;
};

export function CreditCostBadge({ credits, balance, label = "credits" }: Props) {
  const sufficient = balance >= credits;
  return (
    <div className="inline-flex items-center gap-2">
      <span className="badge-amber" title={`Your balance: ${balance.toLocaleString()} credits remaining`}>
        💎 {credits} {label}
      </span>
      {!sufficient ? (
        <button type="button" className="text-xs font-semibold text-red-400 hover:text-red-300">
          Buy Credits
        </button>
      ) : null}
    </div>
  );
}

