export function MatchScoreBadge({ score }: { score: number }) {
  const color =
    score >= 75
      ? "bg-emerald-50 text-emerald-700 border-emerald-200/80 ring-1 ring-emerald-600/10"
      : score >= 45
      ? "bg-amber-50 text-amber-700 border-amber-200/80 ring-1 ring-amber-600/10"
      : "bg-slate-100 text-slate-600 border-slate-200";

  return (
    <span className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${color}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {score}% Match
    </span>
  );
}
