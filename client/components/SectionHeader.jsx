export default function SectionHeader({ eyebrow, title, description, action }) {
 return <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-extrabold tracking-[0.2em] text-emerald-700">{eyebrow}</p><h1 className="mt-2 text-4xl font-black tracking-tight text-slate-900 sm:text-5xl">{title}</h1>{description && <p className="mt-3 max-w-2xl text-slate-500">{description}</p>}</div>{action}</div>;
}
