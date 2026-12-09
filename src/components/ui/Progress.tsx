export function MasteryBar({ value, className = '' }: { value: number; className?: string }) {
  const pct = Math.round(Math.min(1, Math.max(0, value)) * 100);
  const color = pct >= 90 ? 'bg-emerald-500' : pct >= 60 ? 'bg-lime-500' : pct >= 30 ? 'bg-amber-400' : 'bg-rose-400';
  return (
    <div className={`flex items-center gap-2 ${className}`} title={`Opanowanie: ${pct}%`}>
      <div
        className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-200"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Opanowanie tematu"
      >
        <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="w-10 text-right text-xs font-semibold tabular-nums text-slate-500">{pct}%</span>
    </div>
  );
}

export function StarRating({ stars, size = 'text-base' }: { stars: number; size?: string }) {
  return (
    <span className={`${size} tracking-tight`} aria-label={`${stars} z 3 gwiazdek`}>
      {[1, 2, 3].map((i) => (
        <span key={i} className={i <= stars ? 'text-amber-400' : 'text-slate-300'}>
          ★
        </span>
      ))}
    </span>
  );
}
