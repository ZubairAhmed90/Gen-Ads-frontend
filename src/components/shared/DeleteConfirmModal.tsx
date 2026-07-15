import { useEffect, useMemo, useState } from "react";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  itemName: string;
  isLoading?: boolean;
};

export function DeleteConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  itemName,
  isLoading = false
}: Props) {
  const [secondsLeft, setSecondsLeft] = useState(10);

  useEffect(() => {
    if (!isOpen) {
      setSecondsLeft(10);
      return;
    }
    setSecondsLeft(10);
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 0 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOpen]);

  const progress = useMemo(() => ((10 - secondsLeft) / 10) * 100, [secondsLeft]);
  const canDelete = secondsLeft === 0;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="card w-full max-w-md border border-red-500/20 bg-dark-800/90 p-6">
        <div className="mb-4 flex justify-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-500/20 text-3xl text-red-400">
            ⚠️
          </div>
        </div>
        <h3 className="text-center text-xl font-bold text-white">Delete {title}?</h3>

        <div className="mt-4 rounded-xl border border-red-500/30 bg-red-900/20 p-4 text-sm">
          <p className="font-semibold text-red-300">⚠️ This action cannot be undone</p>
          <p className="mt-1 font-semibold text-red-400">{itemName}</p>
          <p className="mt-2 text-dark-500">{description}</p>
        </div>

        {!canDelete ? (
          <div className="mt-4">
            <p className="mb-2 text-center text-sm text-dark-500">Delete button enables in {secondsLeft} seconds</p>
            <div className="mx-auto h-12 w-12 rounded-full bg-conic-to-r from-red-500/80 to-dark-700 p-1">
              <div
                className="flex h-full w-full items-center justify-center rounded-full bg-dark-900 text-xs font-semibold text-red-300"
                style={{ background: `conic-gradient(#ef4444 ${progress}%, #334155 ${progress}% 100%)` }}
              >
                <span className="rounded-full bg-dark-900 px-2 py-1">{secondsLeft}s</span>
              </div>
            </div>
          </div>
        ) : null}

        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className="btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className={`btn-danger min-w-36 ${!canDelete ? "cursor-not-allowed opacity-60" : ""}`}
            onClick={onConfirm}
            disabled={!canDelete || isLoading}
          >
            {isLoading ? "Deleting..." : canDelete ? "Yes, Delete" : `Wait ${secondsLeft}s...`}
          </button>
        </div>
      </div>
    </div>
  );
}

