export default function Field({ label, className = "", ...props }) {
  return <label className={`grid gap-2 text-sm font-semibold text-slate-700 ${className}`}>
    {label}<input required {...props} className="rounded-xl border border-slate-200 bg-white px-4 py-3 font-normal outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100" />
  </label>;
}
