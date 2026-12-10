export function AdminPlaceholder({
  title,
  description,
  phase = "B2",
}: {
  title: string;
  description: string;
  phase?: string;
}) {
  return (
    <div className="admin-card" dir="rtl">
      <h1 className="text-xl font-bold">{title}</h1>
      <p className="mt-2 text-sm text-slate-600">{description}</p>
      <p className="mt-4 rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-600">
        שלב {phase} — לא פעיל בשלב B1. אין נתונים מדומים.
      </p>
    </div>
  );
}