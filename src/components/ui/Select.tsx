import { useEffect, useMemo, useRef, useState } from "react";

export type SelectOption = { value: string; label: string; icon?: string; color?: string };

type Props = {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  label?: string;
  disabled?: boolean;
  size?: "sm" | "md" | "lg";
};

export function Select({
  value,
  onChange,
  options,
  placeholder = "Select...",
  label,
  disabled = false,
  size = "md"
}: Props) {
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(0);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const selected = useMemo(() => options.find((o) => o.value === value) ?? null, [options, value]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("mousedown", onClick);
    return () => window.removeEventListener("mousedown", onClick);
  }, []);

  const sizeCls = size === "sm" ? "py-2 text-sm" : size === "lg" ? "py-3.5 text-base" : "py-2.5 text-sm";

  return (
    <div ref={rootRef} className="relative">
      {label ? <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-dark-500">{label}</label> : null}
      <button
        type="button"
        disabled={disabled}
        className={`input flex w-full items-center justify-between ${sizeCls} ${disabled ? "opacity-60" : ""}`}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
            setHighlighted((h) => Math.min(options.length - 1, h + 1));
          }
          if (e.key === "ArrowUp") {
            e.preventDefault();
            setOpen(true);
            setHighlighted((h) => Math.max(0, h - 1));
          }
          if (e.key === "Enter" && open) {
            e.preventDefault();
            const option = options[highlighted];
            if (option) onChange(option.value);
            setOpen(false);
          }
          if (e.key === "Escape") {
            setOpen(false);
          }
        }}
      >
        <span className="flex items-center gap-2">
          {selected?.icon ? <span>{selected.icon}</span> : null}
          {selected?.color ? <span className="h-2 w-2 rounded-full" style={{ backgroundColor: selected.color }} /> : null}
          <span>{selected?.label ?? placeholder}</span>
        </span>
        <span className={`transition ${open ? "rotate-180" : ""}`}>⌄</span>
      </button>

      <div
        className={`absolute left-0 right-0 z-50 mt-2 origin-top rounded-xl border border-dark-600 bg-dark-800 shadow-2xl transition-all ${
          open ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-1 opacity-0"
        }`}
      >
        {options.map((option, idx) => {
          const isSelected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              className={`flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm transition ${
                isSelected
                  ? "bg-brand-600/20 text-brand-400"
                  : idx === highlighted
                    ? "bg-dark-700 text-slate-100"
                    : "text-slate-300 hover:bg-dark-700"
              }`}
              onMouseEnter={() => setHighlighted(idx)}
              onClick={() => {
                onChange(option.value);
                setOpen(false);
              }}
            >
              {option.icon ? <span>{option.icon}</span> : null}
              {option.color ? <span className="h-2 w-2 rounded-full" style={{ backgroundColor: option.color }} /> : null}
              <span>{option.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

