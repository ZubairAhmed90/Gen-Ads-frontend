export function PageLoadingSpinner({ fullscreen = true }: { fullscreen?: boolean }) {
  return (
    <div
      className={`flex items-center justify-center text-slate-100 ${
        fullscreen ? "min-h-screen bg-slate-950" : "h-56 rounded-2xl border border-dark-700/40 bg-dark-900/40"
      }`}
    >
      <div className="flex flex-col items-center gap-3">
        <div className="text-xl font-bold tracking-wide text-brand-400">GenAds Studio</div>
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-dark-700 border-t-brand-500" />
        <p className="text-sm text-dark-500">Loading workspace...</p>
      </div>
    </div>
  );
}
