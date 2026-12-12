export function AtsScoreGauge({ score }: { score: number }) {
  const tone =
    score >= 75
      ? "text-emerald-600 border-emerald-200 bg-emerald-50/70"
      : score >= 50
      ? "text-amber-600 border-amber-200 bg-amber-50/70"
      : "text-rose-600 border-rose-200 bg-rose-50/70";

  return (
    <div className={`inline-flex flex-col items-center rounded-2xl border px-6 py-4 shadow-xs ${tone}`}>
      <span className="text-3xl font-extrabold tracking-tight">{score}<span className="text-base font-semibold opacity-70">/100</span></span>
      <span className="mt-0.5 text-[11px] font-bold uppercase tracking-wider">ATS Score</span>
    </div>
  );
}
